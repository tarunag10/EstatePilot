import { approved, confirmedEvidence, findings, money, reconcile, sources, sumPence, totals, validAmount, type Matter } from "./domain.ts";
import { evidenceChecklist } from "./workspace.ts";
import { buildLeanRecord } from "./lean.ts";
import { buildEvaSet, evaSummary } from "./eva.ts";

export type ReportBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "table"; headers: string[]; rows: unknown[][] };
export type ReportSection = { heading: string; blocks: ReportBlock[] };
export type ReportDocument = { title: string; reference: string; notice: string; sections: ReportSection[] };

const p = (text: string): ReportBlock => ({ kind: "paragraph", text });
const tbl = (headers: string[], rows: unknown[][]): ReportBlock => ({ kind: "table", headers, rows });
const facts = (rows: unknown[][]) => tbl(["Item", "Recorded value"], rows);
const checkTable = (rows: Matter["checks"]) => tbl(["Review item", "Recorded status", "Evidence ID"], rows.map(c => [c.label, c.done ? "Checked by practitioner" : "Outstanding", c.evidence]));
const section = (heading: string, ...blocks: ReportBlock[]): ReportSection => ({ heading, blocks });

export const reportTitle = (m: Matter) => ({ Probate: "Draft probate readiness pack", LPA: "Draft LPA preflight report", Wills: "Draft will instructions", Accounts: "Draft estate cash accounts", Trusts: "Draft trust administration register" }[m.module]);

function approvalNotice(m: Matter) {
  return "Fictional demonstration. Draft for practitioner review only. Not prescribed forms, legal advice, tax advice, or a submission. " + (approved(m) ? "Demo approval recorded for this revision." : "No current demo approval.");
}

