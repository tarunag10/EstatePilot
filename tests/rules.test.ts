import test from "node:test";
import assert from "node:assert/strict";
import type { Module } from "../lib/domain.ts";
import { AUTHORITIES, authorityById } from "../lib/authorities.ts";
import { RULES, ruleById, rulesByAuthority, rulesForModule, validateRuleRegister } from "../lib/rules.ts";

const TODAY = new Date().toISOString().slice(0, 10);
const MODULES: Module[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const isIsoDate = (value: string): boolean => {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

test("rule register has 40-70 rules with unique ids", () => {
  assert.ok(RULES.length >= 40 && RULES.length <= 70, "expected 40-70 rules, got " + RULES.length);
  const ids = RULES.map((rule) => rule.id);
  assert.equal(new Set(ids).size, ids.length, "rule ids must be unique");
  for (const id of ids) assert.ok(id.trim().length > 0 && id === id.trim());
});

test("validateRuleRegister() returns an empty list for the shipped data", () => {
  assert.deepEqual(validateRuleRegister(), []);
});

test("every rule authorityId resolves to an entry in the authority register", () => {
  const known = new Set(AUTHORITIES.map((authority) => authority.id));
  for (const rule of RULES) {
    assert.ok(rule.authorityIds.length > 0, rule.id + " has no authorities");
    for (const authorityId of rule.authorityIds) {
      assert.ok(known.has(authorityId), rule.id + " references unknown authority " + authorityId);
      assert.ok(authorityById(authorityId), rule.id + " authority does not resolve: " + authorityId);
    }
    assert.equal(new Set(rule.authorityIds).size, rule.authorityIds.length, rule.id + " repeats an authority");
  }
  // Most of the authority register is used by at least one rule; the register may also list
  // sources that support the workflow without yet carrying a coded rule.
  const cited = new Set(RULES.flatMap((rule) => rule.authorityIds));
  assert.ok(cited.size >= 45, "expected the rule register to cite at least 45 authorities, got " + cited.size);
});

test("every rule has a known module, automation value and valid checkedOn", () => {
  for (const rule of RULES) {
    assert.ok(rule.module === "All" || MODULES.includes(rule.module), rule.id + " has an unknown module");
    assert.ok(["deterministic", "review-only"].includes(rule.automation), rule.id + " automation value");
    assert.ok(rule.title.trim().length >= 4, rule.id + " title");
    assert.ok(rule.statement.trim().length >= 20, rule.id + " statement");
    assert.ok(isIsoDate(rule.checkedOn), rule.id + " checkedOn must be an ISO date");
    assert.ok(rule.checkedOn <= TODAY, rule.id + " checkedOn must not be in the future");
  }
});

test("deterministic and review-only automations are both represented", () => {
  const deterministic = RULES.filter((rule) => rule.automation === "deterministic");
  const reviewOnly = RULES.filter((rule) => rule.automation === "review-only");
  assert.ok(deterministic.length >= 20, "expected at least 20 deterministic rules, got " + deterministic.length);
  assert.ok(reviewOnly.length >= 15, "expected at least 15 review-only rules, got " + reviewOnly.length);
  assert.equal(deterministic.length + reviewOnly.length, RULES.length);
});

test("statutory entitlement, capacity and tax rules stay review-only", () => {
  const mustBeReviewOnly = [
    "probate-excepted-estate-qualification",
    "probate-intestacy-entitlement",
    "probate-spouse-exemption",
    "probate-transferable-nrb",
    "probate-rnrb",
    "lpa-capacity-review",
    "wills-capacity-review",
    "wills-marriage-revocation",
    "wills-statutory-will",
    "trusts-trs-registerability",
    "trusts-iht100-event",
    "all-aml-cdd",
    "all-poca-reporting",
  ];
  for (const id of mustBeReviewOnly) {
    const rule = ruleById(id);
    assert.ok(rule, "missing rule " + id);
    assert.equal(rule.automation, "review-only", id + " must be review-only");
  }
  for (const rule of RULES) {
    if (/review-only/i.test(rule.title)) assert.equal(rule.automation, "review-only", rule.id);
  }
});

test("rulesForModule includes the module and All rules only", () => {
  const all = RULES.filter((rule) => rule.module === "All");
  for (const mod of MODULES) {
    const list = rulesForModule(mod);
    assert.ok(list.length >= 5, mod + " returned " + list.length + " rules");
    for (const rule of list) assert.ok(rule.module === mod || rule.module === "All", rule.id + " is out of scope for " + mod);
    for (const rule of all) assert.ok(list.some((item) => item.id === rule.id), mod + " is missing All rule " + rule.id);
    for (const rule of RULES.filter((item) => item.module === mod)) {
      assert.ok(list.some((item) => item.id === rule.id), mod + " is missing rule " + rule.id);
    }
  }
});

test("rulesByAuthority returns every rule that cites the authority", () => {
  for (const authority of AUTHORITIES) {
    const rules = rulesByAuthority(authority.id);
    const expected = RULES.filter((rule) => rule.authorityIds.includes(authority.id));
    assert.deepEqual(rules, expected, authority.id);
  }
  const probateRules = rulesByAuthority("ncpr1987");
  assert.ok(probateRules.length >= 5, "expected several rules citing the Non-Contentious Probate Rules 1987");
  for (const rule of probateRules) assert.equal(rule.module, "Probate");
  assert.deepEqual(rulesByAuthority("not-an-authority"), []);
});

test("ruleById round-trips every rule and returns undefined for unknown ids", () => {
  for (const rule of RULES) assert.equal(ruleById(rule.id), rule);
  assert.equal(ruleById("not-a-rule"), undefined);
  assert.equal(ruleById(""), undefined);
});

test("validateRuleRegister returns a mutable list and stays empty on repeated calls", () => {
  const first = validateRuleRegister();
  const second = validateRuleRegister();
  assert.ok(Array.isArray(first));
  assert.deepEqual(first, []);
  assert.deepEqual(second, []);
  assert.notEqual(first, second);
});
