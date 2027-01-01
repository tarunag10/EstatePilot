import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import { findings } from "../lib/domain.ts";
import { buildLeanRecord, leanToMarkdown, leanToText } from "../lib/lean.ts";
import type { LeanStep } from "../lib/lean.ts";

const STEPS: LeanStep[] = ["Locate", "Evidence", "Assess", "Next steps"];
const TODAY = "2027-01-01";
const get = (id: string) => structuredClone(fixtures.find((m) => m.id === id)!);

test("LEAN record has four ordered entries and consistent counts", () => {
  for (const matter of fixtures) {
    const record = buildLeanRecord(matter, TODAY);
    assert.equal(record.matterId, matter.id);
    assert.equal(record.generatedFor, TODAY);
    assert.deepEqual(record.entries.map((entry) => entry.step), STEPS);
    assert.equal(record.complete, record.entries.filter((e) => e.state === "complete").length);
    assert.equal(record.blocked, record.entries.filter((e) => e.state === "blocked").length);
    for (const entry of record.entries) {
      assert.ok(entry.summary.trim().length > 0);
      assert.ok(entry.prompts.length > 0);
      assert.ok(entry.facts.length > 0);
      assert.ok(["complete", "open", "blocked"].includes(entry.state));
    }
  }
});

test("LEAN record is deterministic and does not mutate the matter", () => {
  for (const matter of fixtures) {
    const before = JSON.stringify(matter);
    const first = buildLeanRecord(matter, TODAY);
    const second = buildLeanRecord(matter, TODAY);
    assert.deepEqual(first, second);
    assert.equal(JSON.stringify(matter), before);
  }
});

test("every LEAN ref resolves to an evidence, deadline or finding id", () => {
  for (const matter of fixtures) {
    const allowed = new Set<string>([
      ...matter.evidence.map((e) => e.id),
      ...matter.deadlines.map((d) => d.id),
      ...findings(matter).map((f) => f.id),
    ]);
    const record = buildLeanRecord(matter, TODAY);
    for (const entry of record.entries) {
      for (const ref of entry.refs) {
        assert.ok(allowed.has(ref), `${matter.id} ${entry.step}: unknown ref ${ref}`);
      }
    }
  }
});

test("LEAN never claims ready when blockers exist", () => {
  let checkedBlocked = 0;
  for (const matter of fixtures) {
    const blockerCount = findings(matter).filter((f) => f.level === "blocker").length;
    const record = buildLeanRecord(matter, TODAY);
    const assess = record.entries.find((entry) => entry.step === "Assess")!;
    if (blockerCount > 0) {
      checkedBlocked += 1;
      assert.ok(record.blocked >= 1, `${matter.id} should report blocked entries`);
      assert.equal(assess.state, "blocked", `${matter.id} Assess must be blocked`);
      assert.match(assess.summary, /not ready for approval/);
      assert.match(record.note, /not ready for approval/);
      assert.match(record.note, /blocker finding/);
      assert.doesNotMatch(record.note, /is ready for approval/);
    } else {
      assert.equal(record.blocked, 0, `${matter.id} has no blockers`);
      assert.notEqual(assess.state, "blocked");
    }
  }
  assert.ok(checkedBlocked > 0, "expected at least one fixture with blockers");
});

test("clean fixture is still presented as a draft requiring practitioner approval", () => {
  const record = buildLeanRecord(get("EP-001"), TODAY);
  assert.equal(record.blocked, 0);
  assert.equal(record.entries.find((e) => e.step === "Assess")!.state, "complete");
  assert.match(record.note, /Draft/);
  assert.match(record.note, /approval are still required/);
  assert.doesNotMatch(record.note, /is ready for approval/);
});

test("blocked complex probate record marks evidence and assessment as blocked", () => {
  const record = buildLeanRecord(get("EP-003"), TODAY);
  const states = Object.fromEntries(record.entries.map((e) => [e.step, e.state]));
  assert.equal(states.Evidence, "blocked");
  assert.equal(states.Assess, "blocked");
  const evidence = record.entries.find((e) => e.step === "Evidence")!;
  assert.ok(evidence.refs.some((ref) => ref === "value-property"));
  assert.match(evidence.summary, /blocker finding/);
});

test("leanToText and leanToMarkdown render a draft notice and all sections", () => {
  const matter = get("EP-003");
  const record = buildLeanRecord(matter, TODAY);
  const text = leanToText(record);
  assert.match(text, /DRAFT, REQUIRES REVIEW/);
  assert.match(text, /EP-003/);
  assert.match(text, /Generated for: 2027-01-01/);
  for (const step of STEPS) assert.ok(text.includes(`[${step}]`));
  assert.match(text, /Prompts:/);
  assert.match(text, /Facts:/);
  assert.match(text, /Refs:/);
  assert.ok(text.includes(record.note));

  const markdown = leanToMarkdown(record);
  assert.match(markdown, /DRAFT, REQUIRES REVIEW/);
  assert.match(markdown, /Draft — requires review/);
  assert.match(markdown, /EP-003/);
  for (const step of STEPS) assert.ok(markdown.includes(`## ${step} —`));
  assert.ok(markdown.includes(record.note));
  assert.match(markdown, /\*\*Refs:\*\*/);
});
