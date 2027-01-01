"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, AlertCircle, CheckCircle2, CircleDot, FileText, Plus, Search, X, Wallet, Landmark, ShieldCheck, FileSignature, Network, ChevronRight, Download, Upload } from "lucide-react";
import type { Matter, Module, Evidence } from "../lib/domain";
import { money, totals, reconcile, validDate } from "../lib/domain";
import { portfolio, sortedFindings } from "../lib/workspace";
export const labels: Record<Module, string> = { Probate:"Probate", LPA:"Lasting powers of attorney", Wills:"Wills", Accounts:"Estate accounts", Trusts:"Trusts" };
const icons = { Probate:Landmark, LPA:ShieldCheck, Wills:FileSignature, Accounts:Wallet, Trusts:Network };
export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    return () => { if (d?.open) d.close(); };
  }, []);
  return <dialog className="ep-dialog" aria-label={title} ref={ref} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget) close();}}>
    <div className="dialog-inner">
      <div className="dialog-head"><h2>{title}</h2><button className="icon" aria-label="Close dialog" onClick={close}><X size={20}/></button></div>
      {children}
    </div>
  </dialog>;
}
export function EvidenceInspector({ evidence, close, edit }: { evidence: Evidence; close:()=>void; edit:()=>void }) {
  return <Modal title="Evidence inspector" close={close}>
    <div className="document-sheet"><div className="doc-icon"><FileText size={27}/></div><p className="micro-label">{evidence.kind}</p><h3>{evidence.title || "Untitled record"}</h3><p className="muted">{evidence.date || "Date not recorded"} · {evidence.id}</p><span className={"status "+(evidence.confirmed?"ready":"pending")}>{evidence.confirmed?<CheckCircle2 size={14}/>:<CircleDot size={14}/>} {evidence.confirmed?"Confirmed extract":"Awaiting confirmation"}</span><div className="doc-extract"><p className="micro-label">Fictional source excerpt</p><p>{evidence.excerpt || "No extract recorded."}</p></div></div>
    <div className="dialog-actions"><button className="btn" onClick={close}>Close</button><button className="btn primary" onClick={edit}>Open evidence record <ArrowRight size={15}/></button></div>
  </Modal>;
}
export function Portfolio({ matters, open, create, exportBackup, importBackup }: { matters:Matter[]; open:(id:string,review?:boolean)=>void; create:()=>void; exportBackup:()=>void; importBackup:(text:string)=>string }) {
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("all");
  const [backupMessage,setBackupMessage]=useState("");
  const fileRef=useRef<HTMLInputElement>(null);
  async function handleFile(file:File|undefined){
    if(!file) return;
    setBackupMessage("");
    if(file.size>2_000_000){setBackupMessage("Backup file is too large. Use a JSON backup under 2 MB.");return;}
    try{setBackupMessage(importBackup(await file.text()));}
    catch(e){setBackupMessage(e instanceof Error?e.message:"The backup could not be imported.");}
  }
  const rows=portfolio(matters);
  const counts={blocked: rows.filter(x=>x.blockers>0).length, ready:rows.filter(x=>!x.blockers&&!x.approved).length, approved:rows.filter(x=>x.approved).length};
  const shown=rows.filter(x=>(filter==="all"||(filter==="blocked"&&x.blockers>0)||(filter==="ready"&&!x.blockers&&!x.approved)||(filter==="approved"&&x.approved))&&[x.matter.title,x.matter.id,labels[x.matter.module]].join(" ").toLowerCase().includes(query.toLowerCase()));
  return <div className="portfolio">
    <div className="portfolio-top"><div><h1>Practice overview</h1><p className="muted">Manage matters and outstanding work.</p></div><div className="portfolio-actions"><button className="btn" onClick={exportBackup}><Download size={16}/> Export backup</button><button className="btn" onClick={()=>fileRef.current?.click()}><Upload size={16}/> Import backup</button><input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={e=>{const file=e.target.files?.[0];e.target.value="";handleFile(file);}}/><button className="btn primary" onClick={create}><Plus size={17}/> New fictional matter</button></div></div>
    {backupMessage&&<p role="status" className="notice">{backupMessage}</p>}
    <div className="portfolio-stats" aria-label="Filter practice matters">{[["all","All matters",rows.length],["blocked","Matters with blockers",counts.blocked],["ready","Awaiting review",counts.ready],["approved","Demo approved",counts.approved]].map(([id,label,n])=><button key={id} className={"portfolio-stat "+(filter===id?"selected":"")} aria-pressed={filter===id} onClick={()=>setFilter(String(id))}><span>{label}</span><strong>{n}</strong></button>)}</div>
    <div className="portfolio-hero"><AlertCircle size={21}/><div><h2>{rows.reduce((n,x)=>n+x.blockers,0)} outstanding blockers</h2><p>Items awaiting review across all matters.</p></div><button className="btn secondary" onClick={()=>setFilter("blocked")}>View matters requiring action <ArrowRight size={16}/></button></div>
    <section className="panel register-panel"><div className="panel-head"><div><h2>Matter register</h2><p>{shown.length} of {rows.length} matters</p></div><label className="search portfolio-search"><Search size={17}/><input aria-label="Search portfolio" placeholder="Search portfolio" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
    <div className="portfolio-table-wrap" tabIndex={0} role="region" aria-label="Matter register table"><table className="portfolio-table"><thead><tr><th scope="col">Matter</th><th scope="col">Status</th><th scope="col" className="desktop-finding">First outstanding finding</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{shown.map(({matter,blockers,issues,approved})=>{const Icon=icons[matter.module]; return <tr key={matter.id} className="portfolio-row"><th scope="row"><div className="portfolio-matter"><span className="row-icon"><Icon size={19} strokeWidth={1.7}/></span><div className="portfolio-name"><strong>{matter.title}</strong><p>{matter.id} · {labels[matter.module]}</p><p className="mobile-finding">{issues[0]?.title || "No outstanding checks"}</p></div></div></th><td><span className={"status "+(approved?"ready":blockers?"blocked":"pending")}><span className="status-dot" aria-hidden="true"/>{approved?"Demo approved":blockers?blockers+" blockers":"Awaiting review"}</span></td><td className="portfolio-finding">{issues[0]?.title || "No outstanding checks"}</td><td><button className="btn row-action" aria-label="Open matter" onClick={()=>open(matter.id,blockers>0)}><span>Open matter</span> <ChevronRight size={15}/></button></td></tr>})}{!shown.length&&<tr><td colSpan={4}><p className="empty">No matters match your filters.</p></td></tr>}</tbody></table></div></section>
  </div>;
}
export function MatterVisual({matter:m,open}: {matter:Matter;open:()=>void}){
  if(m.module==="Probate"||m.module==="Trusts"){
    const t=totals(m), max=Math.max(t.assetPence??0,t.debtPence??0,1);
    return <div className="insight"><div className="insight-title"><span className="row-icon"><Wallet size={19}/></span><div><h3>Recorded financial position</h3><p>Known values before tax or ownership adjustments</p></div><button className="text-link" onClick={open}>View register <ArrowRight size={15}/></button></div><div className="bar-chart">{[["Assets",t.assetPence,"asset"],["Liabilities",t.debtPence,"debt"]].map(([label,value,kind])=><div className="bar-item" key={label}><div><span>{label}</span><b>{money(value===null?null:Number(value))}</b></div><div className="bar-track"><div className={"bar-fill "+kind} style={{width:(Number(value)/max*100)+"%"}}/></div></div>)}</div><p className="hint">{t.netPence===null?"Recorded totals unavailable: supported range exceeded.":t.unknown ? t.unknown+" unknown amount(s) excluded." : "All recorded inventory amounts populated."}</p></div>;
  }
  if(m.module==="LPA"){
    const conflicts=sortedFindings(m).filter(f=>/^order-|^same-/.test(f.id));
    return <div className="insight"><div className="insight-title"><span className="row-icon"><ShieldCheck size={20}/></span><div><h3>Signing timeline</h3><p>Dates recorded on the form.</p></div><button className="text-link" onClick={open}>Review signatures <ArrowRight size={15}/></button></div><div className="signing-timeline">{[["Donor prerequisites",["section 5","continuation"]],["Donor",["donor"]],["Certificate provider",["certificate provider"]],["Attorneys",["attorney","replacement attorney"]],["Applicant",["applicant"]]].map(([label,roles])=>{const signers=m.signers.filter(s=>(roles as string[]).includes(s.role));return <div key={String(label)}><CircleDot size={17}/><strong>{label}</strong><span>{signers.length? [...new Set(signers.map(s=>validDate(s.date)?s.date:"Date missing"))].join(", "):"Not recorded"}</span></div>})}</div>{conflicts.length>0&&<p className="inline-warning"><AlertCircle size={16}/>{conflicts.length} recorded sequence conflict(s) or unconfirmed same-day order.</p>}</div>;
  }
  if(m.module==="Wills"){
    const shares=m.gifts.filter(g=>g.kind==="residue");
    const shortShare=(g:Matter["gifts"][number])=>!Number.isFinite(g.share);
    const sum=shares.reduce((n,g)=>n+(Number.isFinite(g.share)?(g.share??0):0),0);
    return <div className="insight"><div className="insight-title"><span className="row-icon"><FileSignature size={20}/></span><div><h3>Residue instructions</h3><p>Shares recorded in the instructions.</p></div><button className="text-link" onClick={open}>Review gifts <ArrowRight size={15}/></button></div><div className="bar-chart">{shares.map(g=><div className="bar-item" key={g.id}><div><span>{m.people.find(p=>p.id===g.beneficiary)?.name||"Unlinked beneficiary"}</span><b>{shortShare(g)?"Not recorded":g.share+"%"}</b></div><div className="bar-track"><div className="bar-fill asset" style={{width:Math.max(0,Math.min(100,Number.isFinite(g.share)?(g.share??0):0))+"%"}}/></div></div>)}</div><p className={shares.some(shortShare)||Math.abs(sum-100)>0.00001?"inline-warning":"hint"}>Recorded total: {Math.round(sum*100)/100}%{shares.some(shortShare)||Math.abs(sum-100)>0.00001?" · Review allocation before drafting.":""}</p></div>;
  }
  if(m.module==="Accounts"){
    const r=reconcile(m);return <div className="insight"><div className="insight-title"><span className="row-icon"><Wallet size={20}/></span><div><h3>Cash reconciliation</h3><p>Recorded book and statement balances</p></div><button className="text-link" onClick={open}>Review ledger <ArrowRight size={15}/></button></div><div className="cash-grid">{[["Book balance",r.balance],["Statement balance",m.statementPence],["Difference",r.difference]].map(([label,value])=><div key={label}><span>{label}</span><strong>{money(value===null?null:Number(value))}</strong></div>)}</div></div>;
  }
  return null;
}
