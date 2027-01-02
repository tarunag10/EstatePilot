import test from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import type { Matter } from "../lib/domain.ts";
import { formById } from "../lib/forms.ts";
import {
  buildFormPlan,
  formPlanToMarkdown,
  formPlanToText,
  type FormPlan,
} from "../lib/form-plan.ts";

const get = (id: string): Matter => structuredClone(fixtures.find((m) => m.id === id)!);

// A fixture with no will confirmed and the application route unconfirmed.
const unknownRoute = (): Matter => {
  const m = get("EP-001");
  m.id = "EP-UNKNOWN";
  m.probateRoute = "unknown";
  m.grantRoute = "not confirmed";
  m.taxRoute = "unreviewed";
  return m;
};

const item = (plan: FormPlan, formId: string) => plan.items.find((i) => i.formId === formId);

test("every formId in every plan resolves through formById", () => {
  for (const fixture of fixtures) {
    const plan = buildFormPlan(fixture);
    for (const entry of plan.items) {
      const form = formById(entry.formId);
      assert.ok(form, fixture.id + " produced unknown formId " + entry.formId);
      assert.equal(entry.title, form.title);
    }
  }
  for (const plan of [buildFormPlan(unknownRoute())]) {
    for (const entry of plan.items) assert.ok(formById(entry.formId), "unknown formId " + entry.formId);
  }
});

test("every fixture produces a plan with a review note and no duplicate formIds", () => {
  for (const fixture of fixtures) {
    const plan = buildFormPlan(fixture);
    assert.equal(plan.matterId, fixture.id);
    assert.equal(plan.module, fixture.module);
    assert.ok(plan.note.trim().length > 0, fixture.id + " note is empty");
    assert.ok(plan.note.toLowerCase().includes("review"), fixture.id + " note does not mention review");
    assert.ok(plan.note.toLowerCase().includes("not legal"), fixture.id + " note does not disclaim legal advice");
    assert.ok(Array.isArray(plan.gaps));
    assert.ok(plan.items.length > 0, fixture.id + " produced no items");
    const ids = plan.items.map((i) => i.formId);
    assert.equal(new Set(ids).size, ids.length, fixture.id + " has duplicate formIds");
    for (const entry of plan.items) {
      assert.ok(entry.title.trim().length > 0);
      assert.ok(entry.reason.trim().length > 20, entry.formId + " reason is too short");
      assert.ok(["required", "consider", "not indicated"].includes(entry.state));
      assert.ok(entry.dependsOn.length > 0, entry.formId + " has no dependsOn");
    }
  }
});

test("EP-001 (testate) requires PA1P and does not require PA1A", () => {
  const plan = buildFormPlan(get("EP-001"));
  const pa1p = item(plan, "PA1P");
  const pa1a = item(plan, "PA1A");
  assert.ok(pa1p, "PA1P missing from EP-001 plan");
  assert.equal(pa1p.state, "required");
  assert.ok(pa1p.dependsOn.includes("probateRoute"));
  assert.ok(pa1p.reason.includes("testate"));
  assert.ok(pa1a, "PA1A should be listed as not indicated");
  assert.equal(pa1a.state, "not indicated");
});

test("EP-002 (intestate) requires PA1A and does not require PA1P", () => {
  const plan = buildFormPlan(get("EP-002"));
  const pa1a = item(plan, "PA1A");
  const pa1p = item(plan, "PA1P");
  assert.ok(pa1a, "PA1A missing from EP-002 plan");
  assert.equal(pa1a.state, "required");
  assert.ok(pa1a.dependsOn.includes("probateRoute"));
  assert.ok(pa1a.reason.includes("intestate"));
  assert.ok(pa1p, "PA1P should be listed as not indicated");
  assert.equal(pa1p.state, "not indicated");
  // The tax route is unreviewed in EP-002: the plan must say so rather than assert a tax form.
  assert.ok(plan.gaps.some((g) => g.includes("taxRoute='unreviewed'")), "missing unreviewed tax gap");
});

test("an unknown probate route lists both PA1P and PA1A as consider with a gap", () => {
  const plan = buildFormPlan(unknownRoute());
  const pa1p = item(plan, "PA1P");
  const pa1a = item(plan, "PA1A");
  assert.ok(pa1p && pa1a);
  assert.equal(pa1p.state, "consider");
  assert.equal(pa1a.state, "consider");
  assert.ok(pa1p.gap && pa1p.gap.toLowerCase().includes("will"));
  assert.ok(pa1a.gap && pa1a.gap.toLowerCase().includes("will"));
  assert.ok(plan.gaps.some((g) => g.includes("probateRoute='unknown'")));
  assert.ok(!plan.items.some((i) => i.state === "required"));
});

