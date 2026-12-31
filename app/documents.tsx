"use client";
import {useState} from "react";
import {Download, FileText, FileCode2, FileSpreadsheet, FileSignature, ChevronDown} from "lucide-react";
import {exportMatter, ledgerCsv, type Matter} from "../lib/domain";
import {exportReport,reportTitle} from "../lib/report";
import {exportWillHtml} from "../lib/will";
import {reviewBrief} from "../lib/workspace";

export function downloadFile(name:string,content:string|ArrayBuffer,type:string){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement("a");a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10_000);
}
export function Documents({matter:m}:{matter:Matter}){
  const [selected,setSelected]=useState<"will"|"report">(m.module==="Wills"?"will":"report");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const isWill=selected==="will"&&m.module==="Wills";
  const html=isWill?exportWillHtml(m):exportReport(m);
  const title=isWill?"Draft will":reportTitle(m);
  const filename=m.id+(isWill?"-draft-will":"-draft-report");
  async function word(){
    setBusy(true);setMessage("");
    try{
      const {exportWillDocx,DOCX_MIME}=await import("../lib/will-docx");
      downloadFile(filename+".docx",await exportWillDocx(m),DOCX_MIME);
      setMessage("Word document prepared.");
    }catch{setMessage("The Word document could not be created. Try the HTML download.");}
    finally{setBusy(false);}
  }
  return <section className="documents-view">
    <div className="documents-heading"><div><h2>Documents</h2><p>Preview and download documents from the current matter.</p></div><span className="document-revision">Revision {m.revision}</span></div>
    {m.module==="Wills"&&<div className="document-switch" aria-label="Choose document"><button aria-pressed={selected==="will"} onClick={()=>setSelected("will")}><FileSignature size={18}/> Draft will</button><button aria-pressed={selected==="report"} onClick={()=>setSelected("report")}><FileText size={18}/> Instructions and review</button></div>}
    <div className="document-toolbar"><div><h3>{title}</h3><p>{isWill?"Editable sample will. Drafting notes and unresolved instructions are marked separately.":"A record of the matter, evidence and outstanding checks."}</p></div><div className="document-buttons">{isWill&&<button className="btn primary" disabled={busy} onClick={word}><Download size={16}/>{busy?"Preparing…":"Download Word (.docx)"}</button>}<button className={isWill?"btn":"btn primary"} onClick={()=>downloadFile(filename+".html",html,"text/html;charset=utf-8")}><Download size={16}/> Download HTML (.html)</button></div></div>
    <div className="document-preview"><iframe title={title+" preview"} srcDoc={html} sandbox="" /></div>
    <p role="status" className={message?"hint":"sr-only"}>{message}</p>
    <details className="other-exports"><summary>Other exports <ChevronDown size={16}/></summary><div className="document-export-row"><div><FileCode2 size={19}/><div><strong>Matter data</strong><p>JSON record for developers and data exchange.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-matter-data.json",exportMatter(m),"application/json")}><Download size={16}/> Download JSON (.json)</button></div><div className="document-export-row"><div><FileText size={19}/><div><strong>Review brief</strong><p>Plain-text notes and findings.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-review-brief.txt",reviewBrief(m),"text/plain;charset=utf-8")}><Download size={16}/> Download text (.txt)</button></div>{m.module==="Accounts"&&<div className="document-export-row"><div><FileSpreadsheet size={19}/><div><strong>Transaction ledger</strong><p>Spreadsheet-compatible cash transactions.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-draft-ledger.csv",ledgerCsv(m),"text/csv;charset=utf-8")}><Download size={16}/> Download CSV (.csv)</button></div>}</details>
  </section>;
}
