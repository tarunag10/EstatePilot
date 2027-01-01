import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { strFromU8, unzipSync } from "fflate";
import { fixtures } from "../lib/fixtures.ts";
import { buildLeapHandoff, leapDocumentNames, leapHandoffStatus, validateLeapExport } from "../lib/leap-export.ts";
import { type Matter } from "../lib/domain.ts";

const options = { reference: "TRAINING-001", includeData: false, confirmedFictionalDraft: true };
const unzip = (archive: ArrayBuffer) => unzipSync(new Uint8Array(archive));
const read = (bytes: Uint8Array) => strFromU8(bytes);

test("all modules export real Word documents with a manual hand-off manifest, no structured data by default", async () => {
  const modules = new Set<string>();
  for (const m of fixtures) {
    if (modules.has(m.module)) continue;
    modules.add(m.module);
    const result = await buildLeapHandoff(m, options);
    assert.equal(result.filename, m.id + "-r" + m.revision + "-LEAP-handoff.zip");
    const files = unzip(result.archive);
    const manifest = JSON.parse(read(files["manifest.json"]));
    assert.equal(manifest.uploadedToLeap, false);
    assert.equal(manifest.fictional, true);
    assert.equal(manifest.sourceMatter.id, m.id);
    assert.equal(manifest.sourceMatter.revision, m.revision);
    assert.equal(manifest.targetReference, "TRAINING-001");
    assert.deepEqual(manifest.review, leapHandoffStatus(m));
    assert.deepEqual(Object.keys(files).sort(), ["START HERE.txt", "manifest.json", ...leapDocumentNames(m).map(x => "documents/" + x)].sort());
    const guide = read(files["START HERE.txt"]);
    assert.match(guide, /Details & Correspondence/);
    assert.match(guide, /No transfer or upload has taken place/);
    for (const file of manifest.files) {
      assert.equal(createHash("sha256").update(files[file.path]).digest("hex"), file.sha256);
      assert.equal(files[file.path].byteLength, file.bytes);
      if (file.path.endsWith(".docx")) {
        const doc = unzipSync(files[file.path]);
        assert.ok(doc["[Content_Types].xml"]);
        const xml = read(doc["word/document.xml"]);
        assert.ok(xml.includes(m.id));
        assert.match(xml, /draft|Draft|FICTIONAL/i);
      }
    }
    assert.equal(Object.keys(files).filter(path => path.endsWith("Illustrative draft will.docx")).length, m.module === "Wills" ? 1 : 0);
    assert.ok(!Object.keys(files).some(path => path.startsWith("data/")));
  }
  assert.equal(modules.size, 5);
});

test("optional data is kept separate from importable documents and includes module-specific registers", async () => {
  for (const id of ["EP-003", "EP-006", "EP-008", "EP-005"]) {
    const m = fixtures.find(m => m.id === id)!;
    const files = unzip((await buildLeapHandoff(m, {...options, includeData: true})).archive);
    assert.equal(JSON.parse(read(files["data/estatepilot-matter.json"])).matter.id, id);
    for (const path of ["evidence-register.csv", "review-history.csv", "activity-history.csv"]) assert.ok(files["data/" + path]);
    assert.equal(!!files["data/asset-register.csv"], m.module === "Probate" || m.module === "Trusts");
    assert.equal(!!files["data/transaction-ledger.csv"], m.module === "Accounts");
    assert.match(read(files["START HERE.txt"]), /not a LEAP import schema/);
  }
});

test("explicit fictional draft confirmation and safe references are enforced; no unsafe ZIP paths", async () => {
  assert.throws(() => validateLeapExport({...options, confirmedFictionalDraft: false}), /Confirm/);
  assert.throws(() => validateLeapExport({...options, reference: "A\nB"}), /line breaks/);
  await assert.rejects(buildLeapHandoff(fixtures[0], {...options, reference: "x".repeat(81)}), /80 characters/);
  const m = structuredClone(fixtures[0]);
  m.id = "../../escape";
  m.title = "Synthetic title < & >";
  const result = await buildLeapHandoff(m, {...options, reference: "../TRAINING"});
  assert.ok(!result.filename.includes("/"));
  const entries = unzip(result.archive);
  assert.ok(Object.keys(entries).every(path => !path.includes("..") && !path.startsWith("/")));
  assert.equal(JSON.parse(read(entries["manifest.json"])).targetReference, "../TRAINING");
});

test("draft status preserves blockers and historical approval is not mistaken for a current one", async () => {
  const m = structuredClone(fixtures.find(m=>m.id==="EP-003")!);
  assert.ok(leapHandoffStatus(m).blockers > 0);
  const result = await buildLeapHandoff(m, {...options, reference: ""});
  const manifest = JSON.parse(read(unzip(result.archive)["manifest.json"]));
  assert.equal(manifest.review.status, "Action required");
  assert.equal(manifest.targetReference, null);
  const approvedFixture: Matter = structuredClone(fixtures.find(m=>m.id==="EP-001")!);
  // An explicit current revision review is a demonstration record, not legal approval.
  approvedFixture.reviews.push({id:"review-test", reviewer:"Fictional reviewer", note:"Demo review", revision:approvedFixture.revision, at:"2027-01-01T12:00:00.000Z"});
  assert.equal(leapHandoffStatus(approvedFixture).status, "Demo approval recorded");
  approvedFixture.revision++;
  assert.equal(leapHandoffStatus(approvedFixture).status, "Awaiting practitioner review");
});
