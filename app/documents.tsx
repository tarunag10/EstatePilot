"use client";
import {useState} from "react";
import {Download, FileText, FileCode2, FileSpreadsheet, FileSignature, ChevronDown, Printer} from "lucide-react";
import {assetsCsv, evidenceCsv, exportMatter, historyCsv, ledgerCsv, reviewsCsv, type Matter} from "../lib/domain";
import {exportCoverSheet, exportReport, reportTitle} from "../lib/report";
import {exportWillHtml} from "../lib/will";
import {reviewBrief} from "../lib/workspace";

type DocumentKind = "will" | "report" | "cover";

export function downloadFile(name:string,content:string|ArrayBuffer,type:string){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement("a");a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10_000);
}
function printHtml(html:string){
  const frame=document.createElement("iframe");
  frame.setAttribute("aria-hidden","true");
  frame.style.position="fixed";frame.style.right="0";frame.style.bottom="0";
  frame.style.width="0";frame.style.height="0";frame.style.border="0";
  frame.srcdoc=html;
  frame.onload=()=>{
    try{frame.contentWindow?.focus();frame.contentWindow?.print();}
    finally{setTimeout(()=>frame.remove(),2000);}
  };
  document.body.appendChild(frame);
}
export function Documents({matter:m}:{matter:Matter}){
  const [selected,setSelected]=useState<DocumentKind>(m.module==="Wills"?"will":"report");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const kind:DocumentKind=m.module==="Wills"&&selected==="will"?"will":selected==="cover"?"cover":"report";
  const html=kind==="will"?exportWillHtml(m):kind==="cover"?exportCoverSheet(m):exportReport(m);
  const title=kind==="will"?"Draft will":kind==="cover"?"Matter cover sheet":reportTitle(m);
  const filename=m.id+(kind==="will"?"-draft-will":kind==="cover"?"-cover-sheet":"-draft-report");
  async function word(){
    setBusy(true);setMessage("");
    try{
      if(kind==="will"){
        const {exportWillDocx,DOCX_MIME}=await import("../lib/will-docx");
        downloadFile(filename+".docx",await exportWillDocx(m),DOCX_MIME);
      }else{
        const {exportReportDocx,exportCoverSheetDocx,REPORT_DOCX_MIME}=await import("../lib/report-docx");
        downloadFile(filename+".docx",await (kind==="cover"?exportCoverSheetDocx(m):exportReportDocx(m)),REPORT_DOCX_MIME);
      }
      setMessage("Word document prepared.");
    }catch{setMessage("The Word document could not be created. Try the HTML download.");}
    finally{setBusy(false);}
  }
  return <section className="documents-view">
    <div className="documents-heading"><div><h2>Documents</h2><p>Preview and download documents from the current matter.</p></div><span className="document-revision">Revision {m.revision}</span></div>
    <div className="document-switch" aria-label="Choose document">
      {m.module==="Wills"&&<button aria-pressed={kind==="will"} onClick={()=>setSelected("will")}><FileSignature size={18}/> Draft will</button>}
      <button aria-pressed={kind==="report"} onClick={()=>setSelected("report")}><FileText size={18}/> {m.module==="Wills"?"Instructions and review":"Draft report"}</button>
      <button aria-pressed={kind==="cover"} onClick={()=>setSelected("cover")}><FileText size={18}/> Cover sheet</button>
    </div>
    <div className="document-toolbar"><div><h3>{title}</h3><p>{kind==="will"?"Editable sample will. Drafting notes and unresolved instructions are marked separately.":kind==="cover"?"A single-page handover summary of status, blockers, figures and key dates.":"A record of the matter, evidence and outstanding checks."}</p></div><div className="document-buttons">{<button className="btn primary" disabled={busy} onClick={word}><Download size={16}/>{busy?"Preparing…":"Download Word (.docx)"}</button>}<button className={kind==="will"?"btn":"btn"} onClick={()=>downloadFile(filename+".html",html,"text/html;charset=utf-8")}><Download size={16}/> Download HTML (.html)</button><button className="btn" onClick={()=>printHtml(html)}><Printer size={16}/> Print / save as PDF</button></div></div>
    <div className="document-preview"><iframe title={title+" preview"} srcDoc={html} sandbox="" /></div>
    <p role="status" className={message?"hint":"sr-only"}>{message}</p>
    <details className="other-exports"><summary>Other exports <ChevronDown size={16}/></summary><div className="document-export-row"><div><FileCode2 size={19}/><div><strong>Matter data</strong><p>JSON record for developers and data exchange.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-matter-data.json",exportMatter(m),"application/json")}><Download size={16}/> Download JSON (.json)</button></div><div className="document-export-row"><div><FileText size={19}/><div><strong>Review brief</strong><p>Plain-text notes and findings.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-review-brief.txt",reviewBrief(m),"text/plain;charset=utf-8")}><Download size={16}/> Download text (.txt)</button></div><div className="document-export-row"><div><FileText size={19}/><div><strong>Evidence register</strong><p>Evidence records and confirmation status.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-evidence.csv",evidenceCsv(m),"text/csv;charset=utf-8")}><Download size={16}/> Download evidence CSV</button></div><div className="document-export-row"><div><FileText size={19}/><div><strong>Review history</strong><p>Recorded approvals and rationale.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-reviews.csv",reviewsCsv(m),"text/csv;charset=utf-8")}><Download size={16}/> Download review CSV</button></div><div className="document-export-row"><div><FileText size={19}/><div><strong>Activity history</strong><p>Revision changes and events.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-activity.csv",historyCsv(m),"text/csv;charset=utf-8")}><Download size={16}/> Download activity CSV</button></div>{(m.module==="Probate"||m.module==="Trusts")&&<div className="document-export-row"><div><FileSpreadsheet size={19}/><div><strong>Asset register</strong><p>Assets, liabilities, ownership and values.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-assets.csv",assetsCsv(m),"text/csv;charset=utf-8")}><Download size={16}/> Download asset CSV</button></div>}{m.module==="Accounts"&&<div className="document-export-row"><div><FileSpreadsheet size={19}/><div><strong>Transaction ledger</strong><p>Spreadsheet-compatible cash transactions.</p></div></div><button className="btn" onClick={()=>downloadFile(m.id+"-draft-ledger.csv",ledgerCsv(m),"text/csv;charset=utf-8")}><Download size={16}/> Download CSV (.csv)</button></div>}</details>
  </section>;
}