function moduleSections(m: Matter): ReportSection[] {
  const out: ReportSection[] = [];
  if (m.module === "Probate" || m.module === "Trusts") {
    const t = totals(m);
    if (m.module === "Probate") {
      out.push(section("Estate instructions", facts([
        ["Deceased", m.deceased], ["Date of death", m.deathDate],
        ["Grant route (recorded)", m.grantRoute], ["Grant date (recorded)", m.grantDate],
        ["Administration route (recorded)", m.probateRoute], ["Administration stage", m.administrationStage],
        ["IHT route (practitioner recorded)", m.taxRoute], ["HMRC reference", m.hmrcCode],
      ]), p("Grants with will annexed and renunciation need separate practitioner review. No application or entitlement is determined.")));
    }
    out.push(section("Known recorded values", facts([
      ["Known asset subtotal", money(t.assetPence)], ["Known liability subtotal", money(t.debtPence)],
      ["Known net subtotal", money(t.netPence)], ["Missing or invalid values", t.unknown],
    ]), p("Recorded values only. Unknown values are excluded, not zero. These subtotals are not a tax or grant valuation.")));
    out.push(section("Asset and liability schedule", tbl(
      ["Description", "Holder", "Type", "Ownership", "Share %", "Recorded value", "Valuation date", "Evidence ID"],
      m.assets.map(a => [a.label, a.holder, a.liability ? "Liability" : "Asset", a.ownership, a.sharePct === null ? "Not recorded" : a.sharePct + "%", money(a.pence), a.date, a.evidence]),
    )));
    const history = m.assets.flatMap(a => a.history.map(h => [a.label, h.date, money(h.pence), h.note]));
    if (history.length) out.push(section("Valuation history", tbl(["Asset", "Date", "Recorded value", "Note"], history)));
    if (m.module === "Probate" && m.distributions.length)
      out.push(section("Distribution plan", tbl(["Beneficiary", "Entitlement", "Status", "Note"], m.distributions.map(d => [d.beneficiary, d.entitlement, d.status, d.note])), p("Planning notes only; no entitlement or tax determination.")));
    if (m.module === "Trusts") {
      out.push(section("Trust administration", facts([
        ["TRS status (recorded)", m.trsStatus], ["TRS reference", m.trsRef], ["Next review date", m.reviewDate],
      ]), p((m.trustTerms ? "Trust terms (recorded): " + m.trustTerms : "Trust terms not recorded.") + "\n\n" + (m.beneficiaryClasses ? "Beneficiary classes (recorded): " + m.beneficiaryClasses : "Beneficiary classes not recorded."))));
      if (m.trusteeEvents.length)
        out.push(section("Trustee events", tbl(["Trustee", "Event", "Date", "Note"], m.trusteeEvents.map(e => [e.name, e.event, e.date, e.note]))));
    }
  }
  if (m.module === "LPA") {
    out.push(section("Form and registration", facts([
      ["Form", m.lpaType], ["Form version", m.formVersion], ["Attorney appointment method", m.appointmentMethod],
      ["Continuation sheets recorded", m.continuationSheets], ["Same-day signing sequence verified", m.sameDayConfirmed ? "Recorded yes" : "Not recorded"],
      ["Notification", m.notification], ["Notification date", m.notificationDate], ["Notification evidence ID", m.notificationEvidence],
      ["Same-day notification order verified", m.notificationOrderConfirmed ? "Recorded yes" : "Not recorded"],
      ["Registration status (recorded)", m.registration], ["Registration reference", m.registrationRef],
    ]), p("Preflight only; not certification of validity or proof of registration.")));
    out.push(section("Recorded signatures", tbl(["Role", "Name", "Date", "Witness", "Witness address", "Evidence ID"], m.signers.map(s => [s.role, s.name, s.date, s.witness, s.witnessAddress, s.evidence]))));
    if (m.lp3Log.length) out.push(section("LP3 notification log", tbl(["Recipient", "Date", "Method", "Note"], m.lp3Log.map(e => [e.recipient, e.date, e.method, e.note]))));
    out.push(section("Form and page checks", checkTable(m.pages)));
  }
  if (m.module === "Wills") {
    const wi = m.willInstructions;
    out.push(section("Will instructions", facts([
      ["Previous wills", wi.revocation], ["Substitute gifts", wi.fallback], ["Guardianship", wi.guardian],
      ["Other instructions", wi.additional], ["Will search and earlier wills", wi.willSearch],
      ["Capacity and knowledge notes", wi.capacityNotes], ["Recorded execution date", wi.executionDate],
      ["Recorded witness 1", wi.witness1], ["Recorded witness 2", wi.witness2],
    ])));
    out.push(section("Gift instructions", tbl(
      ["Beneficiary (as recorded)", "Type", "Instruction", "Condition", "Substitute", "Residue share"],
      m.gifts.map(g => [m.people.find(x => x.id === g.beneficiary)?.name ?? "Unresolved beneficiary", g.kind, g.instruction, g.condition, g.substitute, g.kind === "residue" ? (g.share === null ? "Unknown" : g.share + "%") : "Not applicable"]),
    ), p("Instructions only; no operative will or capacity determination.")));
  }
  if (m.module === "Accounts") {
    const r = reconcile(m);
    const available = r.balance !== null && validAmount(m.reservePence) ? money(r.balance - m.reservePence) : "Not recorded";
    out.push(section("Cash reconciliation", facts([
      ["Opening cash", money(m.openingPence)], ["Realisations", money(r.realisations)], ["Other receipts", money(r.receipts)],
      ["Income", money(r.income)], ["Expenses", money(r.expenses)], ["Tax", money(r.tax)], ["Distributions", money(r.distributions)],
      ["Computed closing cash", money(r.balance)], ["Statement closing cash", money(m.statementPence)],
      ["Difference (computed less statement)", money(r.difference)], ["Reserve held (recorded)", money(m.reservePence)],
      ["Computed cash above recorded reserve", available], ["Unknown transaction amounts", r.unknownTransactions],
    ]), p("Cash schedule only, not full STEP-format estate accounts. Unknown amounts are not zero. Independent review and any required signatures remain outstanding outside this demo.")));
    out.push(section("Transaction ledger", tbl(
      ["Description", "Category", "Date", "Amount", "Account", "Beneficiary", "Evidence ID"],
      m.ledger.map(l => [l.description, l.kind, l.date, money(l.pence), l.account, l.beneficiary, l.evidence]),
    )));
    if (m.balanceHistory.length)
      out.push(section("Balance history", tbl(["Date", "Recorded balance", "Note"], m.balanceHistory.map(b => [b.date, money(b.balancePence), b.note]))));
    const distributionLedger = m.ledger.filter(l => l.kind === "distribution");
    if (distributionLedger.length) {
      const groups = new Map<string, typeof distributionLedger>();
      for (const entry of distributionLedger) {
        const key = entry.beneficiary.trim() || "Unallocated distribution";
        groups.set(key, [...(groups.get(key) ?? []), entry]);
      }
      out.push(section("Distributions by beneficiary", tbl(
        ["Beneficiary (as recorded)", "Entries", "Recorded total"],
        [...groups.entries()].map(([name, entries]) => [name, entries.length, money(sumPence(...entries.map(e => e.pence)))]),
      )));
    }
  }
  return out;
}