test("EP-004 (LP1F) includes LP1F and EP-007 (LP1H) includes LP1H", () => {
  const lpa = buildFormPlan(get("EP-004"));
  const lp1f = item(lpa, "LP1F");
  assert.ok(lp1f, "LP1F missing from EP-004 plan");
  assert.equal(lp1f.state, "required");
  assert.ok(lp1f.reason.includes("lpaType"));
  assert.equal(item(lpa, "LP1H")?.state, "not indicated");
  assert.ok(item(lpa, "LP12"), "LP12 guidance should be listed");
  // EP-004 records notification as unreviewed, so LP3 must be required with a gap.
  const lp3 = item(lpa, "LP3");
  assert.ok(lp3);
  assert.equal(lp3.state, "required");
  assert.ok(lp3.gap);

  const health = buildFormPlan(get("EP-007"));
  const lp1h = item(health, "LP1H");
  assert.ok(lp1h, "LP1H missing from EP-007 plan");
  assert.equal(lp1h.state, "required");
  assert.equal(item(health, "LP1F")?.state, "not indicated");
  // EP-007 records notification as not required, so LP3 is not indicated.
  assert.equal(item(health, "LP3")?.state, "not indicated");
  // LP3 counted per named persons: EP-007 has no person to notify.
  assert.ok(health.gaps.every((g) => !g.toLowerCase().includes("notification status unreviewed")));
});

test("Wills fixture invents no prescribed form and references wa1837-s9 only for s9 execution", () => {
  const plan = buildFormPlan(get("EP-005"));
  for (const entry of plan.items) {
    const form = formById(entry.formId);
    assert.ok(form, "unknown formId " + entry.formId);
    assert.ok(
      form.area === "Wills" || form.area === "Court of Protection",
      "Wills plan points at an unrelated area: " + form.area,
    );
    assert.ok(!/\bform\s+[A-Z]+\d/i.test(entry.title.replace(/Form (PA|LP|COP|IHT)/g, "")));
  }
  const s9 = item(plan, "WILL-S9-REF");
  assert.ok(s9, "WILL-S9-REF execution reference missing");
  assert.equal(s9.state, "consider");
  assert.ok(s9.reason.includes("Wills Act 1837 s 9"));
  assert.ok(s9.reason.includes("wa1837-s9"));
  assert.ok(plan.gaps.some((g) => g.includes("No prescribed will form")));
});

test("Trusts plan does not invent a chargeable-event form without a recorded event", () => {
  const plan = buildFormPlan(get("EP-008"));
  assert.ok(item(plan, "TRS"), "TRS entry missing");
  assert.equal(item(plan, "TRS")?.state, "consider");
  assert.ok(plan.gaps.some((g) => g.includes("trsStatus='unreviewed'")));
  assert.equal(item(plan, "IHT100"), undefined, "IHT100 must not appear without a recorded event");

  const updated = get("EP-008");
  updated.trsStatus = "update required";
  const updatedPlan = buildFormPlan(updated);
  assert.equal(item(updatedPlan, "TRS")?.state, "required");
  assert.ok(updatedPlan.gaps.some((g) => g.includes("trsRef")));

  const withGift = get("EP-008");
  withGift.gifts = [
    {
      id: "g1",
      beneficiary: "b",
      kind: "specific",
      instruction: "Fictional gift for review",
      share: null,
      condition: "",
      substitute: "",
    },
  ];
  assert.ok(item(buildFormPlan(withGift), "IHT100"), "IHT100 should be considered where a gift is recorded");
});

test("Accounts plan points only at the estate accounts guidance entry", () => {
  const plan = buildFormPlan(get("EP-006"));
  assert.equal(item(plan, "ESTATE-ACCOUNTS")?.state, "consider");
  assert.equal(plan.items.length, 1);
  assert.ok(plan.gaps.some((g) => g.includes("No prescribed form")));
});

test("a recorded grant marks the application forms not indicated", () => {
  const m = get("EP-001");
  m.administrationStage = "Grant recorded";
  m.grantDate = "2026-12-01";
  const plan = buildFormPlan(m);
  assert.equal(item(plan, "PA1P")?.state, "not indicated");
  assert.equal(item(plan, "PA1A")?.state, "not indicated");
  assert.ok(item(plan, "PA1P")?.reason.includes("Grant already recorded"));
  assert.ok(item(plan, "ESTATE-ACCOUNTS"), "estate accounts guidance should be considered after grant");
  assert.equal(item(plan, "PA1P-ONLINE"), undefined, "no online application once the grant is recorded");
});

