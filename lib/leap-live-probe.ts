/** Server/CLI only. No real tenants, write endpoints, token acquisition or refresh. */
export const LEAP_UK_MATTERS_URL = "https://uk-api.leap.services/api/v3/matters";
type ProbeEnvironment = Record<string, string | undefined>;
export async function probeLeapSandbox(env: ProbeEnvironment, args: string[], transport: typeof fetch = fetch) {
  if (env.LEAP_DEDICATED_SANDBOX_CONFIRMED !== "yes" || !args.includes("--confirm-dedicated-sandbox")) {
    throw new Error("Blocked: confirm an authorised, separate LEAP test account (not merely a sandbox API key).");
  }
  const key = env.LEAP_SANDBOX_API_KEY;
  const token = env.LEAP_SANDBOX_ACCESS_TOKEN;
  if (!key?.trim() || !token?.trim() || /[\r\n]/.test(key+token)) throw new Error("Set the dedicated test account API key and access token in your local environment.");
  try {
    const response = await transport(LEAP_UK_MATTERS_URL, {
      method:"GET", headers:{"x-api-key":key, authorization:"Bearer "+token, accept:"application/json"},
      redirect:"error", cache:"no-store", signal:AbortSignal.timeout(15000),
    });
    // Do not parse, print, log, save or follow any returned matter records or links.
    await response.body?.cancel().catch(()=>{});
    return {status:response.status, connected:response.ok};
  } catch {
    throw new Error("LEAP connection check failed; verify connectivity, credentials and dedicated account access.");
  }
}
