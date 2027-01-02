import test from "node:test";
import assert from "node:assert/strict";
import type { Module } from "../lib/domain.ts";
import { FORM_AREAS, FORMS, formById, formSearch, formsForModule } from "../lib/forms.ts";

const TODAY = new Date().toISOString().slice(0, 10);
const MODULES: Module[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const isIsoDate = (value: string): boolean => {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

test("form library has a sensible number of entries and unique ids", () => {
  assert.ok(FORMS.length >= 45 && FORMS.length <= 200, "expected 45-200 forms, got " + FORMS.length);
  const ids = FORMS.map((form) => form.id);
  assert.equal(new Set(ids).size, ids.length, "form ids must be unique");
  for (const id of ids) assert.ok(id.trim().length > 0 && id === id.trim());
});

test("every form has an https URL, a known area and provider, and a valid checkedOn", () => {
  for (const form of FORMS) {
    assert.ok(form.url.startsWith("https://"), form.id + " URL must be https");
    assert.ok(form.url.length > 10);
    assert.ok(FORM_AREAS.includes(form.area), form.id + " has an unknown area");
    assert.ok(form.provider.trim().length > 0, form.id + " provider missing");
    assert.ok(form.usedWhen.trim().length > 20, form.id + " usedWhen is too short");
    assert.ok(form.channel.trim().length > 0, form.id + " channel missing");
    assert.ok(["verified", "indexed", "unverified"].includes(form.status), form.id + " status");
    assert.ok(isIsoDate(form.checkedOn), form.id + " checkedOn must be an ISO date");
    assert.ok(form.checkedOn <= TODAY, form.id + " checkedOn must not be in the future");
  }
});

test("every form has 3-6 preparation points and no form facsimile fields", () => {
  for (const form of FORMS) {
    assert.ok(form.keyPoints.length >= 3 && form.keyPoints.length <= 6, form.id + " keyPoints count");
    for (const point of form.keyPoints) {
      assert.ok(point.trim().length > 15, form.id + " has an empty or trivial key point");
    }
    // A form library entry records preparation notes, never a field-by-field copy.
    assert.ok(!("fields" in form), form.id + " must not carry a field list");
    assert.ok(!("fee" in form), form.id + " must not carry a fee");
  }
});

test("every companion id resolves to a form and is not the form itself", () => {
  for (const form of FORMS) {
    for (const companion of form.companions) {
      assert.notEqual(companion, form.id, form.id + " lists itself as a companion");
      const target = formById(companion);
      assert.ok(target, form.id + " companion does not resolve: " + companion);
      assert.ok(FORM_AREAS.includes(target.area));
    }
  }
});

test("formById round-trips every form and returns undefined for unknown ids", () => {
  for (const form of FORMS) assert.equal(formById(form.id), form);
  assert.equal(formById("NOT-A-FORM"), undefined);
  assert.equal(formById(""), undefined);
});

test("formsForModule returns sensible counts for every module", () => {
  const minimums: Record<Module, number> = { Probate: 40, LPA: 10, Wills: 5, Accounts: 10, Trusts: 5 };
  for (const mod of MODULES) {
    const forms = formsForModule(mod);
    assert.ok(forms.length >= minimums[mod], mod + " returned " + forms.length);
    assert.equal(new Set(forms.map((form) => form.id)).size, forms.length, mod + " returned duplicates");
  }
  // Each module must include the forms that drive its core work.
  assert.ok(formsForModule("Probate").some((form) => form.id === "PA1P"));
  assert.ok(formsForModule("Probate").some((form) => form.id === "IHT400"));
  assert.ok(formsForModule("LPA").some((form) => form.id === "LP1F"));
  assert.ok(formsForModule("LPA").some((form) => form.id === "LP1H"));
  assert.ok(formsForModule("Wills").some((form) => form.id === "WILL-S9-REF"));
  assert.ok(formsForModule("Accounts").some((form) => form.area === "Estate accounts"));
  assert.ok(formsForModule("Trusts").some((form) => form.id === "TRS"));
});

test("formsForModule keeps only the mapped areas and every form is reachable", () => {
  const expected: Record<Module, string[]> = {
    Probate: ["Probate", "IHT", "Estate accounts"],
    LPA: ["LPA", "Court of Protection"],
    Wills: ["Wills", "Court of Protection"],
    Accounts: ["Estate accounts", "IHT"],
    Trusts: ["Trusts"],
  };
  const reachable = new Set<string>();
  for (const mod of MODULES) {
    for (const form of formsForModule(mod)) {
      assert.ok(expected[mod].includes(form.area), mod + " returned out-of-scope area " + form.area);
      reachable.add(form.id);
    }
  }
  for (const form of FORMS) assert.ok(reachable.has(form.id), form.id + " is not returned by any module");
});

test("formSearch matches id, title, area and usedWhen case-insensitively", () => {
  assert.deepEqual(
    formSearch("pa1p").map((form) => form.id),
    formSearch("PA1P").map((form) => form.id),
  );
  assert.ok(formSearch("pa1p").some((form) => form.id === "PA1P"));
  assert.ok(formSearch("Pa1P").some((form) => form.id === "PA1P"));
  assert.ok(formSearch("inheritance tax account").some((form) => form.id === "IHT400"));
  assert.ok(formSearch("court of protection").some((form) => form.area === "Court of Protection"));
  assert.ok(formSearch("Estate accounts").some((form) => form.area === "Estate accounts"));
  assert.ok(formSearch("lasting power of attorney").some((form) => form.id === "LP1F"));
  assert.ok(formSearch("trust registration").some((form) => form.id === "TRS"));
  assert.ok(formSearch("probate").length >= 10);
});

test("formSearch returns an empty list for blank or unmatched queries", () => {
  assert.deepEqual(formSearch(""), []);
  assert.deepEqual(formSearch("   "), []);
  assert.deepEqual(formSearch("no-such-form-xyz"), []);
});

test("FORM_AREAS lists every area exactly once", () => {
  assert.equal(new Set(FORM_AREAS).size, FORM_AREAS.length);
  const used = new Set(FORMS.map((form) => form.area));
  for (const area of FORM_AREAS) assert.ok(used.has(area), "area has no forms: " + area);
});