test("a reviewed full account requires IHT400 and only evidenced schedules", () => {
  const m = get("EP-003");
  m.taxRoute = "full account (reviewed)";
  m.hmrcCode = "";
  const plan = buildFormPlan(m);
  assert.equal(item(plan, "IHT400")?.state, "required");
  assert.ok(item(plan, "IHT400")?.gap?.includes("hmrcCode"));
  assert.equal(item(plan, "IHT422")?.state, "required");
  assert.ok(item(plan, "IHT405"), "property schedule expected for the recorded property asset");
  assert.equal(item(plan, "IHT411"), undefined, "no shares are recorded, so IHT411 must be absent");
  assert.equal(item(plan, "IHT409"), undefined, "no pension is recorded, so IHT409 must be absent");
  assert.equal(item(plan, "IHT403"), undefined, "no lifetime gifts are recorded, so IHT403 must be absent");

  const withCode = get("EP-003");
  withCode.taxRoute = "full account (reviewed)";
  withCode.hmrcCode = "IHT-REF-001";
  assert.equal(item(buildFormPlan(withCode), "IHT400")?.gap, undefined);

  const onlyCash = get("EP-001");
  onlyCash.taxRoute = "full account (reviewed)";
  onlyCash.assets = onlyCash.assets.filter((a) => !a.liability && a.id === "bank-a");
  const cashPlan = buildFormPlan(onlyCash);
  assert.ok(item(cashPlan, "IHT406"), "bank account schedule expected");
  assert.equal(item(cashPlan, "IHT405"), undefined);
  assert.equal(item(cashPlan, "IHT419"), undefined, "no liability recorded, so IHT419 must be absent");
});

test("IHT205 is flagged as legacy for a death after 31 December 2021", () => {
  const plan = buildFormPlan(get("EP-001"));
  const iht205 = item(plan, "IHT205");
  assert.ok(iht205, "IHT205 entry should be listed for an excepted estate to explain the legacy rule");
  assert.equal(iht205.state, "consider");
  assert.ok(iht205.gap?.includes("31 December 2021"));
  assert.equal(item(plan, "IHT400")?.state, "not indicated");

  const legacy = get("EP-001");
  legacy.deathDate = "2021-06-01";
  assert.equal(item(buildFormPlan(legacy), "IHT205")?.state, "required");
});

test("the plan is deterministic across calls and does not mutate the matter", () => {
  for (const fixture of fixtures) {
    const before = JSON.stringify(fixture);
    const first = buildFormPlan(fixture);
    const second = buildFormPlan(fixture);
    assert.equal(JSON.stringify(first), JSON.stringify(second), fixture.id + " plan is not deterministic");
    assert.equal(JSON.stringify(fixture), before, fixture.id + " matter was mutated");
    assert.equal(formPlanToText(first), formPlanToText(second));
    assert.equal(formPlanToMarkdown(first), formPlanToMarkdown(second));
  }
  // A copy of the same matter produces the same plan as the original.
  const original = get("EP-003");
  const clone = structuredClone(original);
  assert.deepEqual(buildFormPlan(clone), buildFormPlan(original));
});

test("items are sorted by state, then formId, with required first", () => {
  const plan = buildFormPlan(get("EP-003"));
  const order = { required: 0, consider: 1, "not indicated": 2 } as const;
  for (let i = 1; i < plan.items.length; i += 1) {
    const prev = plan.items[i - 1];
    const next = plan.items[i];
    const byState = order[prev.state] - order[next.state];
    assert.ok(byState < 0 || (byState === 0 && prev.formId <= next.formId), "items are out of order at " + i);
  }
  assert.equal(plan.items[0].state, "required");
});

test("formPlanToText contains the note, every item and every gap", () => {
  const plan = buildFormPlan(get("EP-002"));
  const text = formPlanToText(plan);
  assert.ok(text.includes("EP-002"));
  assert.ok(text.includes(plan.note));
  for (const entry of plan.items) {
    assert.ok(text.includes(entry.formId), "text missing " + entry.formId);
    assert.ok(text.includes(entry.reason));
  }
  for (const gap of plan.gaps) assert.ok(text.includes(gap));
});

test("formPlanToMarkdown keeps a valid table when fields contain quotes, pipes and newlines", () => {
  const m = get("EP-001");
  m.id = 'EP-"quoted" | pipe';
  const plan = buildFormPlan(m);
  // Inject a hostile reason directly to prove the renderer escapes it.
  const hostile: FormPlan = {
    ...plan,
    items: plan.items.map((entry, index) =>
      index === 0
        ? { ...entry, reason: 'He said "review | now"\nand \\then | done', gap: 'a | b "c"' }
        : entry,
    ),
    gaps: ['gap with | pipe and "quotes" and\na newline'],
  };
  const md = formPlanToMarkdown(hostile);
  const escapedNote = plan.note.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  assert.ok(md.includes(escapedNote));
  assert.ok(md.startsWith("# Form plan — "));
  assert.ok(md.includes("EP-\\\"quoted\\\" \\| pipe"), "matterId should be escaped in the heading");
  assert.ok(md.includes("a \\| b \\\"c\\\""), "gap cell should escape pipes and quotes");

  const rows = md.split("\n").filter((line) => line.startsWith("|"));
  assert.ok(rows.length >= 3, "expected header, separator and item rows");
  for (const row of rows) {
    // Count unescaped pipe characters; each valid row must have 7 (6 columns) plus leading/trailing empties.
    const pipes = row.match(/(?<!\\)\|/g) ?? [];
    assert.equal(pipes.length, 7, "row does not have 6 columns: " + row);
  }
  assert.ok(!/He said "review | now"/.test(md), "raw unescaped reason must not appear");
  assert.ok(md.includes('He said \\"review \\| now\\" and \\\\then \\| done'), "escaped reason should be present");
});
