import type { Finding, Matter } from "./domain.ts";
import { blankWillInstructions, findings, approved, money, reconcile, totals, sources } from "./domain.ts";

export type ReviewFilter = "all" | "blockers" | "advisory";
export function sortedFindings(matter: Matter) {
  return [...findings(matter)].sort((a, b) => Number(b.level === "blocker") - Number(a.level === "blocker"));
}
export function portfolio(matters: Matter[]) {
  return matters.map(matter => {
    const issues = sortedFindings(matter);
    return { matter, issues, blockers: issues.filter(f => f.level === "blocker").length, approved: approved(matter) };
  });
}
export function findingSection(m: Matter, f: Finding): string {
  const id = f.id;
  if (id === "people-dup" || /^(p-|address-)/.test(id) || ["applicant", "donor", "attorneys", "cp", "testator", "executor", "trustee", "donor-attorney-conflict"].includes(id) || id.startsWith("cp-conflict-") || id.startsWith("will-witness-")) return "People";
  if (id === "evidence-dup" || /^e-/.test(id) || ["death-cert", "will-doc", "will-date", "pack"].includes(id)) return "Evidence";
  if (/^check-/.test(id) || ["matter-title", "death", "route", "tax", "hmrc", "intestacy", "notify", "notification-evidence", "notification-order", "notification-same-day", "notification-conflict", "reg"].includes(id)) return "Overview";
  if (m.module === "Probate") return "Inventory";
  if (m.module === "LPA") return "Signing checks";
  if (m.module === "Wills") return "Instructions";
  if (m.module === "Accounts") return "Ledger";
  return "Trust assets";
}
export function validEvidence(m: Matter, id: string) {
  return m.evidence.find(e => e.id === id);
}
export function newPracticeMatter(template: Matter, id: string, title: string): Matter {
  return {
    ...structuredClone(template), id, title: title.trim(), subtitle: "New fictional matter",
    description: "Practice a new intake using synthetic information only.",
    people: [], evidence: [], deceased: "", deathDate: "", assets: [],
    administrationStage: "Intake", probateRoute: "unknown", taxRoute: "unreviewed", hmrcCode: "",
    signers: [], sameDayConfirmed: false, notification: "unreviewed", notificationDate: "",
    notificationEvidence: "", notificationOrderConfirmed: false, registration: "not submitted", registrationRef: "",
    pages: template.pages.map(c => ({...c, done: false, evidence: ""})),
    checks: template.checks.map(c => ({...c, done: false, evidence: ""})),
    gifts: [], willInstructions: blankWillInstructions(), ledger: [], openingPence: null, statementPence: null, notes: "", revision: 0, reviews: [],
  };
}
// Undo is a new revision, not a restoration of the approval or an audit-grade event.
export function undoMatter(current: Matter, previous: Matter): Matter {
  if (current.id !== previous.id) throw new Error("Cannot restore a different matter");
  return {...structuredClone(previous), revision: current.revision + 1, reviews: current.reviews};
}
export function reviewBrief(m: Matter) {
  const t = totals(m), r = reconcile(m);
  const financial = m.module === "Probate" || m.module === "Trusts"
    ? ["Recorded assets: " + money(t.assetPence), "Recorded debts: " + money(t.debtPence), "Net recorded: " + money(t.netPence), "Unknown values: " + t.unknown, "Figures do not determine grant or IHT values."]
    : m.module === "Accounts" ? ["Book balance: " + money(r.balance), "Statement balance: " + money(m.statementPence), "Difference: " + money(r.difference)] : [];
  return [
    "ESTATEPILOT | FICTIONAL DEMONSTRATION — DRAFT REVIEW BRIEF",
    m.id + " · " + m.title, "Revision: " + m.revision, "Status: " + (approved(m) ? "Demo approval recorded" : "Practitioner review required"),
    "", "Recorded figures", ...financial, "", "Readiness findings",
    ...sortedFindings(m).flatMap(f => [
      "[" + f.level.toUpperCase() + "] " + f.title, f.detail,
      "Evidence: " + (f.refs.map(id => { const e = validEvidence(m, id); return e ? id + " — " + e.title : id; }).join("; ") || "No linked record"),
      "Guidance: " + (sources[f.source]?.url || "Internal prototype check"), ""
    ]),
    "Evidence register", ...m.evidence.flatMap(e => [e.id + " | " + e.title + " | " + e.date + " | " + (e.confirmed ? "Confirmed" : "Unconfirmed"), e.excerpt, ""]),
    "Review history", ...m.reviews.map(rv => rv.at + " | " + rv.reviewer + " | revision " + rv.revision + " | " + (rv.revision === m.revision ? "current" : "superseded") + " | " + rv.note),
    "", "Research prototype only. No legal, tax, capacity or validity determination."
  ].join("\n");
}
