import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fixtures } from "../lib/fixtures.ts";
import {
  buildEvaSet,
  canonicalEvaPayload,
  evaSummary,
  evaToCsv,
  evaToJson,
  hashEva,
  sha256Hex,
  verifyEvaSet,
} from "../lib/eva.ts";
import type { EvaArtefact } from "../lib/eva.ts";

const TODAY = "2027-01-01";
const get = (id: string) => structuredClone(fixtures.find((m) => m.id === id)!);

test("SHA-256 matches known vectors and node:crypto", () => {
  assert.equal(
    sha256Hex(""),
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  );
  assert.equal(
    sha256Hex("abc"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  assert.equal(
    sha256Hex("The quick brown fox jumps over the lazy dog"),
    "d7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592",
  );
  const samples = [
    "",
    "a",
    "abc",
    "a".repeat(55),
    "a".repeat(56),
    "a".repeat(63),
    "a".repeat(64),
    "a".repeat(65),
    "a".repeat(119),
    "a".repeat(120),
    "£ estate — 日本語 — ✓",
    "Fictional certificate records death on 12 October 2026.",
  ];
  for (const sample of samples) {
    const expected = createHash("sha256").update(sample, "utf8").digest("hex");
    assert.equal(sha256Hex(sample), expected, `sha256 mismatch for length ${sample.length}`);
  }
});

test("canonical payload and hashEva are deterministic and field-sensitive", () => {
  const base: Omit<EvaArtefact, "hash"> = {
    id: "EVA-EP-999-001",
    matterId: "EP-999",
    claim: "Recorded valuation: sample asset.",
    claimType: "valuation",
    sourceRef: "ev-1",
    excerpt: "Balance at date of death: £1,000.",
    status: "unverified",
    checkedOn: "",
    verifier: "",
    refs: ["ev-1", "a1"],
  };
  const payload = canonicalEvaPayload(base);
  assert.equal(payload, canonicalEvaPayload({ ...base }));
  assert.equal(hashEva(base), sha256Hex(payload));
  assert.match(hashEva(base), /^[0-9a-f]{64}$/);
  const variations: Omit<EvaArtefact, "hash">[] = [
    { ...base, claim: base.claim + " " },
    { ...base, claimType: "fact" },
    { ...base, sourceRef: "ev-2" },
    { ...base, excerpt: base.excerpt + " " },
    { ...base, status: "verified" },
    { ...base, checkedOn: "2027-01-01" },
    { ...base, verifier: "A. Practitioner" },
    { ...base, refs: ["ev-1"] },
    { ...base, id: "EVA-EP-999-002" },
  ];
  for (const variation of variations) {
    assert.notEqual(canonicalEvaPayload(variation), payload);
    assert.notEqual(hashEva(variation), hashEva(base));
  }
});

test("buildEvaSet produces self-verifying artefacts with real refs", () => {
  for (const matter of fixtures) {
    const set = buildEvaSet(matter, TODAY);
    assert.ok(set.length > 0);
    const result = verifyEvaSet(set);
    assert.deepEqual(result, { ok: true, problems: [] });
    const evidenceIds = new Set(matter.evidence.map((e) => e.id));
    set.forEach((artefact, index) => {
      assert.equal(artefact.id, `EVA-${matter.id}-${String(index + 1).padStart(3, "0")}`);
      assert.equal(artefact.matterId, matter.id);
      assert.ok(artefact.claim.trim().length > 0);
      assert.ok(
        artefact.sourceRef === "missing" ||
          artefact.sourceRef.startsWith("official:") ||
          evidenceIds.has(artefact.sourceRef),
        `unexpected sourceRef ${artefact.sourceRef}`,
      );
      const { hash, ...rest } = artefact;
      assert.equal(hash, hashEva(rest));
      assert.match(hash, /^[0-9a-f]{64}$/);
      if (artefact.sourceRef === "missing") {
        assert.equal(artefact.excerpt, "");
        assert.equal(artefact.status, "missing-source");
      } else if (artefact.excerpt) {
        const evidence = matter.evidence.find((e) => e.id === artefact.sourceRef);
        assert.ok(evidence, "excerpt must come from a recorded evidence item");
        assert.equal(artefact.excerpt, evidence.excerpt);
      }
    });
    assert.deepEqual(buildEvaSet(matter, TODAY), set);
  }
});

test("statuses follow evidence confirmation and review state", () => {
  const base = get("EP-001");
  const unreviewed = buildEvaSet(base, TODAY);
  assert.equal(unreviewed.length, 7);
  assert.deepEqual(evaSummary(unreviewed), {
    total: 7,
    verified: 0,
    unverified: 7,
    missingSource: 0,
    stale: 0,
  });

  const reviewed: typeof base = {
    ...base,
    reviews: [
      { id: "r1", reviewer: "A. Practitioner", at: "2026-12-01", note: "Reviewed file", revision: base.revision },
    ],
  };
  const verified = buildEvaSet(reviewed, TODAY);
  assert.equal(evaSummary(verified).verified, 7);
  for (const artefact of verified) {
    assert.equal(artefact.status, "verified");
    assert.equal(artefact.verifier, "A. Practitioner");
    assert.equal(artefact.checkedOn, "2026-12-01");
  }
  assert.equal(verifyEvaSet(verified).ok, true);

  const moved: typeof base = { ...reviewed, revision: reviewed.revision + 1 };
  const stale = buildEvaSet(moved, TODAY);
  assert.equal(evaSummary(stale).stale, 7);
  for (const artefact of stale) {
    assert.equal(artefact.status, "stale");
    assert.equal(artefact.verifier, "A. Practitioner");
    assert.equal(artefact.checkedOn, "2026-12-01");
  }
});

test("missing evidence is reported as missing-source", () => {
  const set = buildEvaSet(get("EP-003"), TODAY);
  const summary = evaSummary(set);
  assert.equal(summary.total, 17);
  assert.equal(summary.missingSource, 6);
  assert.equal(summary.unverified, 11);
  assert.equal(summary.verified, 0);
  assert.equal(summary.stale, 0);
  assert.equal(summary.total, summary.verified + summary.unverified + summary.missingSource + summary.stale);
  const missing = set.filter((a) => a.status === "missing-source");
  assert.ok(missing.some((a) => a.claim.startsWith("Family property")));
});

test("verifyEvaSet detects tampering with any hashed field", () => {
  const set = buildEvaSet(get("EP-003"), TODAY);
  assert.equal(verifyEvaSet(set).ok, true);
  const mutations: ((copy: EvaArtefact[]) => void)[] = [
    (copy) => { copy[0].claim += " (tampered)"; },
    (copy) => { copy[1].excerpt += " extra"; },
    (copy) => { copy[2].status = "verified"; },
    (copy) => { copy[2].verifier = "Someone Else"; },
    (copy) => { copy[3].checkedOn = "2027-01-01"; },
    (copy) => { copy[4].refs = [...copy[4].refs, "injected"]; },
    (copy) => { copy[5].sourceRef = "missing"; },
    (copy) => { copy[6].claimType = "fact"; },
    (copy) => { copy[7].hash = "0".repeat(64); },
    (copy) => { copy[8].id = `EVA-EP-003-${"9".repeat(3)}`; },
  ];
  for (const mutate of mutations) {
    const copy = structuredClone(set);
    mutate(copy);
    const result = verifyEvaSet(copy);
    assert.equal(result.ok, false);
    assert.ok(result.problems.length > 0);
    assert.ok(result.problems.some((problem) => /hash mismatch|Malformed|empty/.test(problem)));
  }
  const duplicated = [...structuredClone(set), structuredClone(set[0])];
  const duplicateResult = verifyEvaSet(duplicated);
  assert.equal(duplicateResult.ok, false);
  assert.ok(duplicateResult.problems.some((problem) => /Duplicate EVA id/.test(problem)));
});

test("evaToJson is deterministic and carries the draft notice", () => {
  const matter = get("EP-001");
  const json = evaToJson(matter, TODAY);
  assert.equal(json, evaToJson(matter, TODAY));
  const parsed = JSON.parse(json) as {
    schema: string;
    matterId: string;
    generatedFor: string;
    fictional: boolean;
    notice: string;
    summary: ReturnType<typeof evaSummary>;
    artefacts: EvaArtefact[];
  };
  assert.equal(parsed.schema, "estatepilot.eva.v1");
  assert.equal(parsed.matterId, "EP-001");
  assert.equal(parsed.generatedFor, TODAY);
  assert.equal(parsed.fictional, true);
  assert.match(parsed.notice, /Draft/);
  assert.match(parsed.notice, /not legal or tax advice/);
  assert.deepEqual(parsed.summary, evaSummary(buildEvaSet(matter, TODAY)));
  assert.equal(parsed.artefacts.length, buildEvaSet(matter, TODAY).length);
  assert.equal(verifyEvaSet(parsed.artefacts).ok, true);
});

test("evaToCsv escapes quotes and protects against formula injection", () => {
  const set = buildEvaSet(get("EP-001"), TODAY);
  const csv = evaToCsv(set);
  const lines = csv.split("\r\n");
  assert.equal(lines.length, set.length + 1);
  assert.match(lines[0], /"ID","Matter ID","Claim"/);
  assert.match(lines[0], /"Hash"/);

  const draft: Omit<EvaArtefact, "hash"> = {
    id: "EVA-EP-999-001",
    matterId: "EP-999",
    claim: '=HYPERLINK("http://example.invalid","x")',
    claimType: "fact",
    sourceRef: "missing",
    excerpt: "",
    status: "missing-source",
    checkedOn: "",
    verifier: "",
    refs: [],
  };
  const artefact: EvaArtefact = { ...draft, hash: hashEva(draft) };
  const injected = evaToCsv([artefact]);
  assert.ok(injected.includes(`"'=HYPERLINK(""http://example.invalid"",""x"")"`));
  const withPlus: EvaArtefact = {
    ...artefact,
    id: "EVA-EP-999-002",
    claim: "+SUM(A1)",
    excerpt: " +cmd",
  };
  const plusCsv = evaToCsv([withPlus]);
  assert.ok(plusCsv.includes(`"'+SUM(A1)"`));
  assert.ok(plusCsv.includes(`"' +cmd"`));
  assert.ok(plusCsv.includes(artefact.hash));
});

test("lib modules avoid node: imports and runtime crypto", () => {
  const files = ["eva.ts", "workflows.ts", "lean.ts", "calendar.ts", "statutory-dates.ts"];
  for (const file of files) {
    const source = readFileSync(new URL(`../lib/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /from\s+["']node:/, `${file} must not import node modules`);
    assert.doesNotMatch(source, /require\s*\(/, `${file} must not use require`);
  }
});
