"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Download, FileText, FlaskConical, Play, RotateCcw, Server } from "lucide-react";
import { type Matter } from "../lib/domain";
import { createSandboxClient, createSandboxGateway, DOCX_MIME, type SandboxFailure, type SandboxMatter, type Trace, type TransferPlan } from "../lib/leap-sandbox";
import { prepareTransferPlan } from "../lib/leap-sandbox-plan";
import { downloadFile } from "./documents";

export function LeapSandbox({matter, back, close}: {matter:Matter; back:()=>void; close:()=>void}) {
  const [confirmed,setConfirmed] = useState(false);
  const [scenario,setScenario] = useState<SandboxFailure>("none");
  const [trace,setTrace] = useState<Trace[]>([]);
  const [result,setResult] = useState<SandboxMatter|null>(null);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [downloadError,setDownloadError] = useState("");
  const plan = useRef<TransferPlan|null>(null);
  const client = useRef<ReturnType<typeof createSandboxClient>|null>(null);
  const running = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(()=>{heading.current?.focus();},[]);

  async function run(retry = false) {
    if (!confirmed || running.current) return;
    running.current = true; setBusy(true); setError(""); setResult(null); setDownloadError("");
    if (!retry) setTrace([]);
    try {
      plan.current ??= await prepareTransferPlan(matter, confirmed);
      client.current ??= createSandboxClient(createSandboxGateway().handle);
      const next = await client.current.transfer(plan.current,retry ? "none" : scenario, entry=>setTrace(prior=>[...prior,entry]));
      setResult(next); if (retry) setScenario("none");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Simulation failed. Retry or reset the sandbox.");
    } finally {
      running.current = false; setBusy(false);
    }
  }
  function reset() {
    if (running.current) return;
    plan.current=null; client.current=null;
    setTrace([]); setResult(null); setError(""); setDownloadError(""); setScenario("none"); setConfirmed(false);
  }
  async function download(id:string,name:string) {
    if (!result || !client.current) return;
    try {
      setDownloadError("");
      downloadFile(name,await client.current.download(result.id,id),DOCX_MIME);
    } catch { setDownloadError("Could not download the stored document. Try again."); }
  }
  const successful = trace.filter(t=>t.status>=200 && t.status<300).length;
  return <>
    <div className="leap-sandbox-heading">
      <button className="btn sandbox-back" onClick={back} disabled={busy}><ArrowLeft size={16} aria-hidden="true"/> Manual import</button>
      <span className="leap-mode sandbox-mode"><FlaskConical size={14} aria-hidden="true"/> Simulated API</span>
    </div>
    <div className="sandbox-intro">
      <h3 ref={heading} tabIndex={-1}>LEAP API sandbox</h3>
      <p>Test the matter and document hand-off using a local, independent simulation. No LEAP account or internet connection is used.</p>
    </div>
    <div className="leap-current">
      <div><span className="micro-label">{matter.id} · Revision {matter.revision}</span><strong>{matter.title}</strong></div>
      <span className="status neutral">Fictional draft</span>
      <p>Target reference: TRAINING-{matter.id}. Review status is retained; nothing is approved or submitted.</p>
    </div>
    <ol className="sandbox-flow" aria-label="Transfer steps">
      {[
        ["Connect","Mock API credentials", trace.some(t=>t.path==="/sandbox/v1/matters" && (t.status<300 || t.status===429))],
        ["Matter","Create or match record",trace.some(t=>t.method==="POST" && t.path==="/sandbox/v1/matters" && t.status<300)],
        ["Documents","Register and upload Word files",!!result],
        ["Verify","Check stored files and hashes",!!result]
      ].map(([title,description,done],i)=><li key={String(title)}><span className={done?"sandbox-step done":"sandbox-step"} aria-hidden="true">{done?<CheckCircle2 size={19} aria-hidden="true"/>:i+1}</span><span><span className="sr-only">{done?"Completed: ":"Step "+(i+1)+": "}</span><strong>{title}</strong><small>{description}</small></span></li>)}
    </ol>
    <label className="field"><span>API scenario</span><select value={scenario} disabled={busy} onChange={e=>setScenario(e.target.value as SandboxFailure)}>
      <option value="none">Successful transfer</option><option value="unauthorized">Expired access token (401)</option><option value="throttled">Rate limited (429)</option><option value="upload">Interrupted document upload (503)</option>
    </select></label>
    <label className="leap-check confirming"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/><span>I confirm this is fictional training material, not a live client matter.</span></label>
    <div className="sandbox-controls">
      <button className="btn primary" disabled={!confirmed||busy} onClick={()=>void run(!!error)}><Play size={16} aria-hidden="true"/>{busy?"Transferring…":error?"Retry without failure":result?"Run again (check duplicates)":"Run simulation"}</button>
      <button className="btn" disabled={busy || (!trace.length && !result && !error)} onClick={reset}><RotateCcw size={15} aria-hidden="true"/> Reset sandbox</button>
    </div>
    <div role="status" aria-live="polite" className={error?"inline-warning":result?"notice":"sr-only"}>{error?error+". No live system was contacted. Retry safely.":result?"Transfer verified in the simulator. "+result.documents.filter(d=>d.uploaded).length+" document(s) stored. Repeating the transfer does not duplicate records.":busy?"Simulation in progress":""}</div>
    {result && <section className="sandbox-receipt" aria-label="Sandbox receipt">
      <div className="sandbox-receipt-head"><CheckCircle2 size={20} aria-hidden="true"/><div><h3>{result.id} · Transfer verified</h3><p>{result.reference} · {result.documents.length} document record(s)</p></div></div>
      <ul>{result.documents.map(d=><li key={d.id}><FileText size={18} aria-hidden="true"/><div><strong>{d.name}</strong><small>{d.id} · {Math.ceil(d.size/1024)} KB · {d.uploaded?"SHA-256 verified":"Pending upload"}</small></div><button className="btn sandbox-download" onClick={()=>void download(d.id,d.name)} aria-label={"Download stored "+d.name}><Download size={16} aria-hidden="true"/></button></li>)}</ul>
      {downloadError && <p role="alert">{downloadError}</p>}
    </section>}
    {!!trace.length && <details className="sandbox-trace" open>
      <summary><Server size={16} aria-hidden="true"/> API request log <span>{successful}/{trace.length} successful</span></summary>
      <ol tabIndex={0} aria-label="API request log entries">{trace.map((t,i)=><li key={i}><span className={"sandbox-code "+(t.status>=400?"failed":"")}>{t.status}</span><div><strong>{t.detail}</strong><code>{t.method} {t.path}</code></div></li>)}</ol>
    </details>}
    <details className="leap-steps"><summary>Connecting to a real LEAP test account</summary>
      <p className="hint">LEAP requires developer and application approval, an API key, a user access token and a separate authorised test account. A sandbox key alone can access live data. This demo uses its own API schema, not a certified LEAP connector. The repository includes a gated read-only UK API probe.</p>
      <a href="https://developer.leap.build/api-reference/Getting-Started" target="_blank" rel="noreferrer">LEAP developer documentation</a>
    </details>
    <div className="dialog-actions"><button className="btn" onClick={close} disabled={busy}>Close sandbox</button></div>
    <p className="leap-disclosure">Independent prototype. Simulation data is discarded when you close this view.</p>
  </>;
}
