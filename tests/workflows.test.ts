import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import type { Module } from "../lib/domain.ts";
import { WORKFLOWS, stageProgress, workflowFor } from "../lib/workflows.ts";

const MODULES: Module[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts"];
const PROBATE_STAGE_NAMES = [
  "Intake",
  "Evidence gathering",
  "Grant preparation",
  "Grant recorded",
  "Asset realisation",
  "Debts and tax",
  "Distribution",
  "Final accounts",
];
const KNOWN_FORM_IDS = new Set(["PA1P", "PA1A", "IHT400", "IHT205", "LP1F", "LP1H", "LP3", "COP1", "TRS"]);
const get = (id: string) => structuredClone(fixtures.find((m) => m.id === id)!);

test("every mod has a workflow with a summary and stages", () => {
  for (const mod of MODULES) {
    const workflow = WORKFLOWS[mod];
    assert.equal(workflow.module, mod);
    assert.ok(workflow.summary.trim().length > 0);
    assert.ok(workflow.stages.length >= 3);
    assert.equal(workflowFor(mod), workflow);
  }
});

test("Probate stage names align with Matter.administrationStage in order", () => {
  const names = WORKFLOWS.Probate.stages.map((stage) => stage.name);
  assert.deepEqual(names, PROBATE_STAGE_NAMES);
});

test("stages are well formed with unique ids and only known form ids", () => {
  for (const mod of MODULES) {
    const workflow = WORKFLOWS[mod];
    const ids = new Set<string>();
    for (const stage of workflow.stages) {
      assert.ok(stage.id.trim().length > 0);
      assert.ok(!ids.has(stage.id), `duplicate stage id ${stage.id} in ${mod}`);
      ids.add(stage.id);
      assert.ok(stage.name.trim().length > 0);
      assert.ok(stage.purpose.trim().length > 0);
      assert.ok(stage.deliverables.length > 0);
      assert.ok(stage.deliverables.every((item) => item.trim().length > 0));
      assert.ok(Array.isArray(stage.evidenceKinds));
      assert.ok(stage.evidenceKinds.every((item) => item.trim().length > 0));
      assert.ok(Array.isArray(stage.formIds));
      for (const formId of stage.formIds) {
        assert.ok(KNOWN_FORM_IDS.has(formId), `unexpected form id ${formId} in ${mod}/${stage.id}`);
      }
      assert.ok(Array.isArray(stage.ruleIds));
      assert.ok(stage.exitGate.trim().length > 0);
    }
  }
});

test("stageProgress returns one coherent row per stage for every fixture", () => {
  for (const matter of fixtures) {
    const workflow = workflowFor(matter.module);
    const progress = stageProgress(matter);
    assert.equal(progress.length, workflow.stages.length);
    for (let i = 0; i < progress.length; i++) {
      const row = progress[i];
      const stage = workflow.stages[i];
      assert.equal(row.stageId, stage.id);
      assert.equal(row.name, stage.name);
      assert.ok(row.total > 0);
      assert.equal(row.done + row.open, row.total);
      assert.ok(row.done >= 0 && row.done <= row.total);
      assert.ok(row.open >= 0);
      const expected =
        row.done === 0 ? "not started" : row.done === row.total ? "complete" : "in progress";
      assert.equal(row.state, expected);
    }
  }
});

test("stageProgress is pure and deterministic", () => {
  for (const matter of fixtures) {
    const before = JSON.stringify(matter);
    const first = stageProgress(matter);
    const second = stageProgress(matter);
    assert.deepEqual(first, second);
    assert.equal(JSON.stringify(matter), before);
  }
});

test("stage progress reflects recorded matter facts", () => {
  const ep001 = stageProgress(get("EP-001"));
  assert.equal(ep001[0].state, "complete");
  assert.equal(ep001[1].state, "complete");
  assert.equal(ep001[2].state, "complete");
  assert.equal(ep001[3].state, "in progress");

  const ep003 = stageProgress(get("EP-003"));
  assert.equal(ep003[1].state, "in progress");

  const ep004 = stageProgress(get("EP-004"));
  assert.equal(ep004[0].state, "complete");
  assert.equal(ep004[1].state, "in progress");

  const ep005 = stageProgress(get("EP-005"));
  assert.equal(ep005[1].state, "complete");
  assert.equal(ep005[3].state, "not started");
  assert.equal(ep005[3].done, 0);

  const ep006 = stageProgress(get("EP-006"));
  assert.equal(ep006[2].state, "in progress");

  const ep008 = stageProgress(get("EP-008"));
  assert.equal(ep008[2].stageId, "trs");
  assert.equal(ep008[2].state, "in progress");
});
