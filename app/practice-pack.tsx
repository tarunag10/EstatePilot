"use client";
import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, CheckCircle2, CircleDot, Download, FileText, ListChecks, Plug, Scale, Workflow as WorkflowIcon } from "lucide-react";
import type { Matter } from "../lib/domain.ts";
import { FORMS, FORM_AREAS, formSearch, formsForModule, type OfficialForm } from "../lib/forms.ts";
import { authoritiesForModule, authoritySearch, type Authority } from "../lib/authorities.ts";
import { RULES, rulesForModule } from "../lib/rules.ts";
import { stageProgress, workflowFor } from "../lib/workflows.ts";
import { CONNECTORS, connectorsForModule } from "../lib/connectors.ts";
import { buildFormPlan, formPlanToMarkdown } from "../lib/form-plan.ts";
import { downloadFile } from "./documents.tsx";

type PackTab = "Form plan" | "Forms" | "Authorities" | "Rules" | "Workflow" | "Connectors";
const PACK_TABS: PackTab[] = ["Form plan", "Forms", "Authorities", "Rules", "Workflow", "Connectors"];

function StatusPill({ status }: { status: string }) {
  const tone = status === "verified" || status === "complete" || status === "available" ? "ready" : status === "unverified" || status === "blocked" ? "blocked" : "pending";
  return <span className={"status " + tone}>{tone === "ready" ? <CheckCircle2 size={13}/> : <CircleDot size={13}/>} {status}</span>;
}

function FormRow({ form }: { form: OfficialForm }) {
  return <article className="pack-card">
    <div className="pack-card-head">
      <div>
        <p className="micro-label">{form.area} · {form.provider}</p>
        <h3>{form.id} · {form.title}</h3>
      </div>
      <StatusPill status={form.status}/>
    </div>
    <p>{form.usedWhen}</p>
    <dl className="pack-meta">
      <div><dt>Channel</dt><dd>{form.channel}</dd></div>
      {form.companions.length > 0 && <div><dt>Related forms</dt><dd>{form.companions.join(", ")}</dd></div>}
      <div><dt>Checked</dt><dd>{form.checkedOn}</dd></div>
    </dl>
    {form.keyPoints.length > 0 && <ul className="pack-list">{form.keyPoints.map((p) => <li key={p}>{p}</li>)}</ul>}
    {form.notes && <p className="hint">{form.notes}</p>}
    <a className="text-link" href={form.url} target="_blank" rel="noreferrer noopener">Official page <ArrowUpRight size={14}/></a>
  </article>;
}

function AuthorityRow({ authority }: { authority: Authority }) {
  return <article className="pack-card">
    <div className="pack-card-head">
      <div>
        <p className="micro-label">{authority.kind} · {authority.issuer}</p>
        <h3>{authority.title}</h3>
      </div>
      <StatusPill status={authority.status}/>
    </div>
    <p>{authority.topic}{authority.citation ? " · " + authority.citation : ""}</p>
    {authority.note && <p className="hint">{authority.note}</p>}
    <p className="micro-label">Checked {authority.checkedOn} · applies to {authority.appliesTo.join(", ")}</p>
    <a className="text-link" href={authority.url} target="_blank" rel="noreferrer noopener">Primary source <ArrowUpRight size={14}/></a>
  </article>;
}

