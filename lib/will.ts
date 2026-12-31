import type { Matter, Person } from "./domain.ts";

export type WillSection = { heading: string; lines: string[] };
export type WillDocument = { title:string; reference:string; sections:WillSection[]; notes:string[] };
const missing = (text:string) => "["+text+" to be confirmed]";
const identity = (p: Person | undefined, role:string) => p?.name.trim() ? p.name.trim()+(p.address.trim()?" of "+p.address.trim():" "+missing("address")) : missing(role);
const join = (items:string[]) => items.length<2 ? items.join("") : items.slice(0,-1).join(", ")+" and "+items[items.length-1];
export function buildWill(m: Matter): WillDocument {
  if(m.module!=="Wills") throw Error("This matter is not a will.");
  const testator = m.people.find(p=>p.role==="Testator");
  const appointments=(role:string)=>m.people.filter(p=>p.role===role).map(p=>identity(p,role.toLowerCase()));
  const beneficiary=(id:string)=>identity(m.people.find(p=>p.id===id && p.role==="Beneficiary"),"beneficiary");
  const executors=appointments("Executor"), trustees=appointments("Trustee"), guardians=appointments("Guardian");
  const instructions=m.willInstructions;
  const specific=m.gifts.filter(g=>g.kind==="specific"||g.kind==="trust"), residue=m.gifts.filter(g=>g.kind==="residue");
  const sections:WillSection[]=[
    {heading:"Declaration",lines:["I, "+identity(testator,"testator")+", declare this to be my last will and testament."]},
    {heading:"Revocation",lines:[instructions.revocation==="revoke previous"?"I revoke all earlier wills and codicils made by me.":missing("Revocation and scope of earlier wills")]},
    {heading:"Executors",lines:[executors.length?"I appoint "+join(executors)+" to be "+(executors.length===1?"the executor":"the executors")+" of this will.":missing("Executor appointment")]},
  ];
  if(trustees.length) sections.push({heading:"Trustees",lines:["I appoint "+join(trustees)+" to act as "+(trustees.length===1?"trustee":"trustees")+" of any trusts created by this will. "+missing("Trust terms and powers")]});
  if(guardians.length) sections.push({heading:"Guardians",lines:["Proposed appointment: "+join(guardians)+". "+missing("Children, scope and conditions of appointment")]});
  if(specific.length) sections.push({heading:"Specific gifts",lines:specific.map(g=>"I give "+(g.instruction.trim()||missing("gift description"))+" to "+beneficiary(g.beneficiary)+(g.kind==="trust"?(g.condition.trim()?" on trust subject to: "+g.condition.trim():" on trust (trust terms to be confirmed)"):g.condition.trim()?" subject to: "+g.condition.trim():"")+"."+(g.substitute.trim()?" If this gift fails, it is replaced by: "+g.substitute.trim()+".":""))});
  sections.push({heading:"Residuary estate",lines:["After payment of my debts, funeral and testamentary expenses and the gifts in this will, I give the residue of my estate in the following shares:",...residue.map(g=>(g.share===null||!Number.isFinite(g.share)||g.share<=0||g.share>100?missing("Share"):g.share+"%")+" to "+beneficiary(g.beneficiary)+(g.condition.trim()?" subject to: "+g.condition.trim():"")+"."+(g.substitute.trim()?" If this gift fails, it is replaced by: "+g.substitute.trim()+".":"")),...(!residue.length?[missing("Residuary beneficiaries and shares")]:[])]});
  const total=residue.reduce((sum,g)=>sum+(g.share??0),0);
  const notes=[
    "Substitute beneficiaries and failed gifts: "+(instructions.fallback.trim()||missing("Instructions")),
    ...(guardians.length?["Guardianship: "+(instructions.guardian.trim()||missing("Instructions"))]:[]),
    ...(instructions.additional.trim()?["Other instructions: "+instructions.additional.trim()]:[]),
    ...(instructions.willSearch.trim()?["Will search and earlier wills: "+instructions.willSearch.trim()]:[]),
    ...(instructions.capacityNotes.trim()?["Capacity and knowledge review: "+instructions.capacityNotes.trim()]:[]),
    ...(residue.some(g=>g.share===null||!Number.isFinite(g.share)||g.share<=0||g.share>100)||Math.abs(total-100)>0.00001?["Residuary shares are incomplete or do not add up to 100%."]:[]),
    "Review capacity, knowledge and approval, undue influence, tax, trust terms, contingencies, witness eligibility and execution before any use. This is a limited template, not a final legal instrument."
  ];
  return {title:"Last Will and Testament",reference:m.id+" · Revision "+m.revision,sections,notes};
}
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export const willNotice="FICTIONAL DRAFT — FOR REVIEW ONLY — DO NOT SIGN";
export const attestation="Signed by the testator as their will in the presence of both witnesses present together, who each attest and sign in the presence of the testator.";
export const signatureLines=["Date: ________________________________________","Testator’s signature: _____________________________","Witness 1 signature: _____________________________","Full name: ____________________________________","Address: ______________________________________","Witness 2 signature: _____________________________","Full name: ____________________________________","Address: ______________________________________"];
export function exportWillHtml(m:Matter):string {
  const d=buildWill(m);
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+esc(d.title)+'</title><style>@page{size:A4;margin:24mm}*{box-sizing:border-box}body{margin:0;background:#eef0f2;color:#171717;font:16px/1.65 Georgia,"Times New Roman",serif}article{background:white;max-width:794px;margin:25px auto;padding:64px 70px;overflow-wrap:anywhere;box-shadow:0 1px 10px #0001}h1{font-size:29px;letter-spacing:.01em;text-align:center;font-weight:normal;margin:24px 0 8px}h2{font-size:17px;margin:24px 0 6px;break-after:avoid}p{margin:8px 0;white-space:pre-wrap}.notice{font:700 12px/1.5 system-ui,sans-serif;text-align:center;color:#77372a;border-bottom:1px solid #d8b8b0;padding-bottom:14px}.ref{text-align:center;font:13px system-ui,sans-serif;color:#494949;margin-bottom:26px}.notes{border-top:1px solid #999;margin-top:32px;padding-top:10px}.notes li{margin-bottom:8px}.execution{break-inside:avoid}.signature{margin:18px 0}@media(max-width:600px){article{padding:30px 22px;margin:0}h1{font-size:24px}}@media print{body{background:#fff}article{margin:0;padding:0;box-shadow:none;max-width:none}}</style></head><body><article><p class="notice">'+esc(willNotice)+'</p><h1>'+esc(d.title)+'</h1><p class="ref">'+esc(d.reference)+'</p>'+d.sections.map((s,i)=>'<section><h2>'+(i+1)+'. '+esc(s.heading)+'</h2>'+s.lines.map(t=>'<p>'+esc(t)+'</p>').join("")+'</section>').join("")+'<section class="execution"><h2>'+(d.sections.length+1)+'. Execution (illustrative only)</h2><p>'+esc(attestation)+'</p>'+signatureLines.map(t=>'<p class="signature">'+esc(t)+'</p>').join("")+'</section><section class="notes"><h2>Drafting notes — not part of the will</h2><ul>'+d.notes.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul></section></article></body></html>';
}
