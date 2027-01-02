import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import { validDate } from "../lib/domain.ts";
import { DEADLINE_RULES, computeDeadline, suggestedDeadlines } from "../lib/statutory-dates.ts";

const AREAS = ["Probate", "IHT", "LPA", "Trusts", "Wills", "Court of Protection"];
const TRIGGER_DATES = ["2026-01-15", "2026-10-12", "2027-02-28", "2028-02-29", "2029-12-31"];
const get = (id: string) => structuredClone(fixtures.find((m) => m.id === id)!);

test("every deadline rule has a resolvable-looking authority id and complete text", () => {
  const ids = new Set<string>();
  for (const rule of DEADLINE_RULES) {
    assert.ok(rule.id.trim().length > 0);
    assert.ok(!ids.has(rule.id), `duplicate rule id ${rule.id}`);
    ids.add(rule.id);
    assert.ok(rule.title.trim().length > 0);
    assert.ok(rule.trigger.trim().length > 0);
    assert.ok(rule.rule.trim().length > 0);
    assert.ok(AREAS.includes(rule.area), `unexpected area ${rule.area}`);
    assert.ok(rule.authorityIds.length > 0, `${rule.id} needs at least one authority id`);
    for (const authorityId of rule.authorityIds) {
      assert.match(authorityId, /^[a-z0-9][a-z0-9-]*$/, `${rule.id}: bad authority id ${authorityId}`);
      assert.ok(authorityId.length >= 4);
    }
    assert.equal(typeof rule.compute, "function");
  }
  assert.ok(DEADLINE_RULES.length >= 10);
});

test("every rule computes either a valid ISO date or null with a note", () => {
  for (const rule of DEADLINE_RULES) {
    for (const trigger of TRIGGER_DATES) {
      const due = rule.compute(trigger);
      if (due === null) {
        assert.ok(rule.note && rule.note.trim().length > 0, `${rule.id} returns null without a note`);
      } else {
        assert.match(due, /^\d{4}-\d{2}-\d{2}$/, `${rule.id} returned ${due}`);
        assert.equal(validDate(due), true, `${rule.id} returned an invalid date ${due}`);
        assert.ok(due > trigger, `${rule.id} due date ${due} should follow trigger ${trigger}`);
      }
    }
    assert.equal(rule.compute("2026-02-30"), null, `${rule.id} should reject an invalid date`);
  }
});

test("verified IHT payment and IHT400 delivery dates", () => {
  assert.equal(computeDeadline("iht-payment", "2026-01-15"), "2026-07-31");
  assert.equal(computeDeadline("iht-payment", "2026-10-12"), "2027-04-30");
  assert.equal(computeDeadline("iht-payment", "2026-12-31"), "2027-06-30");
  assert.equal(computeDeadline("iht400-delivery", "2026-01-15"), "2027-01-31");
  assert.equal(computeDeadline("iht400-delivery", "2026-10-12"), "2027-10-31");
  assert.equal(computeDeadline("iht400-delivery", "2028-02-10"), "2029-02-28");
  assert.equal(computeDeadline("iht-corrective-account", "2026-12-01"), "2027-06-01");
  assert.equal(computeDeadline("iht-land-loss-relief", "2026-10-12"), "2030-10-12");
  assert.equal(computeDeadline("iht-shares-loss-relief", "2026-10-12"), "2027-10-12");
});

