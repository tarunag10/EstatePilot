import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import {
  STORAGE_KEY,
  STORAGE_VERSION,
  MAX_STORED_MATTERS,
  parseStoredWorkspace,
  sanitizeMatter,
  serializeWorkspace,
} from "../lib/storage.ts";
import { findings } from "../lib/domain.ts";

test("workspace serialization round-trips fictional matters and selection", () => {
  const matters = structuredClone(fixtures);
  const stored = parseStoredWorkspace(serializeWorkspace(matters, "EP-007"));
  assert.ok(stored);
  assert.equal(stored.selected, "EP-007");
  assert.deepEqual(stored.matters, matters);
  assert.equal(STORAGE_KEY, "estatepilot.workspace.v1");
});

test("corrupt, missing, empty or future-version storage is ignored", () => {
  for (const raw of [
    null,
    "",
    "not json",
    "[]",
    "null",
    JSON.stringify({ version: STORAGE_VERSION + 1, matters: fixtures }),
    JSON.stringify({ version: STORAGE_VERSION, matters: [] }),
    JSON.stringify({ version: STORAGE_VERSION, matters: [{ id: "x", module: "Unknown" }] }),
  ])
    assert.equal(parseStoredWorkspace(raw), null, String(raw));
});

test("stored records are validated before use", () => {
  const valid = structuredClone(fixtures.find((m) => m.id === "EP-006")!);
  const raw = {
    version: STORAGE_VERSION,
    selected: "missing",
    matters: [
      {
        ...valid,
        revision: -5,
        openingPence: 1.5,
        statementPence: -1,
        ledger: [
          { ...valid.ledger[0], pence: "lots", date: "2026-02-31", kind: "hacked" },
        ],
        evidence: [{ ...valid.evidence[0], kind: "Unknown", date: "not a date" }],
        checks: [null, { id: "liab", label: "Checked", done: "yes" }],
        adminStage: "Bogus",
      },
      { id: "bad id!", module: "Accounts" },
    ],
  };
  const stored = parseStoredWorkspace(JSON.stringify(raw));
  assert.ok(stored);
  assert.equal(stored.matters.length, 1);
  const m = stored.matters[0];
  assert.equal(stored.selected, m.id);
  assert.equal(m.revision, 0);
  assert.equal(m.openingPence, null);
  assert.equal(m.statementPence, null);
  assert.equal(m.ledger[0].pence, null);
  assert.equal(m.ledger[0].date, "");
  assert.equal(m.ledger[0].kind, "receipt");
  assert.equal(m.evidence[0].kind, "Review note");
  assert.equal(m.evidence[0].date, "");
  assert.equal(m.checks.length, 1);
  assert.equal(m.checks[0].done, false);
  // Invalid stored figures surface as findings rather than becoming zero.
  assert.ok(findings(m).some((f) => f.id === "ledger-l1"));
});

test("duplicate record and matter ids are made unique; invalid overrides are dropped", () => {
  const source = structuredClone(fixtures.find((m) => m.id === "EP-003")!);
  source.assets.push({ ...source.assets[0] });
  const raw = {
    version: STORAGE_VERSION,
    selected: "EP-003",
    matters: [source, source, ...Array.from({ length: MAX_STORED_MATTERS + 5 }, (_, i) => ({ ...source, id: "EP-X" + i }))],
  };
  const stored = parseStoredWorkspace(JSON.stringify(raw));
  assert.ok(stored);
  assert.ok(stored.matters.length <= MAX_STORED_MATTERS);
  assert.equal(new Set(stored.matters.map((m) => m.id)).size, stored.matters.length);
  const ids = stored.matters[0].assets.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("older saved matters gain safe defaults for newer fields", () => {
  const legacy = structuredClone(fixtures[0]) as unknown as Record<string, unknown>;
  for (const key of ["history", "deadlines", "distributions", "grantRoute", "grantDate", "formVersion", "appointmentMethod", "continuationSheets", "lp3Log", "reservePence", "balanceHistory", "trusteeEvents", "trustTerms", "beneficiaryClasses", "trsStatus", "trsRef", "reviewDate"])
    delete legacy[key];
  const stored = parseStoredWorkspace(JSON.stringify({ version: STORAGE_VERSION, selected: "EP-001", matters: [legacy] }));
  assert.ok(stored);
  const m = stored.matters[0];
  assert.equal(m.grantRoute, "not confirmed");
  assert.deepEqual(m.history, []);
  assert.deepEqual(m.deadlines, []);
  assert.equal(m.trsStatus, "unreviewed");
  assert.equal(m.assets[0].sharePct, null);
  assert.deepEqual(m.assets[0].history, []);
});
test("stored history, distribution and trust records are validated", () => {
  const source = structuredClone(fixtures.find((m) => m.id === "EP-008")!);
  source.history.push({ id: "h1", revision: 2, at: "2026-12-31T10:00:00Z", kind: "edit", summary: "Edited", changes: [{ field: "Notes", before: "a", after: "b" }] });
  source.deadlines.push({ id: "d1", title: "Chase", dueDate: "2026-13-40", done: "yes" as unknown as boolean, note: "" });
  source.trusteeEvents.push({ id: "te1", name: "Trustee", event: "unknown" as unknown as "appointed", date: "2026-11-01", note: "" });
  const stored = parseStoredWorkspace(JSON.stringify({ version: STORAGE_VERSION, selected: "EP-008", matters: [source] }));
  assert.ok(stored);
  const m = stored.matters[0];
  assert.equal(m.history[0].kind, "edit");
  assert.equal(m.history[0].changes[0].after, "b");
  assert.equal(m.deadlines[0].dueDate, "");
  assert.equal(m.deadlines[0].done, false);
  assert.equal(m.trusteeEvents[1].event, "appointed");
});
test("sanitizeMatter rejects non-objects and keeps valid nested types", () => {
  assert.equal(sanitizeMatter(null), null);
  assert.equal(sanitizeMatter("text"), null);
  const m = sanitizeMatter(fixtures.find((x) => x.id === "EP-005"));
  assert.ok(m);
  assert.equal(m.gifts[0].share, null);
  assert.equal(m.gifts[1].share, 50);
  assert.equal(m.willInstructions.revocation, "revoke previous");
  assert.equal(m.checks.every((c) => c.done === false), true);
});
