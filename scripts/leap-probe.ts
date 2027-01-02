import { probeLeapSandbox } from "../lib/leap-live-probe.ts";
try {
  const result = await probeLeapSandbox(process.env, process.argv.slice(2));
  console.log("UK LEAP read-only connection check: HTTP " + result.status + (result.connected ? " (authorised response)" : " (not successful)"));
  if (!result.connected) process.exitCode = 1;
} catch (e) {
  console.error(e instanceof Error ? e.message : "Connection check failed.");
  process.exitCode=1;
}