export function PracticePack({ matter: m }: { matter: Matter }) {
  const [tab, setTab] = useState<PackTab>("Form plan");
  const [query, setQuery] = useState("");
  const [area, setArea] = useState<string>("All");
  const moduleForms = useMemo(() => formsForModule(m.module), [m.module]);
  const moduleAuthorities = useMemo(() => authoritiesForModule(m.module), [m.module]);
  const moduleRules = useMemo(() => rulesForModule(m.module), [m.module]);
  const moduleConnectors = useMemo(() => connectorsForModule(m.module), [m.module]);
  const workflow = useMemo(() => workflowFor(m.module), [m.module]);
  const progress = useMemo(() => stageProgress(m), [m]);
  const forms = query.trim() ? formSearch(query).filter((f) => area === "All" || f.area === area) : (area === "All" ? moduleForms : FORMS.filter((f) => f.area === area));
  const authorities = query.trim() ? authoritySearch(query) : moduleAuthorities;
  const rules = query.trim() ? RULES.filter((r) => [r.id, r.title, r.statement].join(" ").toLowerCase().includes(query.trim().toLowerCase())) : moduleRules;
  const plan = useMemo(() => buildFormPlan(m), [m]);
  const connectors = query.trim() ? CONNECTORS.filter((c) => [c.id, c.name, c.provider, c.description].join(" ").toLowerCase().includes(query.trim().toLowerCase())) : moduleConnectors;

  return <section className="pack-view">
    <div className="documents-heading">
      <div>
        <h2>Practice pack</h2>
        <p>Official forms, authorities, rules, stages and connector contracts for this matter type. Dated research baseline, not legal advice.</p>
      </div>
      <span className="document-revision">{moduleForms.length} forms · {moduleAuthorities.length} sources · {moduleRules.length} rules</span>
    </div>
    <div className="document-switch" role="tablist" aria-label="Practice pack sections">
      {PACK_TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setQuery(""); }}>
        {t === "Form plan" ? <ListChecks size={17}/> : t === "Forms" ? <FileText size={17}/> : t === "Authorities" ? <BookOpen size={17}/> : t === "Rules" ? <Scale size={17}/> : t === "Workflow" ? <WorkflowIcon size={17}/> : <Plug size={17}/>} {t}
      </button>)}
    </div>
    {tab !== "Workflow" && tab !== "Form plan" && <label className="search pack-search"><input aria-label={"Search " + tab.toLowerCase()} placeholder={"Search " + tab.toLowerCase()} value={query} onChange={(e) => setQuery(e.target.value)}/></label>}
    {tab === "Form plan" && <>
      <div className="pack-plan-head">
        <p className="hint">{plan.note}</p>
        <button className="btn" onClick={() => downloadFile(m.id + "-form-plan.md", formPlanToMarkdown(plan), "text/markdown;charset=utf-8")}><Download size={15}/> Markdown</button>
      </div>
      {plan.gaps.length > 0 && <div className="notice"><strong>Gaps before the plan is reliable:</strong> {plan.gaps.join("; ")}</div>}
      <div className="portfolio-table-wrap" tabIndex={0} role="region" aria-label="Suggested form plan table">
        <table className="portfolio-table pack-table">
          <thead><tr><th scope="col">Form</th><th scope="col">State</th><th scope="col">Why</th><th scope="col">Depends on</th></tr></thead>
          <tbody>
            {plan.items.map((item) => <tr key={item.formId}>
              <td><strong>{item.formId}</strong><p className="micro-label">{item.title}</p></td>
              <td><StatusPill status={item.state === "required" ? "required" : item.state}/></td>
              <td>{item.reason}{item.gap ? <p className="micro-label">Gap: {item.gap}</p> : null}</td>
              <td>{item.dependsOn.join(", ") || "—"}</td>
            </tr>)}
            {plan.items.length === 0 && <tr><td colSpan={4}><p className="empty">No form is indicated from the recorded facts.</p></td></tr>}
          </tbody>
        </table>
      </div>
    </>}
    {tab === "Forms" && <>
      <div className="segmented pack-filter" aria-label="Filter by form area">
        {["All", ...FORM_AREAS].map((a) => <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>{a}</button>)}
      </div>
      <p className="hint">Showing {forms.length} form{forms.length === 1 ? "" : "s"}. Form versions, fees and channels change; confirm on the official page before filing.</p>
      <div className="pack-grid">{forms.map((f) => <FormRow key={f.id} form={f}/>)}</div>
      {forms.length === 0 && <p className="empty">No forms match this filter.</p>}
    </>}
    {tab === "Authorities" && <>
      <p className="hint">Showing {authorities.length} source{authorities.length === 1 ? "" : "s"}. Each entry records the date it was checked.</p>
      <div className="pack-grid">{authorities.map((a) => <AuthorityRow key={a.id} authority={a}/>)}</div>
      {authorities.length === 0 && <p className="empty">No authorities match this search.</p>}
    </>}
    {tab === "Rules" && <>
      <p className="hint">Rules marked deterministic can be checked mechanically. Rules marked review-only require a qualified practitioner decision.</p>
      <div className="pack-grid">{rules.map((r) => <article className="pack-card" key={r.id}>
        <div className="pack-card-head"><div><p className="micro-label">{r.module} · {r.automation}</p><h3>{r.title}</h3></div><StatusPill status={r.automation === "deterministic" ? "verified" : "pending"}/></div>
        <p>{r.statement}</p>
        {r.note && <p className="hint">{r.note}</p>}
        <p className="micro-label">Authority: {r.authorityIds.join(", ") || "none recorded"} · checked {r.checkedOn}</p>
      </article>)}</div>
      {rules.length === 0 && <p className="empty">No rules match this search.</p>}
    </>}
    {tab === "Workflow" && <>
      <p className="hint">{workflow.summary}</p>
      <ol className="pack-stages">{progress.map((p, i) => {
        const stage = workflow.stages.find((s) => s.id === p.stageId);
        return <li key={p.stageId} className="pack-stage">
          <div className="pack-stage-head"><span className="pack-stage-num">{i + 1}</span><div><h3>{p.name}</h3><p>{stage?.purpose}</p></div><StatusPill status={p.state}/></div>
          {stage && <dl className="pack-meta">
            <div><dt>Deliverables</dt><dd>{stage.deliverables.join("; ")}</dd></div>
            <div><dt>Evidence</dt><dd>{stage.evidenceKinds.join(", ") || "Not specified"}</dd></div>
            {stage.formIds.length > 0 && <div><dt>Forms</dt><dd>{stage.formIds.join(", ")}</dd></div>}
            <div><dt>Exit gate</dt><dd>{stage.exitGate}</dd></div>
          </dl>}
          <p className="micro-label">{p.done} of {p.total} recorded · {p.open} open</p>
        </li>;
      })}</ol>
    </>}
    {tab === "Connectors" && <>
      <p className="hint">No connector is active in this demo. Each entry describes the official service, what would be shared and the approval a write action requires.</p>
      <div className="pack-grid">{connectors.map((c) => <article className="pack-card" key={c.id}>
        <div className="pack-card-head"><div><p className="micro-label">{c.category} · {c.provider}</p><h3>{c.name}</h3></div><StatusPill status={c.status === "not-integrated" ? "pending" : c.status}/></div>
        <p>{c.description}</p>
        <dl className="pack-meta">
          <div><dt>Direction</dt><dd>{c.direction}</dd></div>
          <div><dt>Authentication</dt><dd>{c.auth}</dd></div>
          <div><dt>Data shared</dt><dd>{c.dataShared.join(", ") || "None"}</dd></div>
          <div><dt>Approval</dt><dd>{c.requiresApproval ? "Human approval required before any write" : "Read-only"}</dd></div>
        </dl>
        <a className="text-link" href={c.url} target="_blank" rel="noreferrer noopener">Official service <ArrowUpRight size={14}/></a>
      </article>)}</div>
      {connectors.length === 0 && <p className="empty">No connectors match this search.</p>}
    </>}
  </section>;
}
