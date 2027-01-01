"use client";
import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Download, ShieldCheck, XCircle } from "lucide-react";
import type { Matter } from "../lib/domain.ts";
import { buildLeanRecord, leanToMarkdown, leanToText } from "../lib/lean.ts";
import { buildEvaSet, evaSummary, evaToCsv, evaToJson, verifyEvaSet } from "../lib/eva.ts";
import { suggestedDeadlines } from "../lib/statutory-dates.ts";
import { downloadFile } from "./documents.tsx";

export function Assurance({ matter: m, today }: { matter: Matter; today: string }) {
  const lean = useMemo(() => buildLeanRecord(m, today), [m, today]);
  const eva = useMemo(() => buildEvaSet(m, today), [m, today]);
  const check = useMemo(() => verifyEvaSet(eva), [eva]);
  const summary = useMemo(() => evaSummary(eva), [eva]);
  const deadlines = useMemo(() => suggestedDeadlines(m), [m]);
  const [message, setMessage] = useState("");

  return <section className="pack-view">
    <div className="documents-heading">
      <div>
        <h2>Assurance</h2>
        <p>LEAN operating record, Evidence Verification Artefacts and suggested England &amp; Wales deadlines. Drafts for review; no assurance claim is made.</p>
      </div>
      <span className="document-revision">LEAN {lean.complete}/4 · EVA {summary.total}</span>
    </div>

    <div className="panel">
      <div className="panel-head">
        <div><h2>LEAN operating standard</h2><p>Locate, Evidence, Assess, Next steps — derived from this matter as at {today}.</p></div>
        <div className="panel-tools">
          <button className="btn" onClick={() => downloadFile(m.id + "-lean-record.md", leanToMarkdown(lean), "text/markdown;charset=utf-8")}><Download size={15}/> Markdown</button>
          <button className="btn" onClick={() => downloadFile(m.id + "-lean-record.txt", leanToText(lean), "text/plain;charset=utf-8")}><Download size={15}/> Text</button>
        </div>
      </div>
      <p className="hint">{lean.note}</p>
      <div className="pack-grid">
        {lean.entries.map((e) => <article className="pack-card" key={e.step}>
          <div className="pack-card-head">
            <div><p className="micro-label">LEAN step</p><h3>{e.step}</h3></div>
            <span className={"status " + (e.state === "complete" ? "ready" : e.state === "blocked" ? "blocked" : "pending")}>
              {e.state === "complete" ? <CheckCircle2 size={13}/> : <CalendarClock size={13}/>} {e.state}
            </span>
          </div>
          <p>{e.summary}</p>
          {e.facts.length > 0 && <ul className="pack-list">{e.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
          {e.prompts.length > 0 && <details><summary>Questions for the reviewer</summary><ul className="pack-list">{e.prompts.map((p) => <li key={p}>{p}</li>)}</ul></details>}
          <p className="micro-label">References: {e.refs.length ? e.refs.slice(0, 12).join(", ") + (e.refs.length > 12 ? " …" : "") : "none"}</p>
        </article>)}
      </div>
    </div>

    <div className="panel">
      <div className="panel-head">
        <div><h2>Evidence Verification Artefacts</h2><p>Each artefact binds a claim to a source, an excerpt and a SHA-256 hash. Editing any field invalidates the hash.</p></div>
        <div className="panel-tools">
          <button className="btn" onClick={() => downloadFile(m.id + "-eva.json", evaToJson(m, today), "application/json")}><Download size={15}/> JSON</button>
          <button className="btn" onClick={() => downloadFile(m.id + "-eva.csv", evaToCsv(eva), "text/csv;charset=utf-8")}><Download size={15}/> CSV</button>
        </div>
      </div>
      <p className={check.ok ? "hint" : "inline-warning"} role="status">
        {check.ok ? <><ShieldCheck size={15}/> Hash check passed for {eva.length} artefact{eva.length === 1 ? "" : "s"}: verified {summary.verified}, unverified {summary.unverified}, missing source {summary.missingSource}, stale {summary.stale}.</>
          : <><XCircle size={15}/> {check.problems.length} artefact problem{check.problems.length === 1 ? "" : "s"}: {check.problems.slice(0, 3).join("; ")}</>}
      </p>
      <div className="portfolio-table-wrap" tabIndex={0} role="region" aria-label="Evidence verification artefacts table">
        <table className="portfolio-table pack-table">
          <thead><tr><th scope="col">Claim</th><th scope="col">Source</th><th scope="col">Status</th><th scope="col">Hash</th></tr></thead>
          <tbody>
            {eva.map((a) => <tr key={a.id}>
              <td><strong>{a.claim}</strong><p className="micro-label">{a.id} · {a.claimType}</p></td>
              <td>{a.sourceRef}{a.checkedOn ? " · " + a.checkedOn : ""}<p className="micro-label">{a.excerpt ? a.excerpt.slice(0, 120) + (a.excerpt.length > 120 ? "…" : "") : "No excerpt recorded"}</p></td>
              <td><span className={"status " + (a.status === "verified" ? "ready" : a.status === "missing-source" ? "blocked" : "pending")}>{a.status}</span></td>
              <td><code>{a.hash.slice(0, 12)}…</code></td>
            </tr>)}
            {eva.length === 0 && <tr><td colSpan={4}><p className="empty">No evidence or findings recorded yet, so no artefacts can be built.</p></td></tr>}
          </tbody>
        </table>
      </div>
    </div>

    <div className="panel">
      <div className="panel-head">
        <div><h2>Suggested deadlines</h2><p>Computed from the matter dates using the England &amp; Wales rule set. Each date requires practitioner confirmation.</p></div>
        <div className="panel-tools">
          <button className="btn" onClick={() => { setMessage(deadlines.length ? deadlines.length + " suggested deadline(s) listed below." : "No deadline rule has a trigger date on this matter yet."); }}><CalendarClock size={15}/> Check dates</button>
        </div>
      </div>
      <p className="hint" role="status">{message || "Deadlines are computed, not entered. Confirm the applicable rule and date before relying on any date."}</p>
      {deadlines.length === 0 ? <p className="empty">No suggested deadlines: the matter does not yet record a trigger date (for example a date of death or grant).</p>
        : <div className="portfolio-table-wrap" tabIndex={0} role="region" aria-label="Suggested deadlines table">
          <table className="portfolio-table pack-table">
            <thead><tr><th scope="col">Deadline</th><th scope="col">Trigger</th><th scope="col">Due</th><th scope="col">Rule</th></tr></thead>
            <tbody>{deadlines.map((d) => <tr key={d.ruleId + d.triggerDate}>
              <td><strong>{d.title}</strong></td>
              <td>{d.triggerDate}</td>
              <td><strong>{d.dueDate}</strong></td>
              <td>{d.rule}<p className="micro-label">Authority: {d.authorityIds.join(", ")}</p></td>
            </tr>)}</tbody>
          </table>
        </div>}
    </div>
  </section>;
}