test("verified IPFDA, TRS, caveat, standing search and LPA objection dates", () => {
  assert.equal(computeDeadline("ipfda-claim", "2026-12-01"), "2027-06-01");
  assert.equal(computeDeadline("ipfda-claim", "2026-08-31"), "2027-02-28");

  assert.equal(computeDeadline("trs-register-non-taxable", "2026-11-01"), "2027-01-30");
  assert.equal(computeDeadline("trs-register-taxable", "2026-11-01"), "2027-01-30");
  assert.equal(computeDeadline("trs-change-update", "2026-12-01"), "2027-03-01");
  assert.equal(computeDeadline("trs-annual-update", "2026-06-01"), "2028-01-31");
  assert.equal(computeDeadline("trs-annual-update", "2026-02-01"), "2027-01-31");
  assert.equal(computeDeadline("trs-annual-update", "2026-04-05"), "2027-01-31");
  assert.equal(computeDeadline("trs-annual-update", "2026-04-06"), "2028-01-31");

  assert.equal(computeDeadline("probate-caveat", "2026-12-01"), "2027-06-01");
  assert.equal(computeDeadline("standing-search", "2026-12-01"), "2027-06-01");
  assert.equal(computeDeadline("lpa-objection", "2026-11-01"), "2026-12-06");
});

test("rules with no statutory deadline return null and explain why", () => {
  const lpa = DEADLINE_RULES.find((rule) => rule.id === "lpa-registration")!;
  const probate = DEADLINE_RULES.find((rule) => rule.id === "probate-application")!;
  assert.equal(computeDeadline("lpa-registration", "2026-11-01"), null);
  assert.equal(computeDeadline("probate-application", "2026-10-12"), null);
  assert.match(lpa.note ?? "", /No statutory deadline/);
  assert.match(probate.note ?? "", /No statutory deadline/);
});

test("computeDeadline handles unknown ids and invalid dates", () => {
  assert.equal(computeDeadline("not-a-rule", "2026-10-12"), null);
  assert.equal(computeDeadline("iht-payment", "2026-02-30"), null);
  assert.equal(computeDeadline("iht-payment", ""), null);
  for (const rule of DEADLINE_RULES) {
    assert.equal(computeDeadline(rule.id, "2026-10-12"), rule.compute("2026-10-12"));
  }
});

test("suggestedDeadlines derives IHT dates from death and IPFDA from grant", () => {
  const ep001 = get("EP-001");
  const suggestions = suggestedDeadlines(ep001);
  assert.deepEqual(suggestions.map((s) => s.ruleId), ["iht-payment", "iht400-delivery"]);
  assert.equal(suggestions[0].triggerDate, "2026-10-12");
  assert.equal(suggestions[0].dueDate, "2027-04-30");
  assert.equal(suggestions[1].dueDate, "2027-10-31");
  for (const suggestion of suggestions) {
    assert.equal(validDate(suggestion.dueDate), true);
    assert.equal(computeDeadline(suggestion.ruleId, suggestion.triggerDate), suggestion.dueDate);
    assert.ok(suggestion.title.trim().length > 0);
    assert.ok(suggestion.rule.trim().length > 0);
    assert.ok(suggestion.authorityIds.length > 0);
  }

  const withGrant: typeof ep001 = { ...ep001, grantDate: "2027-02-01" };
  const granted = suggestedDeadlines(withGrant);
  const claim = granted.find((s) => s.ruleId === "ipfda-claim");
  assert.ok(claim);
  assert.equal(claim.dueDate, "2027-08-01");
  assert.equal(claim.triggerDate, "2027-02-01");

  const noDeath: typeof ep001 = { ...ep001, deathDate: "" };
  assert.deepEqual(suggestedDeadlines(noDeath), []);
  assert.deepEqual(suggestedDeadlines(get("EP-005")), []);
  assert.deepEqual(suggestedDeadlines(get("EP-006")), []);
  assert.deepEqual(suggestedDeadlines(get("EP-008")), []);
});

test("every deadline authority id resolves to the authority register", async () => {
  const { authorityById } = await import("../lib/authorities.ts");
  for (const rule of DEADLINE_RULES) {
    for (const id of rule.authorityIds) {
      assert.ok(authorityById(id), `${rule.id} cites unknown authority ${id}`);
    }
  }
  for (const suggestion of suggestedDeadlines({ ...fixtures[0] })) {
    for (const id of suggestion.authorityIds) assert.ok(authorityById(id), `suggestion cites unknown authority ${id}`);
  }
});