export function buildReport(m: Matter, today = new Date().toISOString().slice(0, 10)): ReportDocument {
  const f = findings(m);
  const lean = buildLeanRecord(m, today);
  const eva = buildEvaSet(m, today);
  const evaTotals = evaSummary(eva);
  return {
    title: reportTitle(m),
    reference: m.id + " · " + m.title + " · Revision " + m.revision,
    notice: approvalNotice(m),
    sections: [
      ...moduleSections(m),
      section("LEAN operating record", p("Draft derived record as at " + today + ". " + lean.note),
        tbl(["Step", "State", "Summary"], lean.entries.map(e => [e.step, e.state, e.summary]))),
      section("Evidence verification artefacts", p("Draft set. Verified " + evaTotals.verified + ", unverified " + evaTotals.unverified + ", missing source " + evaTotals.missingSource + ", stale " + evaTotals.stale + " of " + evaTotals.total + ". A hash records the artefact as built; it does not prove the source is genuine."),
        tbl(["Artefact", "Claim", "Source", "Status", "Hash"], eva.map(a => [a.id, a.claim, a.sourceRef, a.status, a.hash.slice(0, 16) + "…"]))),
      section("Key dates", m.deadlines.length
        ? tbl(["Key date", "Due date", "Status", "Note"], m.deadlines.map(d => [d.title, d.dueDate, d.done ? "Done" : "Open", d.note]))
        : p("No key dates recorded.")),
      section("People and roles", tbl(["ID", "Name", "Role", "Relationship", "Address"], m.people.map(x => [x.id, x.name, x.role, x.relationship, x.address]))),
      section("Practitioner checks", checkTable(m.checks)),
      section("Readiness findings", tbl(["Severity", "Finding", "Detail", "Evidence IDs", "Source"], f.map(x => [x.level, x.title, x.detail, x.refs.join(", "), sources[x.source]?.url || sources[x.source]?.name || x.source]))),
      section("Evidence checklist", tbl(["Expected document", "Required", "Status", "Note"], evidenceChecklist(m).map(e => [e.kind, e.required ? "Required" : "Optional", e.present ? "Recorded" : "Not recorded", e.note]))),
      section("Evidence register", tbl(["ID", "Title", "Type", "Date", "Status", "Fictional excerpt"], m.evidence.map(e => [e.id, e.title, e.kind, e.date, confirmedEvidence(e) ? "Confirmed" : "Unconfirmed", e.excerpt]))),
      section("Review history", tbl(["Reviewer", "Date", "Revision", "Status", "Rationale"], m.reviews.map(r => [r.reviewer, r.at, r.revision, r.revision === m.revision ? "Current" : "Superseded", r.note]))),
      section("Activity history", m.history.length
        ? tbl(["Revision", "Date", "Event", "Summary", "Changes"], m.history.map(h => [h.revision, h.at, h.kind, h.summary, h.changes.map(c => c.field + ": " + c.before + " → " + c.after).join("; ")]))
        : p("No activity recorded.")),
      section("Matter notes", p(m.notes || "None recorded.")),
    ],
  };
}

