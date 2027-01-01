/**
 * EstatePilot connector CLI — offline only.
 *
 * Run with: node --experimental-strip-types scripts/connectors.ts <command>
 * Commands: list | show <id> | check | manifest | plan <id> <read|write>
 *
 * The CLI reads the connector registry in lib/connectors.ts and, for `check`, the process
 * environment. It never prints an environment value, never opens a socket and never writes a file.
 * Exit code is 0 on success and 1 for an unknown command, unknown connector id or invalid action.
 */
import {
  CONNECTORS,
  connectorById,
  connectorReadiness,
  exportConnectorManifest,
  validateConnectorUse,
} from "../lib/connectors.ts";
import type { Connector } from "../lib/connectors.ts";

const USAGE = [
  "Usage: node --experimental-strip-types scripts/connectors.ts <command>",
  "",
  "Commands:",
  "  list                     list every connector in the registry",
  "  show <id>                show one connector's contract",
  "  check                    report which env keys are present (names only)",
  "  manifest                 print the deterministic JSON manifest",
  "  plan <id> <read|write>   dry-run a connector action; makes no network call",
].join("\n");

const pad = (value: string, width: number): string => value.padEnd(width, " ");
const list = (values: string[]): string => (values.length === 0 ? "none" : values.join(", "));

function printConnector(connector: Connector): void {
  const readiness = connectorReadiness(connector.id, process.env);
  console.log(`id: ${connector.id}`);
  console.log(`name: ${connector.name}`);
  console.log(`provider: ${connector.provider}`);
  console.log(`category: ${connector.category}`);
  console.log(`url: ${connector.url}`);
  console.log(`description: ${connector.description}`);
  console.log(`direction: ${connector.direction}`);
  console.log(`auth: ${connector.auth}`);
  console.log(`envKeys: ${list(connector.envKeys)}`);
  console.log("capabilities:");
  for (const capability of connector.capabilities) console.log(`  - ${capability}`);
  console.log("dataShared:");
  for (const item of connector.dataShared) console.log(`  - ${item}`);
  console.log(`appliesTo: ${list(connector.appliesTo)}`);
  console.log(`status: ${connector.status}`);
  console.log(`requiresApproval: ${connector.requiresApproval}`);
  console.log(`checkedOn: ${connector.checkedOn}`);
  console.log(
    `envStatus: ${readiness.configured ? "configured" : "not configured"}${
      readiness.missing.length > 0 ? ` (missing names: ${list(readiness.missing)})` : ""
    }`,
  );
  console.log("note: contract record only; this build makes no live calls.");
}

function commandList(): void {
  console.log(
    `EstatePilot connectors — offline registry, no live calls. ${CONNECTORS.length} connectors.`,
  );
  console.log(
    `${pad("id", 33)}${pad("category", 11)}${pad("direction", 11)}${pad("status", 16)}${pad("approval", 13)}name`,
  );
  for (const connector of CONNECTORS) {
    console.log(
      `${pad(connector.id, 33)}${pad(connector.category, 11)}${pad(connector.direction, 11)}${pad(connector.status, 16)}${pad(
        connector.requiresApproval ? "required" : "not required",
        13,
      )}${connector.name}`,
    );
  }
}

function commandShow(id: string | undefined): void {
  if (!id) {
    console.error("show requires a connector id.\n");
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }
  const connector = connectorById(id);
  if (!connector) {
    console.error(`Unknown connector id: ${id}`);
    console.error(`Known ids: ${list(CONNECTORS.map((entry) => entry.id))}`);
    process.exitCode = 1;
    return;
  }
  printConnector(connector);
}

function commandCheck(): void {
  console.log("Environment check — variable names only; values are never read into output.");
  let ready = 0;
  for (const connector of CONNECTORS) {
    const readiness = connectorReadiness(connector.id, process.env);
    if (readiness.configured) ready += 1;
    const state = readiness.configured ? "ready  " : "missing";
    const detail =
      connector.envKeys.length === 0
        ? "no env keys required"
        : readiness.configured
          ? `all env keys present (${list(connector.envKeys)})`
          : `needs: ${list(readiness.missing)}`;
    console.log(`${state}  ${pad(connector.id, 33)}${detail}`);
  }
  console.log(`${ready} of ${CONNECTORS.length} connectors have all declared env keys present.`);
  console.log("No network call was made.");
}

function commandPlan(id: string | undefined, actionArg: string | undefined): void {
  if (!id) {
    console.error("plan requires a connector id and an action (read or write).\n");
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }
  const connector = connectorById(id);
  if (!connector) {
    console.error(`Unknown connector id: ${id}`);
    console.error(`Known ids: ${list(CONNECTORS.map((entry) => entry.id))}`);
    process.exitCode = 1;
    return;
  }
  if (actionArg !== "read" && actionArg !== "write") {
    console.error(`plan requires an action of "read" or "write" (received: ${actionArg ?? "none"}).`);
    process.exitCode = 1;
    return;
  }
  const action: "read" | "write" = actionArg;
  const readiness = connectorReadiness(connector.id, process.env);
  const decision = validateConnectorUse(connector.id, action, { humanApproved: false });

  console.log("Dry run — this is a plan, not an execution. No network call was made.");
  console.log("");
  console.log(`connector: ${connector.id} (${connector.name})`);
  console.log(`action: ${action}`);
  console.log(`direction: ${connector.direction}`);
  console.log(`status: ${connector.status}`);
  console.log(`requiresApproval: ${connector.requiresApproval}`);
  console.log(
    `env: ${
      connector.envKeys.length === 0
        ? "no env keys required"
        : readiness.configured
          ? "all declared env keys present (names only)"
          : `missing ${list(readiness.missing)} (names only; values never printed)`
    }`,
  );
  console.log(`policy decision with no approval recorded: ${decision.allowed ? "allowed" : "blocked"}`);
  console.log(`reason: ${decision.reason}`);
  console.log("");
  console.log("A human must approve any write, submit, sign or pay action before it can proceed.");
  if (action === "write") {
    console.log(
      "Approval was not recorded for this plan, so the write is blocked. Even with approval, no live call would be made by this build.",
    );
  } else {
    console.log("This read is a plan only; no data would be fetched by this build.");
  }
  console.log("No network call was made.");
}

function main(): void {
  const argv = process.argv.slice(2);
  const command = argv[0];
  switch (command) {
    case "list":
      commandList();
      return;
    case "show":
      commandShow(argv[1]);
      return;
    case "check":
      commandCheck();
      return;
    case "manifest":
      console.log(exportConnectorManifest());
      return;
    case "plan":
      commandPlan(argv[1], argv[2]);
      return;
    default:
      if (command) console.error(`Unknown command: ${command}\n`);
      console.error(USAGE);
      process.exitCode = 1;
  }
}

main();
