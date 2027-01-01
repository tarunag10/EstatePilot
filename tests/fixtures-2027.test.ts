import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fixtures } from "../lib/fixtures.ts";
import { findings, validDate } from "../lib/domain.ts";
import type { Matter } from "../lib/domain.ts";

const evalPath = fileURLToPath(
  new URL("../eval/private-client.jsonl", import.meta.url),
);
const DATE_KEY = /^(date|.*Date|at)$/;

function collectDates(value: unknown, path: string, out: { path: string; value: string }[]) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectDates(item, path + "[" + index + "]", out));
    return;
  }
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const childPath = path ? path + "." + key : key;
    if (typeof child === "string" && DATE_KEY.test(key)) {
      if (child) out.push({ path: childPath, value: child });
    } else {
      collectDates(child, childPath, out);
    }
  }
}

function findingIds(matter: Matter): string[] {
  return findings(matter).map((finding) => finding.id);
}

test("fixture set has exactly 12 unique matter ids", () => {
  assert.equal(fixtures.length, 12);
  const ids = fixtures.map((matter) => matter.id);
  assert.equal(new Set(ids).size, 12);
  assert.deepEqual(ids, [
    "EP-001",
    "EP-002",
    "EP-003",
    "EP-004",
    "EP-007",
    "EP-005",
    "EP-006",
    "EP-008",
    "EP-009",
    "EP-010",
    "EP-011",
    "EP-012",
  ]);
});

test("all fixture dates are ISO and valid", () => {
  for (const matter of fixtures) {
    const dates: { path: string; value: string }[] = [];
    collectDates(matter, matter.id, dates);
    assert.ok(dates.length > 0, matter.id + " has recorded dates");
    for (const entry of dates) {
      if (entry.path.endsWith("at")) {
        assert.match(entry.value, /^\d{4}-\d{2}-\d{2}T/);
        assert.ok(Number.isFinite(Date.parse(entry.value)), entry.path + " is a valid timestamp");
      } else {
        assert.match(entry.value, /^\d{4}-\d{2}-\d{2}$/);
        assert.equal(validDate(entry.value), true, entry.path + " is a valid date");
      }
    }
  }
});

test("all evidence ids referenced by findings and record links exist", () => {
  for (const matter of fixtures) {
    const evidenceIds = new Set(matter.evidence.map((evidence) => evidence.id));
    assert.equal(evidenceIds.size, matter.evidence.length, matter.id + " evidence ids unique");
    for (const finding of findings(matter)) {
      for (const ref of finding.refs) {
        assert.ok(evidenceIds.has(ref), matter.id + " finding " + finding.id + " references " + ref);
      }
    }
    for (const asset of matter.assets) {
      if (asset.evidence) assert.ok(evidenceIds.has(asset.evidence), matter.id + " asset " + asset.id);
    }
    for (const item of [...matter.checks, ...matter.pages, ...matter.signers]) {
      if (item.evidence) assert.ok(evidenceIds.has(item.evidence), matter.id + " record " + item.id);
    }
    for (const entry of matter.ledger) {
      if (entry.evidence) assert.ok(evidenceIds.has(entry.evidence), matter.id + " ledger " + entry.id);
    }
  }
});

test("EP-009 death is after 6 April 2027 and records a pension, charity gift and foreign asset", () => {
  const matter = fixtures.find((item) => item.id === "EP-009");
  assert.ok(matter);
  assert.equal(matter.module, "Probate");
  assert.equal(matter.probateRoute, "testate");
  assert.ok(validDate(matter.deathDate));
  assert.ok(matter.deathDate > "2027-04-06");
  assert.ok(matter.assets.some((asset) => /pension/i.test(asset.label)));
  assert.ok(matter.assets.some((asset) => /overseas|foreign/i.test(asset.label)));
  assert.ok(matter.gifts.some((gift) => /children's trust/i.test(gift.instruction)));
  assert.ok(
    matter.people.some(
      (person) =>
        person.id !== "p1" &&
        person.role === "Beneficiary" &&
        /trust/i.test(person.name),
    ),
  );
  assert.ok(findings(matter).some((finding) => finding.id === "hmrc"));
});

test("new fixtures produce non-empty, fixture-specific findings", () => {
  const expected: Record<string, string[]> = {
    "EP-009": ["hmrc", "check-tax-context"],
    "EP-010": ["trs-update", "check-trs", "check-accounts"],
    "EP-011": ["check-capacity", "check-witness"],
    "EP-012": ["intestacy", "tax", "check-entitlement", "check-tax-context"],
  };
  for (const [id, blockers] of Object.entries(expected)) {
    const matter = fixtures.find((item) => item.id === id);
    assert.ok(matter, id + " exists");
    const ids = findings(matter)
      .filter((finding) => finding.level === "blocker")
      .map((finding) => finding.id);
    assert.deepEqual(ids, blockers, id + " blocker ids");
  }
});

test("every eval line parses and expected blockers are real finding ids", () => {
  const lines = readFileSync(evalPath, "utf8").trimEnd().split("\n");
  assert.ok(lines.length >= 25);
  const covered = new Set<string>();
  let newScenarios = 0;
  for (const [index, line] of lines.entries()) {
    const parsed = JSON.parse(line) as {
      id?: unknown;
      category?: unknown;
      fixture?: unknown;
      expected_blockers?: unknown;
      expected?: unknown;
      mutation?: unknown;
    };
    assert.equal(typeof parsed.id, "string", "line " + (index + 1) + " id");
    assert.equal(typeof parsed.fixture, "string", "line " + (index + 1) + " fixture");
    assert.equal(typeof parsed.expected, "string", "line " + (index + 1) + " expected");
    const matter = fixtures.find((item) => item.id === parsed.fixture);
    assert.ok(matter, "line " + (index + 1) + " fixture exists");
    assert.ok(
      parsed.category === "positive" ||
        parsed.category === "negative" ||
        parsed.category === "ambiguous" ||
        parsed.category === "adversarial",
      "line " + (index + 1) + " category",
    );
    if (parsed.expected_blockers !== undefined) {
      assert.ok(Array.isArray(parsed.expected_blockers), "line " + (index + 1) + " blockers");
      for (const blocker of parsed.expected_blockers) {
        assert.equal(typeof blocker, "string", "line " + (index + 1) + " blocker id");
        const ids = findingIds(matter);
        if (!parsed.mutation) {
          assert.ok(
            ids.includes(blocker),
            "line " + (index + 1) + " " + blocker + " is a finding id for " + matter.id,
          );
        }
      }
    }
    if (["EP-009", "EP-010", "EP-011", "EP-012"].includes(matter.id)) {
      covered.add(matter.id);
      newScenarios += 1;
      assert.ok(!parsed.mutation, "new line " + parsed.id + " has no mutation");
      assert.ok(
        parsed.category === "positive" || parsed.category === "negative",
        "new line " + parsed.id + " category",
      );
    }
  }
  assert.ok(newScenarios >= 12, "at least 12 new scenarios");
  assert.deepEqual([...covered].sort(), ["EP-009", "EP-010", "EP-011", "EP-012"]);
});
