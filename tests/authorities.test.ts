import test from "node:test";
import assert from "node:assert/strict";
import type { Module } from "../lib/domain.ts";
import { AUTHORITIES, authorityById, authoritySearch, authoritiesForModule } from "../lib/authorities.ts";

const TODAY = new Date().toISOString().slice(0, 10);
const MODULES: Module[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const KINDS = [
  "statute",
  "statutory-instrument",
  "court-rule",
  "practice-direction",
  "guidance",
  "regulator",
  "form",
  "professional",
];

const isIsoDate = (value: string): boolean => {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

test("authority register has a sensible number of entries and unique ids", () => {
  assert.ok(AUTHORITIES.length >= 45 && AUTHORITIES.length <= 120, "expected 45-120 authorities, got " + AUTHORITIES.length);
  const ids = AUTHORITIES.map((authority) => authority.id);
  assert.equal(new Set(ids).size, ids.length, "authority ids must be unique");
  for (const id of ids) assert.ok(id.trim().length > 0 && id === id.trim());
});

test("every authority has an https URL, a known kind, an issuer and a valid checkedOn", () => {
  for (const authority of AUTHORITIES) {
    assert.ok(authority.url.startsWith("https://"), authority.id + " URL must be https");
    assert.ok(authority.url.length > 10);
    assert.ok(KINDS.includes(authority.kind), authority.id + " has an unknown kind");
    assert.ok(authority.issuer.trim().length > 0, authority.id + " issuer missing");
    assert.ok(authority.title.trim().length > 4, authority.id + " title missing");
    assert.ok(authority.topic.trim().length > 2, authority.id + " topic missing");
    assert.ok(["verified", "indexed"].includes(authority.status), authority.id + " status");
    assert.ok(isIsoDate(authority.checkedOn), authority.id + " checkedOn must be an ISO date");
    assert.ok(authority.checkedOn <= TODAY, authority.id + " checkedOn must not be in the future");
    assert.ok(authority.appliesTo.length > 0, authority.id + " appliesTo must not be empty");
    const applies = authority.appliesTo as readonly string[];
    for (const target of applies) {
      assert.ok(target === "All" || MODULES.includes(target as Module), authority.id + " appliesTo " + target);
    }
    if (applies.includes("All")) assert.equal(applies.length, 1, authority.id + " should use [\"All\"] alone");
  }
});

test("every indexed authority explains why it was not verified", () => {
  for (const authority of AUTHORITIES) {
    if (authority.status === "indexed") {
      assert.ok(authority.note && authority.note.trim().length > 20, authority.id + " indexed entry needs a note");
    }
  }
  // The shipped register is mostly verified primary sources.
  const verified = AUTHORITIES.filter((authority) => authority.status === "verified").length;
  assert.ok(verified >= 50, "expected at least 50 verified authorities, got " + verified);
});

test("authorityById round-trips every authority and returns undefined for unknown ids", () => {
  for (const authority of AUTHORITIES) assert.equal(authorityById(authority.id), authority);
  assert.equal(authorityById("not-an-authority"), undefined);
  assert.equal(authorityById(""), undefined);
});

test("authoritiesForModule includes module entries and every All entry", () => {
  const all = AUTHORITIES.filter((authority) => {
    const applies = authority.appliesTo as readonly string[];
    return applies.length === 1 && applies[0] === "All";
  });
  assert.ok(all.length >= 3, "expected cross-cutting All authorities");
  for (const mod of MODULES) {
    const list = authoritiesForModule(mod);
    assert.ok(list.length >= 5, mod + " returned " + list.length + " authorities");
    assert.equal(new Set(list.map((authority) => authority.id)).size, list.length);
    for (const authority of all) {
      assert.ok(list.some((item) => item.id === authority.id), mod + " is missing All authority " + authority.id);
    }
    for (const authority of list) {
      const applies = authority.appliesTo as readonly string[];
      assert.ok(applies.includes("All") || applies.includes(mod), authority.id + " is out of scope for " + mod);
    }
  }
});

test("core subject areas are covered by primary legislation", () => {
  const ids = new Set(AUTHORITIES.map((authority) => authority.id));
  for (const id of [
    "wa1837-s9",
    "wa1837-s15",
    "wa1837-s18",
    "wa1837-s33",
    "aea1925-s46",
    "aea1925-s47",
    "ihta1984-s4",
    "ihta1984-s7",
    "ihta1984-s8A",
    "ihta1984-s18",
    "mca2005-s1",
    "mca2005-s2",
    "mca2005-s3",
    "mca2005-s9",
    "lpa-regs-2007",
    "cop-rules-2017",
    "ncpr1987",
    "mlr2017",
    "sra-accounts-rules",
    "ico-lawful-basis",
  ]) {
    assert.ok(ids.has(id), "missing authority " + id);
  }
  const statutes = AUTHORITIES.filter((authority) => authority.kind === "statute" || authority.kind === "statutory-instrument" || authority.kind === "court-rule");
  assert.ok(statutes.length >= 25, "expected at least 25 legislative entries, got " + statutes.length);
});

test("authoritySearch matches id, title, topic and issuer case-insensitively", () => {
  assert.deepEqual(
    authoritySearch("wills act").map((authority) => authority.id),
    authoritySearch("WILLS ACT").map((authority) => authority.id),
  );
  assert.ok(authoritySearch("wills act").some((authority) => authority.id === "wa1837-s9"));
  assert.ok(authoritySearch("Wa1837-S9").some((authority) => authority.id === "wa1837-s9"));
  assert.ok(authoritySearch("ico").every((authority) => authority.issuer === "ICO" || authority.id.includes("ico")));
  assert.ok(authoritySearch("SRA").some((authority) => authority.id === "sra-accounts-rules"));
  assert.ok(authoritySearch("sra accounts").some((authority) => authority.id === "sra-accounts-rules"));
  assert.ok(authoritySearch("trust registration").some((authority) => authority.id === "hmrc-trs-register"));
  assert.ok(authoritySearch("inheritance tax act 1984").some((authority) => authority.id === "ihta1984-s4"));
});

test("authoritySearch returns an empty list for blank or unmatched queries", () => {
  assert.deepEqual(authoritySearch(""), []);
  assert.deepEqual(authoritySearch("   "), []);
  assert.deepEqual(authoritySearch("no-such-authority-xyz"), []);
});

test("citations are populated for legislative entries", () => {
  for (const authority of AUTHORITIES) {
    if (["statute", "statutory-instrument", "court-rule"].includes(authority.kind)) {
      assert.ok(authority.citation && authority.citation.trim().length > 3, authority.id + " needs a citation");
    }
  }
});
