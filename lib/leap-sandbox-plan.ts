import { type Matter } from "./domain.ts";
import { buildLeapHandoff, leapHandoffStatus } from "./leap-export.ts";
import { sha256, type TransferPlan } from "./leap-sandbox.ts";

export async function prepareTransferPlan(source: Matter, confirmed: boolean): Promise<TransferPlan> {
  if (!confirmed) throw new Error("Confirm fictional draft material before preparing the transfer.");
  const matter = structuredClone(source);
  const reference = "TRAINING-" + matter.id;
  const pack = await buildLeapHandoff(matter,{reference, includeData:false, confirmedFictionalDraft:confirmed});
  const {unzipSync} = await import("fflate");
  const files = await Promise.all(Object.entries(unzipSync(new Uint8Array(pack.archive)))
    .filter(([name]) => name.startsWith("documents/") && name.endsWith(".docx"))
    .map(async ([path, bytes]) => ({name:path.slice("documents/".length), bytes, sha256:await sha256(bytes)})));
  return {sourceId:matter.id, reference, title:matter.title, module:matter.module, revision:matter.revision, review:leapHandoffStatus(matter).status, fictional:true, files};
}
