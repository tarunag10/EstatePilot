"use client";

import { useRef, useState } from "react";
import { ArrowRight, Download, ExternalLink, FileText, FlaskConical, FolderInput } from "lucide-react";
import { type Matter } from "../lib/domain";
import { buildLeapHandoff, leapDocumentNames, leapHandoffStatus, LEAP_IMPORT_GUIDE } from "../lib/leap-export";
import { Modal } from "./workbench";
import { downloadFile } from "./documents";
import { LeapSandbox } from "./leap-sandbox";

// Public build-time switch: no credentials, tenant configuration or live API.
export const LEAP_EXPORT_ENABLED = process.env.NEXT_PUBLIC_ESTATEPILOT_LEAP_EXPORT !== "off";

export function LeapAdapter({ matter }: { matter: Matter }) {
  const [open, setOpen] = useState(false);
  const [sandbox, setSandbox] = useState(false);
  const [reference, setReference] = useState("");
  const [includeData, setIncludeData] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const busyRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const status = leapHandoffStatus(matter);

  function show() {
    setSandbox(false); setReference(""); setIncludeData(false); setConfirmed(false); setMessage(""); setError(false); setOpen(true);
  }
  function close() {
    if (busyRef.current) return;
    setOpen(false);
    // The native dialog is removed by React; return keyboard focus to the invoking control.
    requestAnimationFrame(() => triggerRef.current?.focus());
  }
  async function prepare() {
    if (busyRef.current || !confirmed) return;
    busyRef.current = true; setBusy(true); setMessage(""); setError(false);
    try {
      const result = await buildLeapHandoff(matter, { reference, includeData, confirmedFictionalDraft: confirmed });
      downloadFile(result.filename, result.archive, "application/zip");
      setMessage("Pack downloaded. Nothing has been sent to LEAP. Extract the ZIP and review the documents before importing.");
    } catch {
      setError(true);
      setMessage("Could not prepare the pack. Check your reference and try again.");
    } finally {
      busyRef.current = false; setBusy(false);
    }
  }

  return <>
    <button ref={triggerRef} className="btn leap-trigger" onClick={show}><FolderInput size={17} aria-hidden="true"/> Add to LEAP <ArrowRight size={14} aria-hidden="true"/></button>
    {open && <Modal title="Add to LEAP" close={close}>
      {sandbox ? <LeapSandbox matter={matter} back={()=>setSandbox(false)} close={close}/> : <>
      <div className="leap-intro">
        <span className="leap-mode"><span aria-hidden="true"/> Manual document import</span>
        <p>Prepare this matter for an existing LEAP file. Download an editable document pack, then import it in LEAP Desktop. No account connection or upload is made.</p>
      </div>
      <button className="btn sandbox-entry" onClick={()=>setSandbox(true)} disabled={busy}><FlaskConical size={17} aria-hidden="true"/> Try API sandbox <ArrowRight size={15} aria-hidden="true"/></button>
      <div className="leap-current">
        <div><span className="micro-label">{matter.id} · Revision {matter.revision}</span><strong>{matter.title}</strong></div>
        <span className={"status " + (status.blockers ? "blocked" : "neutral")}>{status.status}</span>
        <p>{status.blockers} outstanding blocker{status.blockers === 1 ? "" : "s"} · {status.advisory} other finding{status.advisory === 1 ? "" : "s"}. All documents remain drafts.</p>
      </div>
      <label className="field"><span>Target LEAP matter reference (optional)</span>
        <input data-autofocus value={reference} disabled={busy} maxLength={80} placeholder="e.g. TRAINING-001" onChange={e => setReference(e.target.value)} />
        <small className="hint">Use a fictional training reference only. You can choose the target matter manually in LEAP.</small>
      </label>
      <div className="leap-files">
        <h3>Included in the ZIP</h3>
        <ul>{leapDocumentNames(matter).map(name => <li key={name}><FileText size={16} aria-hidden="true"/>{name}</li>)}</ul>
        <p className="hint">Also includes import instructions and a file integrity manifest. Original evidence files are not included.</p>
      </div>
      <label className="leap-check"><input type="checkbox" checked={includeData} disabled={busy} onChange={e => setIncludeData(e.target.checked)}/><span><strong>Include structured data</strong><small>EstatePilot JSON and CSV registers for review or portability, not direct LEAP data import.</small></span></label>
      <details className="leap-steps">
        <summary>Import instructions for LEAP Desktop</summary>
        <ol><li>Extract the downloaded ZIP.</li><li>Open the intended training matter and select Details &amp; Correspondence.</li><li>Right-click the correspondence list, choose Import &gt; Import Document, and select the files in the documents folder.</li></ol>
        <a href={LEAP_IMPORT_GUIDE} target="_blank" rel="noreferrer">LEAP import guidance <ExternalLink size={14} aria-hidden="true"/></a>
      </details>
      <label className="leap-check confirming"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e => setConfirmed(e.target.checked)}/><span>I confirm these are fictional drafts for review in a training environment, not a live client matter.</span></label>
      <p role="status" className={message ? (error ? "inline-warning" : "notice") : "sr-only"}>{message}</p>
      <div className="dialog-actions"><button className="btn" disabled={busy} onClick={close}>{message && !error ? "Done" : "Cancel"}</button><button className="btn primary" disabled={!confirmed || busy} onClick={prepare}><Download size={16} aria-hidden="true"/>{busy ? "Preparing pack…" : "Download LEAP pack (.zip)"}</button></div>
      <p className="leap-disclosure">Independent prototype. Not affiliated with or certified by LEAP.</p>
      </>}
    </Modal>}
  </>;
}
