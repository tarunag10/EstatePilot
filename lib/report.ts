import { approved, confirmedEvidence, findings, money, reconcile, sources, totals, type Matter } from "./domain.ts";

const escape = (value: unknown) => String(value ?? "Not recorded").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const table = (headers: string[], rows: unknown[][]) => '<table><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join("")+'</tr></thead><tbody>'+ (rows.length ? rows.map(r=>'<tr>'+r.map(v=>'<td>'+escape(v === "" ? "Not recorded" : v)+'</td>').join("")+'</tr>').join("") : '<tr><td colspan="'+headers.length+'">No records entered.</td></tr>')+'</tbody></table>';
const section = (heading: string, contents: string) => '<section><h2>'+escape(heading)+'</h2>'+contents+'</section>';
const facts = (rows: unknown[][]) => table(["Item","Recorded value"],rows);
const checkTable = (rows: Matter["checks"]) => table(["Review item","Recorded status","Evidence ID"],rows.map(c=>[c.label,c.done?"Checked by practitioner":"Outstanding",c.evidence]));
export const reportTitle = (m: Matter) => ({Probate:"Draft probate readiness pack",LPA:"Draft LPA preflight report",Wills:"Draft will instructions",Accounts:"Draft estate cash accounts",Trusts:"Draft trust administration register"}[m.module]);

export function exportReport(m: Matter): string {
  const f = findings(m);
  let moduleBody = "";
  if (m.module === "Probate" || m.module === "Trusts") {
    const t = totals(m);
    if (m.module === "Probate") moduleBody += section("Estate instructions",facts([["Deceased",m.deceased],["Date of death",m.deathDate],["Grant route (recorded)",m.probateRoute],["Administration stage",m.administrationStage],["IHT route (practitioner recorded)",m.taxRoute],["HMRC reference",m.hmrcCode]]));
    moduleBody += section("Known recorded values",facts([["Known asset subtotal",money(t.assetPence)],["Known liability subtotal",money(t.debtPence)],["Known net subtotal",money(t.netPence)],["Missing or invalid values",t.unknown]])+'<p>Recorded values only. Unknown values are excluded, not zero. These subtotals are not a tax or grant valuation.</p>');
    moduleBody += section("Asset and liability schedule",table(["Description","Holder","Type","Ownership","Recorded value","Valuation date","Evidence ID"],m.assets.map(a=>[a.label,a.holder,a.liability?"Liability":"Asset",a.ownership,money(a.pence),a.date,a.evidence])));
  }
  if (m.module === "LPA") {
    moduleBody += section("Form and registration",facts([["Form",m.lpaType],["Same-day signing sequence verified",m.sameDayConfirmed?"Recorded yes":"Not recorded"],["Notification",m.notification],["Notification date",m.notificationDate],["Notification evidence ID",m.notificationEvidence],["Same-day notification order verified",m.notificationOrderConfirmed?"Recorded yes":"Not recorded"],["Registration status (recorded)",m.registration],["Registration reference",m.registrationRef]])+'<p>Preflight only; not certification of validity or proof of registration.</p>');
    moduleBody += section("Recorded signatures",table(["Role","Name","Date","Witness","Witness address","Evidence ID"],m.signers.map(s=>[s.role,s.name,s.date,s.witness,s.witnessAddress,s.evidence])));
    moduleBody += section("Form and page checks",checkTable(m.pages));
  }
  if (m.module === "Wills") moduleBody += section("Will instructions",facts([["Previous wills",m.willInstructions.revocation],["Substitute gifts",m.willInstructions.fallback],["Guardianship",m.willInstructions.guardian],["Other instructions",m.willInstructions.additional]]))+section("Gift instructions",table(["Beneficiary (as recorded)","Type","Instruction","Residue share"],m.gifts.map(g=>[m.people.find(p=>p.id===g.beneficiary)?.name ?? "Unresolved beneficiary",g.kind,g.instruction,g.kind==="residue"?(g.share===null?"Unknown":g.share+"%"):"Not applicable"]))+'<p>Instructions only; no operative will or capacity determination.</p>');
  if (m.module === "Accounts") {
    const r=reconcile(m);
    moduleBody += section("Cash reconciliation",facts([["Opening cash",money(m.openingPence)],["Realisations",money(r.realisations)],["Other receipts",money(r.receipts)],["Expenses",money(r.expenses)],["Distributions",money(r.distributions)],["Computed closing cash",money(r.balance)],["Statement closing cash",money(m.statementPence)],["Difference (computed less statement)",money(r.difference)],["Unknown transaction amounts",r.unknownTransactions]])+'<p>Cash schedule only, not full STEP-format estate accounts. Unknown amounts are not zero. Independent review and any required signatures remain outstanding outside this demo.</p>');
    moduleBody += section("Transaction ledger",table(["Description","Category","Date","Amount","Evidence ID"],m.ledger.map(l=>[l.description,l.kind,l.date,money(l.pence),l.evidence])));
  }
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+escape(reportTitle(m))+'</title><style>body{font:15px/1.55 system-ui,sans-serif;color:#17242b;max-width:1050px;margin:32px auto;padding:0 18px}h1{font-size:28px;line-height:1.2}h2{font-size:19px;margin-top:30px}table{border-collapse:collapse;width:100%;table-layout:auto;font-size:13px}td,th{text-align:left;vertical-align:top;border-bottom:1px solid #b8c5cc;padding:8px;overflow-wrap:anywhere}th{background:#eef2f4}.notice{border-left:4px solid #72551c;padding:12px;background:#f7f4eb}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{body{margin:0;padding:0;max-width:none}thead{display:table-header-group}tr{break-inside:avoid}h2{break-after:avoid}}</style></head><body><header><p>ESTATEPILOT / PRIVATE CLIENT</p><h1>'+escape(reportTitle(m))+'</h1><p>'+escape(m.id)+' · '+escape(m.title)+' · Revision '+escape(m.revision)+'</p><p class="notice">Fictional demonstration. Draft for practitioner review only. Not prescribed forms, legal advice, tax advice, or a submission. '+(approved(m)?"Demo approval recorded for this revision.":"No current demo approval.")+'</p></header>'+
    moduleBody+section("People and roles",table(["ID","Name","Role","Relationship","Address"],m.people.map(p=>[p.id,p.name,p.role,p.relationship,p.address])))+
    section("Practitioner checks",checkTable(m.checks))+
    section("Readiness findings",table(["Severity","Finding","Detail","Evidence IDs","Source"],f.map(x=>[x.level,x.title,x.detail,x.refs.join(", "),sources[x.source]?.url || sources[x.source]?.name || x.source])))+
    section("Evidence register",table(["ID","Title","Type","Date","Status","Fictional excerpt"],m.evidence.map(e=>[e.id,e.title,e.kind,e.date,confirmedEvidence(e)?"Confirmed":"Unconfirmed",e.excerpt])))+
    section("Review history",table(["Reviewer","Date","Revision","Status","Rationale"],m.reviews.map(r=>[r.reviewer,r.at,r.revision,r.revision===m.revision?"Current":"Superseded",r.note])))+
    section("Matter notes","<p>"+escape(m.notes || "None recorded")+"</p>")+'</body></html>';
}