export function buildCoverSheet(m: Matter): ReportDocument {
  const f = findings(m);
  const blockers = f.filter(x => x.level === "blocker");
  const t = totals(m), r = reconcile(m);
  const confirmed = m.evidence.filter(confirmedEvidence).length;
  const missing = evidenceChecklist(m).filter(e => e.required && !e.present).map(e => e.kind);
  const figures: unknown[][] = m.module === "Probate" || m.module === "Trusts"
    ? [["Recorded assets", money(t.assetPence)], ["Recorded debts", money(t.debtPence)], ["Recorded net", money(t.netPence)], ["Unknown values", t.unknown]]
    : m.module === "Accounts"
      ? [["Book balance", money(r.balance)], ["Statement balance", money(m.statementPence)], ["Difference", money(r.difference)], ["Reserve held", money(m.reservePence)]]
      : [["Workflow summary", m.module === "LPA" ? m.lpaType + " · " + m.signers.length + " signature entries" : m.module === "Wills" ? m.gifts.length + " gift instruction(s)" : "Not applicable"]];
  const latest = m.reviews[m.reviews.length - 1];
  return {
    title: "Matter cover sheet",
    reference: m.id + " · " + m.title + " · Revision " + m.revision,
    notice: "Fictional demonstration. Single-page handover summary for practitioner review only. Not legal, tax or validity advice.",
    sections: [
      section("Matter", facts([
        ["Matter", m.title], ["Reference", m.id], ["Workflow", m.module], ["Subtitle", m.subtitle],
        ["Description", m.description], ["Revision", m.revision], ["Demo approval", approved(m) ? "Recorded for this revision" : "Not recorded"],
      ])),
      section("Readiness", facts([
        ["Outstanding blockers", blockers.length], ["Advisory findings", f.length - blockers.length],
        ["Evidence confirmed", confirmed + " of " + m.evidence.length], ["Expected evidence missing", missing.length ? missing.join(", ") : "None identified"],
        ["Open key dates", m.deadlines.filter(d => !d.done).length],
      ])),
      section("Key figures", facts(figures)),
      section("Outstanding blockers", blockers.length
        ? tbl(["Severity", "Finding", "Detail"], blockers.slice(0, 12).map(x => [x.level, x.title, x.detail]))
        : p("No prototype blockers recorded. Practitioner approval still requires review.")),
      section("Key dates", m.deadlines.length
        ? tbl(["Key date", "Due date", "Status"], m.deadlines.map(d => [d.title, d.dueDate, d.done ? "Done" : "Open"]))
        : p("No key dates recorded.")),
      section("Latest review", latest
        ? facts([["Reviewer", latest.reviewer], ["Date", latest.at], ["Revision", latest.revision], ["Status", latest.revision === m.revision ? "Current" : "Superseded"], ["Rationale", latest.note]])
        : p("No review recorded.")),
    ],
  };
}

const escape = (value: unknown) => String(value ?? "Not recorded").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const renderTable = (headers: string[], rows: unknown[][]) =>
  '<table><thead><tr>' + headers.map(h => '<th scope="col">' + escape(h) + '</th>').join("") + '</tr></thead><tbody>' +
  (rows.length ? rows.map(row => '<tr>' + row.map(v => '<td>' + escape(v === "" ? "Not recorded" : v) + '</td>').join("") + '</tr>').join("") : '<tr><td colspan="' + headers.length + '">No records entered.</td></tr>') +
  '</tbody></table>';
const renderSection = (s: ReportSection) =>
  '<section><h2>' + escape(s.heading) + '</h2>' +
  s.blocks.map(b => b.kind === "paragraph" ? '<p>' + escape(b.text) + '</p>' : renderTable(b.headers, b.rows)).join("") +
  '</section>';

function renderHtml(doc: ReportDocument, cover = false): string {
  const css = cover
    ? 'body{font:14px/1.5 system-ui,sans-serif;color:#17242b;max-width:820px;margin:28px auto;padding:0 18px}h1{font-size:27px;line-height:1.2}h2{font-size:17px;margin-top:22px;border-bottom:1px solid #dfe2e8;padding-bottom:4px}table{border-collapse:collapse;width:100%;font-size:12.5px}td,th{text-align:left;vertical-align:top;border-bottom:1px solid #c9d2d8;padding:6px 8px;overflow-wrap:anywhere}th{background:#eef2f4}.notice{border-left:4px solid #72551c;padding:10px 12px;background:#f7f4eb}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{body{margin:0;padding:0;max-width:none}h2{break-after:avoid}tr{break-inside:avoid}}'
    : 'body{font:15px/1.55 system-ui,sans-serif;color:#17242b;max-width:1050px;margin:32px auto;padding:0 18px}h1{font-size:28px;line-height:1.2}h2{font-size:19px;margin-top:30px}table{border-collapse:collapse;width:100%;table-layout:auto;font-size:13px}td,th{text-align:left;vertical-align:top;border-bottom:1px solid #b8c5cc;padding:8px;overflow-wrap:anywhere}th{background:#eef2f4}.notice{border-left:4px solid #72551c;padding:12px;background:#f7f4eb}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{body{margin:0;padding:0;max-width:none}thead{display:table-header-group}tr{break-inside:avoid}h2{break-after:avoid}}';
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>' + escape(doc.title) + '</title><style>' + css + '</style></head><body><header><p>ESTATEPILOT / PRIVATE CLIENT</p><h1>' + escape(doc.title) + '</h1><p>' + escape(doc.reference) + '</p><p class="notice">' + escape(doc.notice) + '</p></header>' +
    doc.sections.map(renderSection).join("") + '</body></html>';
}

export function exportReport(m: Matter): string {
  return renderHtml(buildReport(m));
}
export function exportCoverSheet(m: Matter): string {
  return renderHtml(buildCoverSheet(m), true);
}
