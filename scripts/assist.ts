import { fixtures } from "../lib/fixtures.ts";
import { offlineAssist, providerAssist } from "../lib/assistant.ts";
const id = process.argv[2] ?? "EP-003";
const m = fixtures.find((x) => x.id === id);
if (!m) throw Error("Unknown fictional fixture");
const live = process.argv.includes("--provider");
const suggestions = live
  ? await providerAssist(m, {
      baseUrl: process.env.ESTATEPILOT_AI_BASE_URL ?? "",
      apiKey: process.env.ESTATEPILOT_AI_KEY ?? "",
      model: process.env.ESTATEPILOT_AI_MODEL ?? "",
    })
  : offlineAssist(m);
console.log(
  JSON.stringify(
    {
      fictional: true,
      reviewRequired: true,
      provider: live ? "configured" : "offline",
      suggestions,
    },
    null,
    2,
  ),
);
