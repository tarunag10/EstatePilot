import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  CONNECTORS,
  connectorById,
  connectorsForModule,
  connectorReadiness,
  exportConnectorManifest,
  validateConnectorUse,
} from "../lib/connectors.ts";
import type { Connector } from "../lib/connectors.ts";
import type { Module } from "../lib/domain.ts";

const MODULES: Module[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts"];
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

const canRead = (connector: Connector): boolean =>
  connector.direction === "read" || connector.direction === "read-write";
const canWrite = (connector: Connector): boolean =>
  connector.direction === "write" || connector.direction === "read-write";

test("connector ids are unique and every url is https", () => {
  const ids = CONNECTORS.map((connector) => connector.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(CONNECTORS.length, 16);
  for (const connector of CONNECTORS) {
    assert.match(connector.id, /^[a-z][a-z0-9-]*$/, connector.id);
    assert.ok(connector.url.startsWith("https://"), `${connector.id} url`);
    assert.ok(connector.name.length > 4, connector.id);
    assert.ok(connector.provider.length > 2, connector.id);
    assert.ok(connector.description.length > 40, connector.id);
    assert.ok(connector.auth.length > 10, connector.id);
    assert.ok(connector.capabilities.length > 0, connector.id);
    assert.ok(connector.dataShared.length > 0, connector.id);
    assert.ok(connector.appliesTo.length > 0, connector.id);
    assert.equal(connector.checkedOn, "2027-01-01", connector.id);
  }
});

test("every connector is unintegrated: status is planned or not-integrated only", () => {
  for (const connector of CONNECTORS) {
    assert.ok(
      connector.status === "planned" || connector.status === "not-integrated",
      `${connector.id} status ${connector.status}`,
    );
  }
});

test("envKeys are valid environment variable names and contain no values", () => {
  for (const connector of CONNECTORS) {
    assert.equal(new Set(connector.envKeys).size, connector.envKeys.length, connector.id);
    for (const key of connector.envKeys) {
      assert.match(key, /^[A-Z][A-Z0-9_]*$/, `${connector.id} env key ${key}`);
      assert.ok(key.length >= 4 && key.length <= 48, `${connector.id} env key length ${key}`);
      assert.ok(!key.includes("="), `${connector.id} env key must be a name, not an assignment`);
      assert.ok(!key.endsWith("_"), `${connector.id} env key must not end with an underscore`);
      assert.ok(!/\s/.test(key), `${connector.id} env key must not contain whitespace`);
    }
  }
});

test("every write-capable connector requires approval and read-only connectors do not", () => {
  for (const connector of CONNECTORS) {
    if (canWrite(connector)) {
      assert.equal(connector.requiresApproval, true, `${connector.id} can write and must require approval`);
    }
    if (!canWrite(connector)) {
      assert.equal(connector.direction, "read", connector.id);
      assert.equal(connector.requiresApproval, false, `${connector.id} is read-only`);
    }
  }
  const writeIds = CONNECTORS.filter(canWrite).map((connector) => connector.id);
  assert.ok(writeIds.includes("govuk-pay"));
  assert.ok(writeIds.includes("hmcts-myhmcts-probate"));
  assert.ok(writeIds.includes("esignature-adapter"));
  assert.ok(writeIds.includes("s3-document-storage"));
});

test("validateConnectorUse blocks unapproved writes and allows reads", () => {
  for (const connector of CONNECTORS) {
    if (canWrite(connector)) {
      const blocked = validateConnectorUse(connector.id, "write", { humanApproved: false });
      assert.equal(blocked.allowed, false, `${connector.id} write without approval`);
      assert.ok(blocked.reason.length > 10, connector.id);
      const approved = validateConnectorUse(connector.id, "write", { humanApproved: true });
      assert.equal(approved.allowed, true, `${connector.id} write with approval`);
      assert.match(approved.reason, /human approval/i);
      assert.match(approved.reason, /no live calls/i);
    }
    if (canRead(connector)) {
      const read = validateConnectorUse(connector.id, "read", { humanApproved: false });
      assert.equal(read.allowed, true, `${connector.id} read`);
    }
    if (!canRead(connector)) {
      const read = validateConnectorUse(connector.id, "read", { humanApproved: false });
      assert.equal(read.allowed, false, `${connector.id} declares no read capability`);
    }
    if (!canWrite(connector)) {
      const write = validateConnectorUse(connector.id, "write", { humanApproved: true });
      assert.equal(write.allowed, false, `${connector.id} declares no write capability`);
    }
  }
  const unknown = validateConnectorUse("not-a-connector", "read", { humanApproved: true });
  assert.equal(unknown.allowed, false);
  assert.match(unknown.reason, /Unknown connector/);
  const pay = validateConnectorUse("govuk-pay", "write", { humanApproved: false });
  assert.equal(pay.allowed, false);
  assert.match(pay.reason, /approve/i);
});

test("connectorReadiness reports missing keys without leaking values", () => {
  const secret = "SENTINEL-SECRET-VALUE-DO-NOT-PRINT";
  const missing = connectorReadiness("hmcts-myhmcts-probate", {});
  assert.deepEqual(missing, {
    configured: false,
    missing: ["MYHMCTS_ORGANISATION_ID", "MYHMCTS_SERVICE_URL"],
  });
  const partial = connectorReadiness("hmcts-myhmcts-probate", {
    MYHMCTS_ORGANISATION_ID: secret,
    MYHMCTS_SERVICE_URL: "   ",
  });
  assert.equal(partial.configured, false);
  assert.deepEqual(partial.missing, ["MYHMCTS_SERVICE_URL"]);
  const ready = connectorReadiness("hmcts-myhmcts-probate", {
    MYHMCTS_ORGANISATION_ID: secret,
    MYHMCTS_SERVICE_URL: "https://example.invalid/service",
  });
  assert.deepEqual(ready, { configured: true, missing: [] });
  assert.ok(!JSON.stringify(partial).includes(secret));
  assert.ok(!JSON.stringify(ready).includes(secret));
  assert.ok(!JSON.stringify(ready).includes("example.invalid"));
  assert.deepEqual(connectorReadiness("hmcts-form-finder", {}), { configured: true, missing: [] });
  assert.deepEqual(connectorReadiness("not-a-connector", { A: secret }), {
    configured: false,
    missing: [],
  });
  for (const connector of CONNECTORS) {
    const result = connectorReadiness(connector.id, { [secret]: secret });
    for (const key of result.missing) {
      assert.ok(connector.envKeys.includes(key), `${connector.id} missing key ${key} is declared`);
    }
    assert.ok(!JSON.stringify(result).includes(secret), connector.id);
  }
});

test("exportConnectorManifest parses as JSON and is stable across two calls", () => {
  const first = exportConnectorManifest();
  const second = exportConnectorManifest();
  assert.equal(first, second);
  const parsed: unknown = JSON.parse(first);
  assert.ok(parsed && typeof parsed === "object" && !Array.isArray(parsed));
  const manifest = parsed as {
    manifest: string;
    manifestVersion: number;
    liveCalls: boolean;
    count: number;
    policy: { writesRequireHumanApproval: boolean; envValuesIncluded: boolean };
    connectors: Connector[];
  };
  assert.equal(manifest.manifest, "estatepilot-connector-manifest");
  assert.equal(manifest.manifestVersion, 1);
  assert.equal(manifest.liveCalls, false);
  assert.equal(manifest.count, CONNECTORS.length);
  assert.equal(manifest.connectors.length, CONNECTORS.length);
  assert.equal(manifest.policy.writesRequireHumanApproval, true);
  assert.equal(manifest.policy.envValuesIncluded, false);
  const ids = manifest.connectors.map((connector) => connector.id);
  assert.deepEqual(ids, [...ids].sort());
  assert.deepEqual(ids, CONNECTORS.map((connector) => connector.id).sort());
  assert.deepEqual(manifest.connectors, [...CONNECTORS].sort((a, b) => (a.id < b.id ? -1 : 1)));
});

test("connectorsForModule covers all five modules and the registry", () => {
  const seen = new Set<string>();
  for (const moduleName of MODULES) {
    const matches = connectorsForModule(moduleName);
    assert.ok(matches.length > 0, `${moduleName} has connectors`);
    for (const connector of matches) {
      assert.ok(
        connector.appliesTo.some((entry) => entry === "All" || entry === moduleName),
        `${connector.id} applies to ${moduleName}`,
      );
      seen.add(connector.id);
    }
  }
  assert.equal(seen.size, CONNECTORS.length, "every connector applies to at least one module");
  assert.ok(connectorsForModule("Probate").some((c) => c.id === "hmcts-myhmcts-probate"));
  assert.ok(connectorsForModule("LPA").some((c) => c.id === "opg-lpa-online"));
  assert.ok(connectorsForModule("Trusts").some((c) => c.id === "hmrc-trust-registration-service"));
  assert.ok(connectorsForModule("Accounts").some((c) => c.id === "s3-document-storage"));
  assert.ok(connectorsForModule("Wills").some((c) => c.id === "esignature-adapter"));
  assert.equal(connectorById("govuk-pay")?.name, "GOV.UK Pay");
  assert.equal(connectorById("missing-id"), undefined);
});

const runCli = (args: string[], env: Record<string, string> = {}) => {
  const childEnv: NodeJS.ProcessEnv = { ...process.env, ...env };
  return spawnSync(process.execPath, ["--experimental-strip-types", "scripts/connectors.ts", ...args], {
    cwd: repoRoot,
    encoding: "utf8",
    env: childEnv,
  });
};

test("CLI list, show, check and manifest exit 0 and stay offline", () => {
  const listed = runCli(["list"]);
  assert.equal(listed.status, 0, listed.stderr);
  assert.match(listed.stdout, /16 connectors/);
  assert.match(listed.stdout, /hmcts-myhmcts-probate/);
  assert.match(listed.stdout, /govuk-notify/);

  const shown = runCli(["show", "hmcts-myhmcts-probate"]);
  assert.equal(shown.status, 0, shown.stderr);
  assert.match(shown.stdout, /requiresApproval: true/);
  assert.match(shown.stdout, /checkedOn: 2027-01-01/);
  assert.match(shown.stdout, /MYHMCTS_ORGANISATION_ID/);

  const secret = "SENTINEL-ENV-VALUE-DO-NOT-PRINT";
  const checked = runCli(["check"], {
    MYHMCTS_ORGANISATION_ID: secret,
    MYHMCTS_SERVICE_URL: secret,
  });
  assert.equal(checked.status, 0, checked.stderr);
  assert.match(checked.stdout, /MYHMCTS_ORGANISATION_ID/);
  assert.match(checked.stdout, /No network call was made/);
  assert.ok(!checked.stdout.includes(secret), "check must not print env values");

  const manifest = runCli(["manifest"]);
  assert.equal(manifest.status, 0, manifest.stderr);
  const parsed: unknown = JSON.parse(manifest.stdout);
  assert.ok(parsed && typeof parsed === "object");
  assert.equal((parsed as { liveCalls: boolean }).liveCalls, false);
});

test("CLI plan is a dry run and unknown ids or commands exit 1", () => {
  for (const action of ["read", "write"]) {
    const planned = runCli(["plan", "govuk-pay", action]);
    assert.equal(planned.status, 0, planned.stderr);
    assert.match(planned.stdout, /No network call was made/);
    assert.match(planned.stdout, /human must approve/i);
    assert.match(planned.stdout, /Dry run/);
  }
  const writePlan = runCli(["plan", "govuk-pay", "write"]);
  assert.match(writePlan.stdout, /blocked/);
  const readPlan = runCli(["plan", "govuk-pay", "read"]);
  assert.match(readPlan.stdout, /allowed/);

  assert.equal(runCli(["show", "not-a-connector"]).status, 1);
  assert.equal(runCli(["plan", "not-a-connector", "read"]).status, 1);
  assert.equal(runCli(["plan", "govuk-pay", "delete"]).status, 1);
  assert.equal(runCli(["not-a-command"]).status, 1);
  assert.equal(runCli([]).status, 1);
});
