import type { Finding, Matter } from "./domain.ts";
import {
  appendHistory, approved, blankWillInstructions, confirmedEvidence, describeChanges, findings, historyEntry,
  money, reconcile, sources, totals, validAmount, validDate,
} from "./domain.ts";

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
  if (id === "people-dup" || /^(p-|address-)/.test(id) || ["applicant", "donor", "attorneys", "cp", "testator", "executor", "trustee", "donor-attorney-conflict", "applicant-mismatch"].includes(id) || id.startsWith("cp-conflict-") || id.startsWith("will-witness-") || id.startsWith("applicant-mismatch-")) return "People";
  if (id === "evidence-dup" || /^e-/.test(id) || ["death-cert", "will-doc", "will-date", "pack"].includes(id)) return "Evidence";
  if (/^check-/.test(id) || ["matter-title", "death", "route", "grant-route", "grant-variant", "grant-date", "tax", "hmrc", "intestacy", "notify", "notification-evidence", "notification-order", "notification-same-day", "notification-conflict", "reg", "form-version", "appointment-method", "continuation-sheets", "trs-status", "trs-ref", "trs-update", "deadline"].includes(id) || id.startsWith("deadline-") || id.startsWith("lp3-log-")) return "Overview";
  if (m.module === "Probate") return "Inventory";
  if (m.module === "LPA") return "Signing checks";
  if (m.module === "Wills") return "Instructions";
  if (m.module === "Accounts") return "Ledger";
  return "Trust assets";
}
export function validEvidence(m: Matter, id: string) {
  return m.evidence.find(e => e.id === id);
}
export type EvidenceExpectation = { kind: string; required: boolean; present: boolean; note: string };
export function evidenceChecklist(m: Matter): EvidenceExpectation[] {
  const kinds = new Set(m.evidence.map(e => e.kind));
  const item = (kind: string, required: boolean, note: string): EvidenceExpectation =>
    ({ kind, required, present: kinds.has(kind), note });
  switch (m.module) {
    case "Probate": {
      const assetValuesComplete = m.assets.length > 0 && m.assets.every(a =>
        validAmount(a.pence) &&
        m.evidence.some(e => e.id === a.evidence && confirmedEvidence(e) && ["Valuation", "Statement"].includes(e.kind)),
      );
      return [
        item("Death certificate", true, "Proof of death for the file."),
        ...(m.probateRoute !== "intestate" ? [item("Will", m.probateRoute === "testate", "Original will and any codicils.")] : []),
        { kind: "Valuation", required: true, present: assetValuesComplete, note: "Date-of-death valuation evidence for every recorded asset and liability." },
        item("Review note", false, "Practitioner review notes."),
      ];
    }
    case "LPA":
      return [
        item("LPA pack", true, "Original signed form and continuation sheets."),
        item("Review note", false, "Practitioner file note."),
      ];
    case "Wills":
      return [item("Review note", true, "Instructions and capacity review notes.")];
    case "Accounts":
      return [
        item("Statement", true, "Bank statements and receipt records."),
        item("Review note", false, "Reconciliation review note."),
      ];
    default:
      return [
        item("Trust deed", true, "Trust deed and variations."),
        item("Review note", false, "Trustee file note."),
      ];
  }
}
export function hasMissingEvidence(m: Matter) {
  return evidenceChecklist(m).some(e => e.required && !e.present);
}
export type DueState = "invalid" | "done" | "overdue" | "today" | "upcoming";
export function dueState(dueDate: string, today: string, done = false): { state: DueState; days: number } {
  if (!validDate(dueDate) || !validDate(today)) return { state: "invalid", days: 0 };
  if (done) return { state: "done", days: 0 };
  const diff = Math.round((Date.parse(dueDate + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86_400_000);
  if (diff < 0) return { state: "overdue", days: -diff };
  if (diff === 0) return { state: "today", days: 0 };
  return { state: "upcoming", days: diff };
}
export function nextMatterId(matters: Matter[]) {
  let n = 9;
  for (const matter of matters) {
    const match = /^EP-(\d+)$/.exec(matter.id);
    if (match) n = Math.max(n, Number(match[1]) + 1);
  }
  return "EP-" + String(n).padStart(3, "0");
}
export function newPracticeMatter(template: Matter, id: string, title: string): Matter {
  return {
    ...structuredClone(template), id, title: title.trim(), subtitle: "New fictional matter",
    description: "Practice a new intake using synthetic information only.",
    people: [], evidence: [], deceased: "", deathDate: "", assets: [],
    administrationStage: "Intake", probateRoute: "unknown", grantRoute: "not confirmed", grantDate: "",
    taxRoute: "unreviewed", hmrcCode: "", distributions: [],
    formVersion: "", appointmentMethod: "not recorded", continuationSheets: 0,
    signers: [], sameDayConfirmed: false, notification: "unreviewed", notificationDate: "",
    notificationEvidence: "", notificationOrderConfirmed: false, lp3Log: [],
    registration: "not submitted", registrationRef: "",
    pages: template.pages.map(c => ({...c, done: false, evidence: ""})),
    checks: template.checks.map(c => ({...c, done: false, evidence: ""})),
    gifts: [], willInstructions: blankWillInstructions(), ledger: [], openingPence: null, statementPence: null,
    reservePence: null, balanceHistory: [],
    trusteeEvents: [], trustTerms: "", beneficiaryClasses: "", trsStatus: "unreviewed", trsRef: "", reviewDate: "",
    deadlines: [], history: [historyEntry("created", 0, "", "New fictional matter created", [], 0)],
    notes: "", revision: 0, reviews: [],
  };
}
export function cloneMatter(m: Matter, id: string, title: string): Matter {
  return {
    ...structuredClone(m),
    id,
    title: title.trim(),
    subtitle: "Fictional duplicate of " + m.id,
    description: "Fictional duplicate for practice or comparison.",
    revision: 0,
    reviews: [],
    history: [historyEntry("created", 0, "", "Duplicate created from " + m.id, [], 0)],
  };
}
// Undo is a new revision, not a restoration of the approval or an audit-grade event.
export function undoMatter(current: Matter, previous: Matter, at = ""): Matter {
  if (current.id !== previous.id) throw new Error("Cannot restore a different matter");
  const next = {...structuredClone(previous), revision: current.revision + 1, reviews: current.reviews};
  const changes = describeChanges(current, next);
  next.history = appendHistory(current.history, historyEntry("restore", next.revision, at, "Restored previous edit", changes, current.history.length));
  return next;
}
export type SearchResult = { matterId: string; matterTitle: string; section: string; label: string; detail: string; recordId?: string };
export function searchWorkspace(matters: Matter[], raw: string, limit = 40): SearchResult[] {
  const q = raw.trim().toLowerCase();
  if (q.length < 2) return [];
  const results: SearchResult[] = [];
  const matches = (...values: (string | undefined)[]) => values.some(v => !!v && v.toLowerCase().includes(q));
  for (const m of matters) {
    const push = (section: string, label: string, detail: string, recordId?: string) => {
      results.push({ matterId: m.id, matterTitle: m.title, section, label, detail, recordId });
    };
    if (matches(m.title, m.id, m.subtitle, m.description)) push("Overview", m.title || m.id, m.id + " · " + m.description);
    for (const p of m.people) if (matches(p.name, p.role, p.relationship, p.address)) push("People", p.name || "Person", p.role + (p.relationship ? " · " + p.relationship : ""), p.id);
    for (const e of m.evidence) if (matches(e.title, e.kind, e.excerpt)) push("Evidence", e.title || "Evidence", e.kind + " · " + (e.confirmed ? "Confirmed" : "Unconfirmed"), e.id);
    for (const a of m.assets) if (matches(a.label, a.holder)) push(m.module === "Trusts" ? "Trust assets" : "Inventory", a.label || "Asset", a.holder + " · " + money(a.pence), a.id);
    for (const s of m.signers) if (matches(s.name, s.role, s.witness)) push("Signing checks", s.name || "Signature", s.role + " · " + s.date, s.id);
    for (const g of m.gifts) {
      const person = m.people.find(p => p.id === g.beneficiary)?.name;
      if (matches(g.instruction, person, g.condition, g.substitute)) push("Instructions", g.instruction || person || "Gift", g.kind + (person ? " · " + person : ""), g.id);
    }
    for (const l of m.ledger) if (matches(l.description, l.account, l.beneficiary)) push("Ledger", l.description || "Transaction", l.kind + " · " + money(l.pence), l.id);
    if (matches(m.notes)) push("Overview", "Matter notes", m.notes.slice(0, 90));
    for (const f of findings(m)) if (matches(f.title, f.detail)) push("Review & approval", f.title, f.detail);
    if (results.length >= limit) break;
  }
  return results.slice(0, limit);
}
export function reviewBrief(m: Matter) {
  const t = totals(m), r = reconcile(m);
  const financial = m.module === "Probate" || m.module === "Trusts"
    ? ["Recorded assets: " + money(t.assetPence), "Recorded debts: " + money(t.debtPence), "Net recorded: " + money(t.netPence), "Unknown values: " + t.unknown, "Figures do not determine grant or IHT values."]
    : m.module === "Accounts" ? ["Book balance: " + money(r.balance), "Statement balance: " + money(m.statementPence), "Difference: " + money(r.difference)] : [];
  return [
    "ESTATEPILOT | FICTIONAL DEMONSTRATION — DRAFT REVIEW BRIEF",
    m.id + " · " + m.title, "Revision: " + m.revision, "Status: " + (approved(m) ? "Demo approval recorded" : "Practitioner review required"),
    "", "Recorded figures", ...financial,
    "", "Key dates", ...(m.deadlines.length ? m.deadlines.map(d => (d.done ? "[Done] " : "[Open] ") + d.dueDate + " — " + d.title + (d.note ? " (" + d.note + ")" : "")) : ["None recorded"]),
    "", "Readiness findings",
    ...sortedFindings(m).flatMap(f => [
      "[" + f.level.toUpperCase() + "] " + f.title, f.detail,
      "Evidence: " + (f.refs.map(id => { const e = validEvidence(m, id); return e ? id + " — " + e.title : id; }).join("; ") || "No linked record"),
      "Guidance: " + (sources[f.source]?.url || "Internal prototype check"), ""
    ]),
    "Evidence register", ...m.evidence.flatMap(e => [e.id + " | " + e.title + " | " + e.date + " | " + (e.confirmed ? "Confirmed" : "Unconfirmed"), e.excerpt, ""]),
    "Review history", ...m.reviews.map(rv => rv.at + " | " + rv.reviewer + " | revision " + rv.revision + " | " + (rv.revision === m.revision ? "current" : "superseded") + " | " + rv.note),
    "", "Activity history",
    ...m.history.map(h => "r" + h.revision + " | " + (h.at || "time not recorded") + " | " + h.kind + " | " + h.summary + (h.changes.length ? " | " + h.changes.map(c => c.field + ": " + c.before + " -> " + c.after).join("; ") : "")),
    "", "Research prototype only. No legal, tax, capacity or validity determination."
  ].join("\n");
}
