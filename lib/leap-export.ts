/** Independent, offline document hand-off. This is not a LEAP API or a native data-import schema. */
import { approved, assetsCsv, evidenceCsv, exportMatter, findings, historyCsv, ledgerCsv, reviewsCsv, type Matter } from "./domain.ts";

export const LEAP_IMPORT_GUIDE = "https://community.leap.co.uk/s/article/Importing-an-external-document-into-a-matter";

export type LeapExportOptions = {
  reference: string;
  includeData: boolean;
  confirmedFictionalDraft: boolean;
};

const modules: Record<Matter["module"], string> = {
  Probate: "Probate readiness", LPA: "LPA preflight", Wills: "Will instructions",
  Accounts: "Estate accounts", Trusts: "Trust administration",
};

export function leapHandoffStatus(m: Matter) {
  const issues = findings(m);
  const blockers = issues.filter(f => f.level === "blocker").length;
  const status = approved(m) ? "Demo approval recorded" : blockers ? "Action required" : "Awaiting practitioner review";
  return { status, blockers, advisory: issues.length - blockers };
}

export function leapDocumentNames(m: Matter) {
  return ["Handoff note.txt", "Matter cover sheet.docx", modules[m.module] + " - draft report.docx",
    ...(m.module === "Wills" ? ["Illustrative draft will.docx"] : [])];
}

export function validateLeapExport(options: LeapExportOptions) {
  if (!options.confirmedFictionalDraft) throw new Error("Confirm that this is fictional draft material before exporting.");
  if (options.reference.length > 80 || /[\x00-\x1f\x7f]/.test(options.reference))
    throw new Error("Enter a fictional matter reference of up to 80 characters, with no line breaks.");
}

export async function buildLeapHandoff(m: Matter, options: LeapExportOptions) {
  validateLeapExport(options);
  // A snapshot avoids mixing revisions while asynchronous Word documents are being built.
  const matter = structuredClone(m);
  const reference = options.reference.trim();
  const state = leapHandoffStatus(matter);
  const dataIncluded = options.includeData;
  const names = leapDocumentNames(matter);
  const [{ strToU8, zipSync }, { exportCoverSheetDocx, exportReportDocx }] = await Promise.all([import("fflate"), import("./report-docx.ts")]);
  const identity = [
    "FICTIONAL DEMONSTRATION — DRAFT FOR REVIEW",
    "EstatePilot reference: " + matter.id,
    "Matter: " + matter.title,
    "Workflow: " + modules[matter.module],
    "Revision: " + matter.revision,
    "Target LEAP reference (user supplied): " + (reference || "Not assigned — verify the target matter before importing"),
    "Recorded review status: " + state.status,
    "Outstanding blockers: " + state.blockers,
    "Other findings: " + state.advisory,
    "",
    "No transfer or upload has taken place. Do not import fictional material into a live client matter.",
    "Review all documents and their evidence before using them. Drafts are not signed instruments, prescribed forms or determinations of legal validity.",
    "Evidence entries are register records and fictional excerpts; no original evidence files are attached.",
  ].join("\r\n");
  const files: Record<string, Uint8Array> = {
    ["documents/" + names[0]]: strToU8(identity),
    ["documents/" + names[1]]: new Uint8Array(await exportCoverSheetDocx(matter)),
    ["documents/" + names[2]]: new Uint8Array(await exportReportDocx(matter)),
  };
  if (matter.module === "Wills") {
    const { exportWillDocx } = await import("./will-docx.ts");
    files["documents/" + names[3]] = new Uint8Array(await exportWillDocx(matter));
  }
  if (dataIncluded) {
    files["data/estatepilot-matter.json"] = strToU8(exportMatter(matter));
    files["data/evidence-register.csv"] = strToU8(evidenceCsv(matter));
    files["data/review-history.csv"] = strToU8(reviewsCsv(matter));
    files["data/activity-history.csv"] = strToU8(historyCsv(matter));
    if (matter.module === "Probate" || matter.module === "Trusts") files["data/asset-register.csv"] = strToU8(assetsCsv(matter));
    if (matter.module === "Accounts") files["data/transaction-ledger.csv"] = strToU8(ledgerCsv(matter));
  }
  files["START HERE.txt"] = strToU8([
    identity, "", "MANUAL IMPORT INTO LEAP DESKTOP",
    "1. Extract this ZIP and check the target reference and draft status.",
    "2. Open the intended fictional training or sandbox matter in LEAP Desktop.",
    "3. Open Details & Correspondence, then right-click in the correspondence list and choose Import > Import Document.",
    "4. Select the files inside the documents folder, review the date options, and confirm the import in LEAP.",
    "5. Verify the files appear in the correct matter and check for duplicates before reimporting a later revision.",
    "", "LEAP help: " + LEAP_IMPORT_GUIDE,
    "The data folder, if selected, is an EstatePilot review/portability export only; it is not a LEAP import schema. No contacts, ledger entries, matters or form submissions are created automatically.",
    "The manifest lists SHA-256 checksums for the included files. These verify file bytes, not legal correctness or identity.",
    "Independent prototype; no affiliation, certification or live connection to LEAP.",
  ].join("\r\n"));
  const entries = await Promise.all(Object.entries(files).map(async ([path, bytes]) => ({
    path, bytes: bytes.byteLength,
    sha256: Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", Uint8Array.from(bytes))), x => x.toString(16).padStart(2, "0")).join(""),
  })));
  files["manifest.json"] = strToU8(JSON.stringify({
    schema: "estatepilot.leap-handoff.v1",
    fictional: true,
    transfer: "manual-document-import",
    uploadedToLeap: false,
    sourceMatter: { id: matter.id, title: matter.title, module: matter.module, revision: matter.revision },
    targetReference: reference || null,
    review: state,
    optionalDataIncluded: dataIncluded,
    files: entries,
  }, null, 2));
  // ZIP paths are fixed by code. Never construct paths from the target reference or title.
  const safeId = matter.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80) || "matter";
  const bytes = zipSync(files, { level: 0 });
  return { filename: safeId + "-r" + matter.revision + "-LEAP-handoff.zip", archive: Uint8Array.from(bytes).buffer };
}
