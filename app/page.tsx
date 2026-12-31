"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  Landmark,
  ShieldCheck,
  FileSignature,
  Wallet,
  Network,
  LayoutDashboard,
  FolderOpen,
  Users,
  Files,
  ClipboardCheck,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Plus,
  Download,
  RotateCcw,
  BookOpen,
  BriefcaseBusiness,
  Search,
  Trash2,
  Mail,
  PanelLeft,
  Check,
  CircleDot,
  Scale,
  Layers3,
  ArrowRight,
  FileSearch,
  Undo2,
  ListChecks,
  FileText,
  History,
  Copy,
  Upload,
} from "lucide-react";
import { Portfolio, Modal, EvidenceInspector, MatterVisual, labels } from "./workbench";
import { sortedFindings, findingSection, newPracticeMatter, undoMatter, reviewBrief, evidenceChecklist, dueState, nextMatterId, cloneMatter, searchWorkspace, hasMissingEvidence, type ReviewFilter } from "../lib/workspace";
import { fixtures } from "../lib/fixtures";
import { offlineAssist } from "../lib/assistant";
import { importAssets, importLedger } from "../lib/import";
import { exportReport } from "../lib/report";
import { Documents, downloadFile as download } from "./documents";
import { STORAGE_KEY, parseStoredWorkspace, serializeWorkspace } from "../lib/storage";
import {
  type Matter,
  type Module,
  type Person,
  type Asset,
  type Evidence,
  type Signer,
  type Ledger,
  type Check as Task,
  type Gift,
  type Deadline,
  historyCsv,
  findings,
  totals,
  reconcile,
  money,
  parsePence,
  revise,
  approve,
  approved,
  reopen,
  chaserLetters,
  missingValuationAssets,
  draftLetter,
  ledgerCsv,
  sources,
  validDate,
  confirmedEvidence,
  sumPence,
} from "../lib/domain";
const moduleIcons = {
  Probate: Landmark,
  LPA: ShieldCheck,
  Wills: FileSignature,
  Accounts: Wallet,
  Trusts: Network,
};
const modNames = {
  Probate: "Probate readiness",
  LPA: "LPA preflight",
  Wills: "Wills",
  Accounts: "Estate accounts",
  Trusts: "Trusts",
};
const uid = () => crypto.randomUUID();
const copySeed = () => structuredClone(fixtures);
function Button({
  children,
  onClick,
  variant = "secondary",
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}) {
  return (
    <button className={"btn " + variant} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
function Field({
  label,
  value,
  onChange,
  type = "text",
  options,
  readOnly = false,
  autoFocus = false,
}: {
  label: string;
  value: string | number;
  onChange?: (s: string) => void;
  type?: string;
  options?: string[];
  readOnly?: boolean;
  autoFocus?: boolean;
}) {
  const limit = type === "textarea" ? 20000 : 600;
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select value={value} autoFocus={autoFocus} onChange={(e) => onChange?.(e.target.value)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o || "Not selected"}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
          autoFocus={autoFocus}
          data-autofocus={autoFocus ? "" : undefined}
          rows={3}
          maxLength={limit}
        />
      ) : (
        <input
          type={type === "money" ? "text" : type}
          inputMode={type === "money" ? "decimal" : undefined}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
          autoFocus={autoFocus}
          data-autofocus={autoFocus ? "" : undefined}
          maxLength={type === "date" ? undefined : limit}
        />
      )}{" "}
      {type === "date" && typeof value === "string" && validDate(value) && (
        <small>
          {new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(value + "T00:00:00Z"))}
        </small>
      )}
    </label>
  );
}
function Amount({
  label,
  pence,
  onChange,
}: {
  label: string;
  pence: number | null;
  onChange: (v: number | null) => void;
}) {
  const [input, setInput] = useState(
    pence === null ? "" : (pence / 100).toFixed(2),
  );
  const [touched, setTouched] = useState(false);
  const valid = input === "" || parsePence(input) !== null;
  // Allow an in-progress "100." while typing without flagging it as an error.
  const typing = /^\d{0,10}(\.\d{0,2})?$/.test(input);
  const showError = !valid && (touched || !typing);
  return (
    <label className="field">
      <span>{label}</span>
      <input
        inputMode="decimal"
        value={input}
        aria-invalid={showError}
        maxLength={14}
        onBlur={() => setTouched(true)}
        onChange={(e) => {
          const next = e.target.value;
          setInput(next);
          onChange(parsePence(next));
        }}
        placeholder="Unknown"
      />
      {showError && (
        <small className="error">
          Use a non-negative amount, up to two decimal places.
        </small>
      )}
    </label>
  );
}
function Panel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
function Status({
  type,
  children,
}: {
  type: "ready" | "blocked" | "pending" | "neutral";
  children: ReactNode;
}) {
  return (
    <span className={"status " + type}>
      {type === "blocked" ? (
        <AlertCircle size={13} />
      ) : type === "ready" ? (
        <CheckCircle2 size={13} />
      ) : (
        <CircleDot size={12} />
      )}{" "}
      {children}
    </span>
  );
}
function Metric({
  label,
  value,
  sub,
  style = "",
}: {
  label: string;
  value: string | number;
  sub: string;
  style?: string;
}) {
  return (
    <div className={"metric " + style}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{sub}</span>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <p className="empty">{text}</p>;
}
function App() {
  const [matters, setMatters] = useState(copySeed);
  const [selected, setSelected] = useState("EP-003");
  const [filter, setFilter] = useState<Module | "All">("All");
  const [tab, setTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [mobile, setMobile] = useState(false);
  const [reviewer, setReviewer] = useState("Demo practitioner");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState("");
  const [showSources, setShowSources] = useState(false);
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [inspected, setInspected] = useState("");
  const [activeEvidence, setActiveEvidence] = useState("");
  const [highlighted, setHighlighted] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createType, setCreateType] = useState("EP-001");
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [undo, setUndo] = useState<Record<string, Matter[]>>({});
  const [matterStatus, setMatterStatus] = useState("all");
  const [formEpoch, setFormEpoch] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<"pending" | "saved" | "error">("pending");
  const [restoreNotice, setRestoreNotice] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [cloneOpen, setCloneOpen] = useState(false);
  const [cloneTitle, setCloneTitle] = useState("");
  const [chaserOpen, setChaserOpen] = useState("");
  const [importState, setImportState] = useState<{ title: string; imported: number; errors: string[] } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const assetFileRef = useRef<HTMLInputElement>(null);
  const ledgerFileRef = useRef<HTMLInputElement>(null);
  const scrollMain = () => requestAnimationFrame(()=>document.getElementById("main")?.scrollIntoView({block:"start",behavior:"instant"}));
  /* eslint-disable react-hooks/set-state-in-effect -- Browser storage is read after mount so server and client markup match, and the save status reports the storage result. */
  useEffect(() => {
    // Load any fictional work saved in this browser. Damaged data is ignored.
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const stored = parseStoredWorkspace(raw);
      if (stored) {
        setMatters(stored.matters);
        setSelected(stored.selected);
        setRestoreNotice("Saved fictional work restored from this browser.");
      } else if (raw) {
        setRestoreNotice("Saved work could not be read. Sample matters restored.");
      }
    } catch {
      setSaveState("error");
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeWorkspace(matters, selected));
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, [hydrated, matters, selected]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!restoreNotice) return;
    const timer = window.setTimeout(() => setRestoreNotice(""), 6000);
    return () => window.clearTimeout(timer);
  }, [restoreNotice]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); setGlobalQuery(""); setSearchOpen(true);
      }
      if (event.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    // Keep the selected matter visible in the compact, horizontally scrolling list.
    const ensureVisible = () => {
      const list = listRef.current;
      const current = list?.querySelector<HTMLButtonElement>(".matter.selected");
      if (!list || !current || !window.matchMedia("(max-width: 680px)").matches) return;
      const area = list.getBoundingClientRect(), item = current.getBoundingClientRect();
      if (item.left < area.left || item.right > area.right) list.scrollLeft += item.left - area.left - 1;
    };
    ensureVisible();
    window.addEventListener("resize", ensureVisible);
    return () => window.removeEventListener("resize", ensureVisible);
  }, [selected, showPortfolio, filter]);
  const m = matters.find((x) => x.id === selected) ?? matters[0];
  const result = sortedFindings(m);
  const blockers = result.filter((x) => x.level === "blocker");
  const accepted = approved(m);
  const t = totals(m);
  const r = reconcile(m);
  const today = new Date().toISOString().slice(0, 10);
  const update = (patch: Partial<Matter>) => {
    if (approved(m)) {
      setMessage("This revision is approved and locked. Reopen the matter in Review & approval before editing.");
      return;
    }
    setUndo(old => ({...old, [m.id]: [...(old[m.id] ?? []), structuredClone(m)].slice(-20)}));
    setMatters((old) => old.map((x) => (x.id === m.id ? revise(x, patch) : x)));
    setMessage("");
    setDraft("");
  };
  const switchMatter = (id: string) => {
    setSelected(id);
    setTab("Overview");
    setReason("");
    setMessage("");
    setDraft("");
    setMobile(false);
    setShowSources(false);
    setShowPortfolio(false);
    setInspected("");
    setActiveEvidence("");
    setReviewFilter("all");
    setHighlighted("");
    scrollMain();
  };
  const editRow = <T extends { id: string }>(
    rows: T[],
    id: string,
    patch: Partial<T>,
  ) => rows.map((x) => (x.id === id ? { ...x, ...patch } : x));
  const remove = <T extends { id: string }>(rows: T[], id: string) =>
    rows.filter((x) => x.id !== id);
  const evidenceOptions = ["", ...m.evidence.map((e) => e.id)];
  const moduleTab =
    m.module === "Probate"
      ? "Inventory"
      : m.module === "LPA"
        ? "Signing checks"
        : m.module === "Wills"
          ? "Instructions"
          : m.module === "Accounts"
            ? "Ledger"
            : "Trust assets";
  const tabs = [
    "Overview",
    "People",
    "Evidence",
    moduleTab,
    "Documents",
    "Assist",
    "Activity",
    "Review & approval",
  ];
  const listed = matters.filter(
    (x) =>
      (filter === "All" || x.module === filter) &&
      (matterStatus === "all" || (matterStatus === "blocked" && findings(x).some(f => f.level === "blocker")) || (matterStatus === "ready" && !approved(x) && !findings(x).some(f => f.level === "blocker")) || (matterStatus === "approved" && approved(x)) || (matterStatus === "overdue" && x.deadlines.some(d => dueState(d.dueDate, today, d.done).state === "overdue")) || (matterStatus === "evidence" && hasMissingEvidence(x))) &&
      [x.title, x.id, x.subtitle]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const globalResults = searchWorkspace(matters, globalQuery);
  const selectModule = (module: Module | "All") => {
    setFilter(module);
    setShowPortfolio(false);
    setShowSources(false);
    setMobile(false);
    setMatterStatus("all");
    setQuery("");
    if (module !== "All" && m.module !== module) {
      const next = matters.find((x) => x.module === module);
      if (next) switchMatter(next.id);
    }
  };
  const reset = () => {
    setFormEpoch(v=>v+1);
    setMatters(copySeed());
    setUndo({});
    setResetOpen(false);
    setMatterStatus("all");
    switchMatter("EP-003");
    setFilter("All");
    setQuery("");
    setRestoreNotice("");
    setMessage("Fictional demo reset.");
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* storage unavailable */ }
  };
  function downloadBackup() {
    download("estatepilot-workspace-backup.json", serializeWorkspace(matters, selected), "application/json");
  }
  function importBackup(text: string): string {
    const stored = parseStoredWorkspace(text);
    if (!stored) throw new Error("Backup file is not a valid EstatePilot workspace.");
    setFormEpoch(v=>v+1);
    setMatters(stored.matters);
    setSelected(stored.selected);
    setUndo({});
    setTab("Overview"); setFilter("All"); setMatterStatus("all"); setQuery("");
    setReason(""); setMessage(""); setDraft(""); setInspected(""); setActiveEvidence("");
    setReviewFilter("all"); setHighlighted(""); setRestoreNotice("");
    return "Backup restored: " + stored.matters.length + " fictional matter" + (stored.matters.length === 1 ? "" : "s") + " loaded into this browser.";
  }
  function deleteMatter() {
    if (matters.length <= 1) return;
    const remaining = matters.filter(x => x.id !== m.id);
    setDeleteOpen(false);
    setUndo(old => { const next = {...old}; delete next[m.id]; return next; });
    setMatters(remaining);
    switchMatter(remaining[0].id);
    setMessage("Fictional matter deleted. Reset synthetic data restores the sample matters.");
  }
  function createMatter() {
    const template = fixtures.find(x => x.id === createType);
    if (!template || !createTitle.trim()) return;
    const newMatter = newPracticeMatter(template, nextMatterId(matters), createTitle);
    setMatters(old => [...old,newMatter]); setFilter("All"); setQuery(""); setMatterStatus("all");
    switchMatter(newMatter.id); setCreateOpen(false); setCreateTitle(""); setMessage("New fictional matter created.");
  }
  function duplicateMatter() {
    if (!cloneTitle.trim()) return;
    const id = nextMatterId(matters);
    const copy = cloneMatter(m, id, cloneTitle);
    setMatters(old => [...old, copy]);
    setCloneOpen(false); setCloneTitle("");
    setFilter("All"); setQuery(""); setMatterStatus("all");
    switchMatter(id);
    setMessage("Fictional matter duplicated as " + id + " at revision 0. Approvals are not copied.");
  }
  function goToResult(r: ReturnType<typeof searchWorkspace>[number]) {
    setSearchOpen(false); setGlobalQuery("");
    setFilter("All"); setMatterStatus("all"); setQuery("");
    switchMatter(r.matterId);
    setShowSources(false);
    setTab(r.section);
    setHighlighted(r.recordId ?? "");
    if (r.section === "Evidence" && r.recordId) setActiveEvidence(r.recordId);
    if (r.recordId) {
      const recordId = r.recordId, evidenceSection = r.section === "Evidence";
      window.setTimeout(() => document.getElementById((evidenceSection ? "evidence-" : "record-") + recordId)?.scrollIntoView({ block: "center", behavior: "instant" }), 150);
    }
  }
  async function importFile(kind: "assets" | "ledger", file: File | undefined) {
    if (!file) return;
    const title = kind === "assets" ? "Asset import" : "Ledger import";
    if (approved(m)) { setImportState({ title, imported: 0, errors: ["This revision is approved and locked. Reopen the matter before importing."] }); return; }
    if (file.size > 1_000_000) { setImportState({ title, imported: 0, errors: ["File is too large. Use a CSV or JSON file under 1 MB."] }); return; }
    try {
      const text = await file.text(), evidenceIds = m.evidence.map(e => e.id);
      const result = kind === "assets" ? importAssets(text, evidenceIds, uid) : importLedger(text, evidenceIds, uid);
      if (kind === "assets" && result.rows.length) update({ assets: [...m.assets, ...(result.rows as Asset[])] });
      if (kind === "ledger" && result.rows.length) update({ ledger: [...m.ledger, ...(result.rows as Ledger[])] });
      setImportState({ title, imported: result.rows.length, errors: result.errors });
    } catch { setImportState({ title, imported: 0, errors: ["The file could not be read."] }); }
  }
  function openEvidence(id:string) {
    setInspected(id);
  }
  function openFinding(f: (typeof result)[number]) {
    const section = findingSection(m,f);
    setTab(section); setMessage(""); setDraft("");
    const candidates = section === "Inventory" || section === "Trust assets" ? m.assets :
      section === "Signing checks" ? m.signers : section === "People" ? m.people :
      section === "Ledger" ? m.ledger : section === "Instructions" ? m.gifts : [];
    const entry = candidates.find(x => f.id.endsWith("-" + x.id) || f.id.startsWith("order-"+x.id+"-") || f.id.startsWith("same-"+x.id+"-"));
    setHighlighted(entry?.id ?? "");
    if (entry) requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById("record-"+entry.id)?.scrollIntoView({block:"center",behavior:"instant"})));
    else scrollMain();
  }
  function restoreEdit() {
    if (approved(m)) { setMessage("This revision is approved and locked. Reopen the matter in Review & approval before restoring an edit."); return; }
    const stack = undo[m.id] ?? [];
    const previous = stack[stack.length - 1];
    if (!previous) return;
    setMatters(old=>old.map(x=>x.id===m.id?undoMatter(x,previous):x));
    setUndo(old=>{const remaining=(old[m.id] ?? []).slice(0,-1); const next={...old}; if(remaining.length) next[m.id]=remaining; else delete next[m.id]; return next;});
    setFormEpoch(v=>v+1);
    setDraft(""); setMessage("Previous edit restored. Review the new revision before approval.");
  }
  function evidenceField(value: string, change: (s: string) => void) {
    return (
      <label className="field">
        <span>Evidence reference</span>
        <select value={value} onChange={(e) => change(e.target.value)}>
          {evidenceOptions.map((id) => (
            <option key={id} value={id}>
              {id
                ? m.evidence.find((e) => e.id === id)?.title
                : "No evidence linked"}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function checklist(tasks: Task[], change: (v: Task[]) => void) {
    return (
      <div className="checklist">
        {tasks.map((c) => (
          <div className="task" key={c.id}>
            <label className="task-label">
              <input
                type="checkbox"
                checked={c.done}
                onChange={(e) =>
                  change(editRow(tasks, c.id, { done: e.target.checked }))
                }
              />
              <span>{c.label}</span>
            </label>
            {evidenceField(c.evidence, (v) =>
              change(editRow(tasks, c.id, { evidence: v })),
            )}
          </div>
        ))}
        {!tasks.length && <Empty text="No checklist items in this scenario." />}
      </div>
    );
  }
  // inventory uses an explicit per-record handler to avoid stale or cross-record edits.
  function inventory() {
    return (
      <Panel
        title={
          m.module === "Trusts"
            ? "Trust asset register"
            : "Assets & liabilities"
        }
        description={m.module==="Probate"?"Record date-of-death values and link the supporting evidence. Review jointly owned assets separately.":"Record trust assets, values and supporting evidence."}
        action={
          <Button
            onClick={() =>
              update({
                assets: [
                  ...m.assets,
                  {
                    id: uid(),
                    label: "",
                    holder: "",
                    ownership: "unknown",
                    sharePct: null,
                    pence: null,
                    date: "",
                    evidence: "",
                    liability: false,
                    history: [],
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add item
          </Button>
        }
      >
        <div className="panel-tools">
          <button className="btn" onClick={() => assetFileRef.current?.click()}><Upload size={16} /> Import assets</button>
          <input ref={assetFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; importFile("assets", file); }} />
          {(m.module === "Probate" || m.module === "Trusts") && <button className="btn" disabled={!chaserLetters(m)} title={!chaserLetters(m) ? "No recorded asset is missing valuation evidence." : undefined} onClick={() => setChaserOpen(chaserLetters(m))}><Mail size={16} /> Chaser letters{chaserLetters(m) ? " (" + missingValuationAssets(m).length + ")" : ""}</button>}
        </div>
        <div className="summary-strip">
          <div>
            <span>Recorded assets</span>
            <b>{money(t.assetPence)}</b>
          </div>
          <div>
            <span>Recorded debts</span>
            <b>{money(t.debtPence)}</b>
          </div>
          <div>
            <span>Net recorded balance</span>
            <b>{money(t.netPence)}</b>
          </div>
          <div>
            <span>Unknown amounts</span>
            <b>{t.unknown}</b>
          </div>
        </div>
        {m.assets.map((a) => {
          const change = (patch: Partial<Asset>) =>
            update({ assets: editRow(m.assets, a.id, patch) });
          return (
            <article id={"record-"+a.id} className={"record "+(highlighted===a.id?"highlight-record":"")} key={a.id}>
              <div className="record-head">
                <h3>{a.label || "New inventory item"}</h3>
                <div className="actions">
                  {m.module === "Probate" && (
                    <Button onClick={() => setDraft(draftLetter(m, a))}>
                      <Mail size={15} /> Draft request
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    onClick={() => update({ assets: remove(m.assets, a.id) })}
                  >
                    <Trash2 size={15} /> Remove
                  </Button>
                </div>
              </div>
              <div className="fields">
                <Field
                  label="Asset or debt"
                  value={a.label}
                  onChange={(v) => change({ label: v })}
                />
                <Field
                  label="Asset holder"
                  value={a.holder}
                  onChange={(v) => change({ holder: v })}
                />
                <Field
                  label="Ownership"
                  value={a.ownership}
                  options={[
                    "sole",
                    "joint tenants",
                    "tenants in common",
                    "unknown",
                  ]}
                  onChange={(v) =>
                    change({ ownership: v as Asset["ownership"] })
                  }
                />
                <Amount
                  label="Value (GBP)"
                  pence={a.pence}
                  onChange={(v) => change({ pence: v })}
                />
                <Field
                  label="Valuation date"
                  value={a.date}
                  type="date"
                  onChange={(v) => change({ date: v })}
                />
                {evidenceField(a.evidence, (v) => change({ evidence: v }))}
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={a.liability}
                    onChange={(e) => change({ liability: e.target.checked })}
                  />{" "}
                  Liability
                </label>
              </div>
            </article>
          );
        })}
        {draft && <Modal title="Correspondence draft" close={()=>setDraft("")}><div className="letter-preview"><pre>{draft}</pre></div><div className="dialog-actions"><Button onClick={()=>setDraft("")}>Close</Button><Button variant="primary" onClick={()=>download(m.id+"-valuation-request.txt",draft,"text/plain;charset=utf-8")}><Download size={16}/> Download letter (.txt)</Button></div></Modal>}
      </Panel>
    );
  }
  function overview() {
    return (
      <>
        <section className={"review-hero "+(blockers.length?"has-blockers":"clear")}>
          <div className="hero-content"><div className="micro-label"><ListChecks size={15}/> Matter status</div>
          <h2>{accepted ? "Review recorded" : blockers.length ? "Review outstanding items" : "Ready for review"}</h2>
          <p>{accepted ? "Approval relates to this revision only." : blockers.length ? blockers.length + " items need attention before review can be completed." : "No outstanding checks. A solicitor still needs to review the file."}</p>
          </div>
          <button className="btn hero-button" onClick={()=>setTab("Review & approval")}>{blockers.length ? "Review outstanding items" : "Open review"} <ArrowRight size={16}/></button>
          <div className="hero-side"><span>Revision</span><strong>{String(m.revision).padStart(2,"0")}</strong></div>
        </section>
        <div className="metrics">
          <Metric label="Workflow" value={m.module === "Probate" ? m.administrationStage : m.module === "LPA" ? m.lpaType : modNames[m.module]} sub={m.module==="Probate"?"Stage":"Matter type"} />
          <Metric
            label="Open blockers"
            value={blockers.length}
            sub={result.length + " total findings"}
          />
          <Metric
            label="Evidence records"
            value={
              m.evidence.filter(confirmedEvidence).length +
              "/" +
              m.evidence.length
            }
            sub="Confirmed records"
          />
          <Metric
            label={
              m.module === "Probate"
                ? "Net recorded estate"
                : m.module === "Accounts"
                  ? "Book balance"
                  : m.module === "LPA"
                    ? "Signing entries"
                    : "People recorded"
            }
            value={
              m.module === "Probate"
                ? money(t.netPence)
                : m.module === "Accounts"
                  ? money(r.balance)
                  : m.module === "LPA"
                    ? m.signers.length
                    : m.people.length
            }
            sub={
              m.module === "Probate"
                ? t.unknown + " amount(s) unknown"
                : "Recorded on this file"
            }
          />
        </div>
        <div className="overview-grid">
          <Panel
            title="Next actions"

          >
            <div className="actionlist">
              {result.slice(0, 5).map((f) => (
                <button key={f.id} className="action-item action-button" onClick={()=>openFinding(f)}>
                  <div className={"action-icon " + f.level}>
                    <AlertCircle size={18} />
                  </div>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.detail}</p>
                  </div>
                  <ChevronRight size={16} className="action-chevron"/>
                </button>
              ))}
              {!result.length && (
                <div className="success-box">
                  <CheckCircle2 /> No recorded blockers. Review the full file
                  before approval.
                </div>
              )}
            </div>
            <Button onClick={() => setTab("Review & approval")}>
              View all findings <ChevronRight size={16} />
            </Button>
          </Panel>
          <Panel
            title="Matter intake"

            action={<Status type="neutral">Fictional</Status>}
          >
            <div className="fields">
              <Field
                label="Matter name"
                value={m.title}
                onChange={(v) => update({ title: v })}
              />
              {m.module === "Probate" ? (
                <>
                  <Field
                    label="Deceased"
                    value={m.deceased}
                    onChange={(v) => update({ deceased: v })}
                  />
                  <Field
                    label="Date of death"
                    type="date"
                    value={m.deathDate}
                    onChange={(v) => update({ deathDate: v })}
                  />
                  <Field
                    label="Application route"
                    value={m.probateRoute}
                    options={["testate", "intestate", "unknown"]}
                    onChange={(v) =>
                      update({ probateRoute: v as Matter["probateRoute"] })
                    }
                  />
                  <Field
                    label="Administration stage (manual tracking)"
                    value={m.administrationStage}
                    options={[
                      "Intake",
                      "Evidence gathering",
                      "Grant preparation",
                      "Grant recorded",
                      "Asset realisation",
                      "Debts and tax",
                      "Distribution",
                      "Final accounts",
                    ]}
                    onChange={(v) =>
                      update({
                        administrationStage: v as Matter["administrationStage"],
                      })
                    }
                  />
                  <Field
                    label="Practitioner IHT reporting decision"
                    value={m.taxRoute}
                    options={[
                      "unreviewed",
                      "excepted (reviewed)",
                      "full account (reviewed)",
                    ]}
                    onChange={(v) =>
                      update({ taxRoute: v as Matter["taxRoute"] })
                    }
                  />
                  {m.taxRoute === "full account (reviewed)" && (
                    <Field
                      label="HMRC code (fictional only)"
                      value={m.hmrcCode}
                      onChange={(v) => update({ hmrcCode: v })}
                    />
                  )}
                </>
              ) : m.module === "LPA" ? (
                <>
                  <Field
                    label="LPA form"
                    value={m.lpaType}
                    options={["LP1F", "LP1H"]}
                    onChange={(v) =>
                      update({ lpaType: v as Matter["lpaType"] })
                    }
                  />
                  <Field
                    label="Notification status"
                    value={m.notification}
                    options={["unreviewed", "not required", "notified"]}
                    onChange={(v) =>
                      update({ notification: v as Matter["notification"] })
                    }
                  />
                  {m.notification === "notified" && (
                    <>
                      <Field
                        label="LP3 notification date"
                        type="date"
                        value={m.notificationDate}
                        onChange={(v) => update({ notificationDate: v })}
                      />
                      {evidenceField(m.notificationEvidence, (v) =>
                        update({ notificationEvidence: v }),
                      )}
                      {m.notificationDate && m.signers.some(s=>s.role==="applicant" && s.date===m.notificationDate) && (
                        <label className="task-label">
                          <input type="checkbox" checked={m.notificationOrderConfirmed} onChange={e=>update({notificationOrderConfirmed:e.target.checked})}/>
                          Practitioner verified LP3 was sent before same-day registration signature
                        </label>
                      )}
                    </>
                  )}
                  <Field
                    label="Registration tracking"
                    value={m.registration}
                    options={["not submitted", "submitted", "registered"]}
                    onChange={(v) =>
                      update({ registration: v as Matter["registration"] })
                    }
                  />
                  {m.registration !== "not submitted" && (
                    <Field
                      label="Fictional registration reference"
                      value={m.registrationRef}
                      onChange={(v) => update({ registrationRef: v })}
                    />
                  )}
                </>
              ) : null}
            </div>
            <Field
              label="Matter notes (fictional only)"
              value={m.notes}
              type="textarea"
              onChange={(v) => update({ notes: v })}
            />
          </Panel>
        </div>
        <MatterVisual matter={m} open={()=>setTab(moduleTab)} />
        <Panel
          title="Key dates"
          description="Track limitation dates, notifications and follow-ups. Dates are compared with today in this browser."
          action={<Button onClick={() => update({ deadlines: [...m.deadlines, { id: uid(), title: "", dueDate: "", done: false, note: "" }] })}><Plus size={16} /> Add key date</Button>}
        >
          {m.deadlines.length ? <div className="key-dates">{m.deadlines.map(d => {
            const change = (patch: Partial<Deadline>) => update({ deadlines: editRow(m.deadlines, d.id, patch) });
            const state = dueState(d.dueDate, today, d.done);
            const statusType = d.done || state.state === "done" ? "ready" : state.state === "overdue" || state.state === "invalid" ? "blocked" : "pending";
            const label = d.done ? "Done" : state.state === "overdue" ? "Overdue by " + state.days + (state.days === 1 ? " day" : " days") : state.state === "today" ? "Due today" : state.state === "upcoming" ? "Due in " + state.days + (state.days === 1 ? " day" : " days") : "Date not valid";
            return <article className="key-date" key={d.id}>
              <div className="key-date-head"><Status type={statusType}>{label}</Status><button className="text-link" onClick={() => update({ deadlines: remove(m.deadlines, d.id) })}><Trash2 size={15} /> Remove key date</button></div>
              <div className="fields">
                <Field label="Key date" value={d.title} onChange={v => change({ title: v })} />
                <Field label="Due date" type="date" value={d.dueDate} onChange={v => change({ dueDate: v })} />
                <Field label="Key date note" value={d.note} onChange={v => change({ note: v })} />
              </div>
              <label className="task-label"><input type="checkbox" checked={d.done} onChange={e => change({ done: e.target.checked })} /> Mark as done</label>
            </article>;
          })}</div> : <Empty text="No key dates recorded for this matter." />}
        </Panel>
        <Panel
          title="Workflow checkpoints"
          description="Link supporting records and confirm each item."
        >
          {checklist(m.checks, (v) => update({ checks: v }))}
        </Panel>
      </>
    );
  }
  function people() {
    return (
      <Panel
        title="People & relationships"

        action={
          <Button
            onClick={() =>
              update({
                people: [
                  ...m.people,
                  {
                    id: uid(),
                    name: "",
                    role: "",
                    relationship: "",
                    address: "",
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add person
          </Button>
        }
      >
        {m.module === "Wills" && (
          <div className="relationship">
            <div className="root-person">
              <Users size={22} />
              {m.people.find((p) => p.role === "Testator")?.name || "Testator"}
            </div>
            <div className="relation-line" />
            <div className="relation-row">
              {m.people
                .filter((p) => p.role !== "Testator")
                .map((p) => (
                  <div key={p.id}>
                    <b>{p.name || "Unnamed"}</b>
                    <span>
                      {p.relationship} · {p.role}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
        {m.people.map((p) => {
          const change = (patch: Partial<Person>) =>
            update({ people: editRow(m.people, p.id, patch) });
          return (
            <article id={"record-"+p.id} key={p.id} className={"record "+(highlighted===p.id?"highlight-record":"")}>
              <div className="record-head">
                <h3>
                  {p.name || "New person"}{" "}
                  <span className="subtle">{p.role}</span>
                </h3>
                <Button
                  variant="danger"
                  onClick={() => update({ people: remove(m.people, p.id) })}
                >
                  <Trash2 size={15} /> Remove
                </Button>
              </div>
              <div className="fields">
                <Field
                  label="Name"
                  value={p.name}
                  onChange={(v) => change({ name: v })}
                />
                <Field
                  label="Role"
                  value={p.role}
                  options={[
                    "",
                    ...new Set(
                      [
                        ...{
                          Probate: [
                            "Executor",
                            "Administrator",
                            "Beneficiary",
                            "Deceased",
                          ],
                          LPA: [
                            "Donor",
                            "Attorney",
                            "Replacement attorney",
                            "Certificate provider",
                            "Person to notify",
                          ],
                          Wills: [
                            "Testator",
                            "Executor",
                            "Trustee",
                            "Guardian",
                            "Beneficiary",
                            "Witness",
                          ],
                          Accounts: ["Executor", "Beneficiary"],
                          Trusts: [
                            "Settlor",
                            "Trustee",
                            "Beneficiary",
                            "Protector",
                          ],
                        }[m.module],
                        p.role,
                      ].filter(Boolean),
                    ),
                  ]}
                  onChange={(v) => change({ role: v })}
                />
                <Field
                  label="Relationship"
                  value={p.relationship}
                  onChange={(v) => change({ relationship: v })}
                />
                <Field
                  label="Fictional address"
                  value={p.address}
                  onChange={(v) => change({ address: v })}
                />
              </div>
            </article>
          );
        })}
      </Panel>
    );
  }
  function evidence() {
    const expected = evidenceChecklist(m);
    return (
      <>
      <Panel title="Expected evidence" description="Documents expected for this workflow based on the current record.">
        <div className="checklist">
          {expected.map(item => <div className="task" key={item.kind}>
            <div><div className="task-label"><b>{item.kind}</b>{item.required && <span className="micro-label">Required</span>}</div><p className="hint">{item.note}</p></div>
            <Status type={item.present ? "ready" : item.required ? "blocked" : "neutral"}>{item.present ? "Recorded" : item.required ? "Missing" : "Optional"}</Status>
          </div>)}
        </div>
        <p className="hint">Based on evidence type labels and asset valuation links, not a definitive legal document list.</p>
      </Panel>
      <Panel
        title="Evidence register"
        description="Record the documents and notes on file, then confirm each extract."
        action={
          <Button
            onClick={() =>
              update({
                evidence: [
                  ...m.evidence,
                  {
                    id: uid(),
                    title: "",
                    kind: "Review note",
                    date: "",
                    excerpt: "",
                    confirmed: false,
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add evidence
          </Button>
        }
      >
        {m.evidence.map((e) => {
          const change = (patch: Partial<Evidence>) =>
            update({
              evidence: editRow(m.evidence, e.id, {
                ...(Object.keys(patch).some((k) => k !== "confirmed")
                  ? { confirmed: false }
                  : {}),
                ...patch,
              }),
            });
          return (
            <article key={e.id} id={"evidence-"+e.id} className={"record "+(activeEvidence===e.id?"highlight-record":"")}>
              <div className="record-head">
                <h3>
                  <Files size={17} /> {e.title || "New evidence record"}
                </h3>
                <button className="text-link" onClick={()=>openEvidence(e.id)}><FileText size={15}/> Inspect</button>
                <Status type={e.confirmed ? "ready" : "pending"}>
                  {e.confirmed ? "Confirmed" : "Unconfirmed"}
                </Status>
              </div>
              <div className="fields">
                <Field
                  label="Document title"
                  value={e.title}
                  onChange={(v) => change({ title: v })}
                />
                <Field
                  label="Type"
                  value={e.kind}
                  options={[
                    "Death certificate",
                    "Will",
                    "Valuation",
                    "LPA pack",
                    "Review note",
                    "Statement",
                    "Trust deed",
                  ]}
                  onChange={(v) => change({ kind: v })}
                />
                <Field
                  label="Document date"
                  type="date"
                  value={e.date}
                  onChange={(v) => change({ date: v })}
                />
              </div>
              <Field
                label="Synthetic document extract"
                value={e.excerpt}
                type="textarea"
                onChange={(v) => change({ excerpt: v, confirmed: false })}
              />
              <div className="record-head">
                <label className="task-label">
                  <input
                    type="checkbox"
                    disabled={!e.confirmed && !confirmedEvidence({...e,confirmed:true})}
                    checked={e.confirmed}
                    onChange={(v) => change({ confirmed: v.target.checked })}
                  />{" "}
                  Confirm extract against source
                </label>
                <Button
                  variant="danger"
                  onClick={() => update({ evidence: remove(m.evidence, e.id) })}
                >
                  <Trash2 size={15} /> Remove
                </Button>
              </div>
            </article>
          );
        })}
      </Panel>
      </>
    );
  }
  function signatures() {
    return (
      <>
        <Panel
          title="Signing sequence"
          description="Check signing dates against the OPG sequence. If signatures share a date, confirm their order."
          action={
            <Button
              onClick={() =>
                update({
                  signers: [
                    ...m.signers,
                    {
                      id: uid(),
                      name: "",
                      role: "attorney",
                      date: "",
                      witness: "",
                      witnessAddress: "",
                      evidence: "",
                    },
                  ],
                })
              }
            >
              <Plus size={16} /> Add signature
            </Button>
          }
        >
          <div className="sequence">
            {[
              "Donor prerequisites",
              "Donor §9",
              "Certificate §10",
              "Attorneys §11",
              "Applicant §15",
            ].map((s, i) => (
              <div key={s}>
                <span>{i + 1}</span>
                <b>{s}</b>
                {i !== 4 && <ChevronRight size={16} />}
              </div>
            ))}
          </div>
          <label className="task-label mt-4">
            <input
              type="checkbox"
              checked={m.sameDayConfirmed}
              onChange={(e) => update({ sameDayConfirmed: e.target.checked })}
            />{" "}
            Practitioner verified actual order for any same-day signatures
          </label>
          {m.signers.map((s) => {
            const change = (patch: Partial<Signer>) =>
              update({ signers: editRow(m.signers, s.id, patch) });
            return (
              <article id={"record-"+s.id} className={"record "+(highlighted===s.id?"highlight-record":"")} key={s.id}>
                <div className="record-head">
                  <h3>
                    {s.role} · {s.name}
                  </h3>
                  <Button
                    variant="danger"
                    onClick={() => update({ signers: remove(m.signers, s.id) })}
                  >
                    <Trash2 size={15} /> Remove
                  </Button>
                </div>
                <div className="fields">
                  <Field
                    label="Signatory name"
                    value={s.name}
                    onChange={(v) => change({ name: v })}
                  />
                  <Field
                    label="Signature role"
                    value={s.role}
                    options={[
                      "donor",
                      "certificate provider",
                      "attorney",
                      "replacement attorney",
                      "section 5",
                      "continuation",
                      "applicant",
                    ]}
                    onChange={(v) => change({ role: v as Signer["role"] })}
                  />
                  <Field
                    label="Signed date"
                    type="date"
                    value={s.date}
                    onChange={(v) => change({ date: v })}
                  />
                  <Field
                    label="Witness name"
                    value={s.witness}
                    onChange={(v) => change({ witness: v })}
                  />
                  <Field
                    label="Witness address"
                    value={s.witnessAddress}
                    onChange={(v) => change({ witnessAddress: v })}
                  />
                  {evidenceField(s.evidence, (v) => change({ evidence: v }))}
                </div>
              </article>
            );
          })}
        </Panel>
        <Panel
          title="Page and mandatory-field review"
          description="Check the original form against each section below."
        >
          {checklist(m.pages, (v) => update({ pages: v }))}
        </Panel>
      </>
    );
  }
  function instructions() {
    return (
      <>
      <Panel title="Will instructions" description="Record the client’s wishes. Unsettled terms appear as drafting notes." action={<Button variant="primary" onClick={()=>setTab("Documents")}><FileSignature size={16}/> Preview draft will</Button>}>
        <div className="fields">
          <Field label="Previous wills" value={m.willInstructions.revocation} options={["unreviewed","revoke previous","retain / review"]} onChange={v=>update({willInstructions:{...m.willInstructions,revocation:v as Matter["willInstructions"]["revocation"]}})}/>
          <Field label="Substitute beneficiaries / failed gifts" type="textarea" value={m.willInstructions.fallback} onChange={v=>update({willInstructions:{...m.willInstructions,fallback:v}})}/>
          <Field label="Guardianship instructions" type="textarea" value={m.willInstructions.guardian} onChange={v=>update({willInstructions:{...m.willInstructions,guardian:v}})}/>
          <Field label="Other drafting instructions" type="textarea" value={m.willInstructions.additional} onChange={v=>update({willInstructions:{...m.willInstructions,additional:v}})}/>
        </div>
        <p className="hint">Record executors, trustees, guardians and beneficiaries in People.</p>
      </Panel>
      <Panel
        title="Gifts"
        description="Add specific gifts and allocate the remainder of the estate."
        action={
          <Button
            onClick={() =>
              update({
                gifts: [
                  ...m.gifts,
                  {
                    id: uid(),
                    beneficiary: "",
                    kind: "specific",
                    instruction: "",
                    share: null,
                    condition: "",
                    substitute: "",
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add gift
          </Button>
        }
      >
        <div className="summary-strip">
          <div>
            <span>Residue allocation</span>
            <b>
              {(() => {
                const shares = m.gifts.filter((g) => g.kind === "residue");
                if (!shares.length || shares.some((g) => g.share === null || !Number.isFinite(g.share)))
                  return "Incomplete";
                return Math.round(shares.reduce((n, g) => n + (g.share ?? 0), 0) * 100) / 100 + "%";
              })()}
            </b>
          </div>
        </div>
        {m.gifts.map((g) => {
          const change = (patch: Partial<Gift>) =>
            update({ gifts: editRow(m.gifts, g.id, patch) });
          return (
            <article id={"record-"+g.id} className={"record "+(highlighted===g.id?"highlight-record":"")} key={g.id}>
              <div className="record-head">
                <h3>
                  {g.kind === "residue" ? "Residuary gift" : "Specific gift"}
                </h3>
                <Button
                  variant="danger"
                  onClick={() => update({ gifts: remove(m.gifts, g.id) })}
                >
                  <Trash2 size={15} /> Remove
                </Button>
              </div>
              <div className="fields">
                <label className="field">
                  <span>Beneficiary</span>
                  <select
                    value={g.beneficiary}
                    onChange={(e) => change({ beneficiary: e.target.value })}
                  >
                    <option value="">Select beneficiary</option>
                    {m.people
                      .filter((p) => p.role === "Beneficiary")
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </label>
                <Field
                  label="Gift type"
                  value={g.kind}
                  options={["specific", "residue"]}
                  onChange={(v) => change({ kind: v as Gift["kind"] })}
                />
                <Field
                  label={g.kind==="specific"?"Gift description":"Gift instruction"}
                  value={g.instruction}
                  onChange={(v) => change({ instruction: v })}
                />
                {g.kind === "residue" && (
                  <Field
                    label="Share %"
                    type="number"
                    value={Number.isFinite(g.share) ? (g.share ?? "") : ""}
                    onChange={(v) => {
                      const parsed = v === "" ? null : Number(v);
                      change({ share: parsed !== null && Number.isFinite(parsed) ? parsed : null });
                    }}
                  />
                )}
              </div>
            </article>
          );
        })}
      </Panel>
      </>
    );
  }
  function ledger() {
    return (
      <Panel
        title="Estate accounts ledger"
        description="Record money received and paid, then reconcile against the bank statement."
        action={
          <Button
            onClick={() =>
              update({
                ledger: [
                  ...m.ledger,
                  {
                    id: uid(),
                    description: "",
                    kind: "receipt",
                    pence: null,
                    date: "",
                    evidence: "",
                    account: "",
                    beneficiary: "",
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add transaction
          </Button>
        }
      >
        <div className="panel-tools">
          <button className="btn" onClick={() => ledgerFileRef.current?.click()}><Upload size={16} /> Import ledger</button>
          <input ref={ledgerFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; importFile("ledger", file); }} />
        </div>
        <div className="summary-strip">
          <div>
            <span>Realisation & receipts</span>
            <b>{money(sumPence(r.realisations, r.receipts))}</b>
          </div>
          <div>
            <span>Expenses & distributions</span>
            <b>{money(sumPence(r.expenses, r.distributions))}</b>
          </div>
          <div>
            <span>Book balance</span>
            <b>{money(r.balance)}</b>
          </div>
          <div>
            <span>Difference</span>
            <b className={r.difference === null || r.difference !== 0 ? "error" : ""}>{money(r.difference)}</b>
          </div>
        </div>
        {r.balance===null || r.difference===null ? <p className="hint error">Reconciliation unavailable until all amounts and balances are recorded accurately. Unknown values are not zero.</p> : null}
        <div className="fields">
          <Amount
            label="Opening cash (GBP)"
            pence={m.openingPence}
            onChange={(v) => update({ openingPence: v })}
          />
          <Amount
            label="Statement closing cash (GBP)"
            pence={m.statementPence}
            onChange={(v) => update({ statementPence: v })}
          />
        </div>
        {m.ledger.map((l) => {
          const change = (patch: Partial<Ledger>) =>
            update({ ledger: editRow(m.ledger, l.id, patch) });
          return (
            <article id={"record-"+l.id} key={l.id} className={"record "+(highlighted===l.id?"highlight-record":"")}>
              <div className="record-head">
                <h3>{l.description || "New transaction"}</h3>
                <Button
                  variant="danger"
                  onClick={() => update({ ledger: remove(m.ledger, l.id) })}
                >
                  <Trash2 size={15} /> Remove
                </Button>
              </div>
              <div className="fields">
                <Field
                  label="Description"
                  value={l.description}
                  onChange={(v) => change({ description: v })}
                />
                <Field
                  label="Category"
                  value={l.kind}
                  options={[
                    "realisation",
                    "receipt",
                    "expense",
                    "distribution",
                  ]}
                  onChange={(v) => change({ kind: v as Ledger["kind"] })}
                />
                <Amount
                  label="Amount (GBP)"
                  pence={l.pence}
                  onChange={(v) => change({ pence: v })}
                />
                <Field
                  label="Transaction date"
                  type="date"
                  value={l.date}
                  onChange={(v) => change({ date: v })}
                />
                {evidenceField(l.evidence, (v) => change({ evidence: v }))}
              </div>
            </article>
          );
        })}
        <Button
          onClick={() =>
            download(m.id + "-draft-ledger.csv", ledgerCsv(m), "text/csv")
          }
        >
          <Download size={16} /> Download ledger (.csv)
        </Button>
      </Panel>
    );
  }
  function assist() {
    const suggestions = offlineAssist(m);
    return (
      <Panel
        title="Evidence-linked assistance"
        description="Suggested next steps based on the records you have confirmed."
      >
        {suggestions.map((s, i) => (
          <article key={i} className="record">
            <div className="record-head">
              <h3>{({extraction:"Evidence extract",summary:"Summary",next_action:"Next step",correspondence:"Draft letter"})[s.kind]}</h3>
              <Status type="pending">Draft</Status>
            </div>
            <p className="whitespace-pre-wrap">{s.text}</p>
            {s.citations.map((c, j) => (
              <button
                key={j}
                title={c.quote}
                className="evidence-link"
                onClick={() => openEvidence(c.id)}
              >
                <Files size={14} />
                {m.evidence.find((e) => e.id === c.id)?.title}
              </button>
            ))}
          </article>
        ))}
        {!suggestions.length && (
          <Empty text="Confirm an evidence record to see suggestions." />
        )}
      </Panel>
    );
  }
  function activity() {
    const labelsByKind: Record<Matter["history"][number]["kind"], string> = { created: "Created", edit: "Edited", approval: "Approval recorded", reopen: "Reopened", restore: "Previous edit restored" };
    return (
      <Panel
        title="Activity log"
        description="Revision history recorded in this browser. Not an audit-grade log."
        action={<Button onClick={() => download(m.id + "-activity.csv", historyCsv(m), "text/csv;charset=utf-8")}><Download size={16} /> Download activity CSV</Button>}
      >
        {m.history.length ? [...m.history].reverse().map(h => (
          <article className="activity-entry" key={h.id}>
            <div className="record-head">
              <h3>Revision {h.revision} · {labelsByKind[h.kind] ?? h.kind}</h3>
              <span className="muted">{h.at && Number.isFinite(Date.parse(h.at)) ? new Date(h.at).toLocaleString("en-GB") : "Time not recorded"}</span>
            </div>
            <p>{h.summary}</p>
            {h.changes.length > 0 && <ul className="change-list">{h.changes.map((c, i) => <li key={i}><b>{c.field}</b><span className="change-before">{c.before}</span><span aria-hidden="true">→</span><span className="change-after">{c.after}</span></li>)}</ul>}
          </article>
        )) : <Empty text="No activity recorded for this matter yet." />}
      </Panel>
    );
  }
  function review() {
    return (
      <>
        <Panel
          title="Review findings"
          description="Items to check before signing off the matter."
          action={<Button onClick={()=>download(m.id+"-draft-report.html",exportReport(m),"text/html;charset=utf-8")}><Download size={16}/> Review report (.html)</Button>}
        >

          <div className="review-summary">
            <Status type={blockers.length ? "blocked" : "ready"}>
              {blockers.length} blockers
            </Status>
            <Status type="pending">
              {result.length - blockers.length} advisory findings
            </Status>
          </div>
          <div className="segmented" aria-label="Filter findings">
            {([["all","All findings"],["blockers","Blockers"],["advisory","Advisory"]] as const).map(([v,label])=><button key={v} aria-pressed={reviewFilter===v} onClick={()=>setReviewFilter(v)}>{label}</button>)}
          </div>
          {result.filter(f=>reviewFilter==="all" || (reviewFilter==="blockers" ? f.level==="blocker":f.level==="review")).map((f) => (
            <article className="finding" key={f.id}>
              <Status type={f.level === "blocker" ? "blocked" : "pending"}>
                {f.level === "blocker" ? "Blocker" : "Review"}
              </Status>
              <div>
                <h3>{f.title}</h3>
                <p>{f.detail}</p>
                <button className="text-link" onClick={()=>openFinding(f)}>Open {findingSection(m,f).toLowerCase()} <ArrowRight size={14}/></button>
                {f.refs.map((id) => (
                  <button
                    key={id}
                    className="evidence-link"
                    onClick={() => openEvidence(id)}
                  >
                    <Files size={14} />
                    {m.evidence.find((e) => e.id === id)?.title}
                  </button>
                ))}
                {sources[f.source]?.url && (
                  <a
                    className="source-link"
                    href={sources[f.source].url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {sources[f.source].name} <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </article>
          ))}
          {result.length>0 && !result.some(f=>reviewFilter==="all" || (reviewFilter==="blockers"?f.level==="blocker":f.level==="review")) && <Empty text="No findings in this category."/>}
          {!result.length && (
            <div className="success-box">
              <CheckCircle2 /> No outstanding prototype checks. This is not a
              legal validity determination.
            </div>
          )}
        </Panel>
        <Panel
          title="Practitioner approval"
          description="Record your review of this sample file. Approved revisions are locked until reopened."
        >
          <div className="fields">
            <Field
              label="Reviewer (fictional role)"
              value={reviewer}
              onChange={setReviewer}
            />
            <Field
              label="Review rationale"
              value={reason}
              type="textarea"
              onChange={setReason}
            />
          </div>
          <p className="hint">
            {accepted
              ? "Approved revision is locked. Add a reviewer and rationale, then choose Reopen for edits to make changes."
              : blockers.length
                ? "Complete the outstanding checks before recording approval."
                : "Review any advisory items before recording approval."}
          </p>
          <Button
            variant="primary"
            disabled={
              blockers.length > 0 ||
              !reviewer.trim() ||
              !reason.trim() ||
              accepted
            }
            onClick={() => {
              try {
                const updated = approve(
                  m,
                  reviewer,
                  reason,
                  new Date().toISOString(),
                );
                setMatters((old) =>
                  old.map((x) => (x.id === m.id ? updated : x)),
                );
                setMessage("Demo practitioner approval recorded.");
                setReason("");
              } catch (e) {
                setMessage(String(e));
              }
            }}
          >
            <Check size={16} /> Record demo approval
          </Button>
          {accepted && (
            <div className="reopen-box">
              <h3>Reopen for edits</h3>
              <p className="hint">Revision {m.revision} is approved and locked. Reopening creates a new revision. A new approval will be needed after edits.</p>
              <Button
                onClick={() => {
                  try {
                    const updated = reopen(m, reviewer, reason, new Date().toISOString());
                    setMatters((old) => old.map((x) => (x.id === m.id ? updated : x)));
                    setMessage("Matter reopened as revision " + updated.revision + ". Make edits, then record a new approval.");
                    setReason("");
                  } catch (e) {
                    setMessage(String(e));
                  }
                }}
                disabled={!reviewer.trim() || !reason.trim()}
              >
                <RotateCcw size={16} /> Reopen for edits
              </Button>
            </div>
          )}
          {m.reviews.length > 0 && (
            <div className="history">
              <h3>Review history</h3>
              {m.reviews.map((rv) => (
                <div key={rv.id}>
                  <Status
                    type={rv.revision === m.revision ? "ready" : "neutral"}
                  >
                    {rv.revision === m.revision ? "Current" : "Superseded"}
                  </Status>
                  <b>{rv.reviewer}</b>
                  <span>{new Date(rv.at).toLocaleString("en-GB")}</span>
                  <p>{rv.note}</p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </>
    );
  }
  const Icon = moduleIcons[m.module];
  return (
    <div className="app">
      <a href="#main" className="skip">
        Skip to matter workspace
      </a>
      <aside id="module-navigation" className={"sidebar " + (mobile ? "open" : "")}>
        <div className="brand">
          <div className="brand-mark">
            <Scale size={23} strokeWidth={1.65} />
          </div>
          <div>
            <strong>EstatePilot</strong>
            <span>by CodeCounsel</span>
          </div>
        </div>
        <div className="workspace">
          <b>Private client</b>
          <small>England & Wales</small>
        </div>
        <nav aria-label="Modules">
          <div className="nav-caption">Practice</div>
          <button className={"nav "+(showPortfolio?"active":"")} aria-current={showPortfolio?"page":undefined} onClick={()=>{setShowPortfolio(true);setShowSources(false);setMobile(false);scrollMain();}}><Layers3 size={19}/> Practice overview</button>

          <button
            className={filter === "All" && !showPortfolio && !showSources ? "nav active" : "nav"}
            aria-current={filter==="All"&&!showPortfolio&&!showSources?"page":undefined}
            onClick={() => selectModule("All")}
          >
            <LayoutDashboard size={19} /> All matters{" "}
            <span>{matters.length}</span>
          </button>
          <div className="nav-caption module-caption">Workflows</div>
          {(Object.keys(moduleIcons) as Module[]).map((k) => {
            const I = moduleIcons[k];
            return (
              <button
                key={k}
                className={filter === k && !showPortfolio && !showSources ? "nav active" : "nav"}
                aria-current={filter===k&&!showPortfolio&&!showSources?"page":undefined}
                onClick={() => selectModule(k)}
              >
                <I size={19} />
                {modNames[k]}{" "}
                <span>{matters.filter((x) => x.module === k).length}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <button
            className={"nav "+(showSources?"active":"")}
            aria-current={showSources?"page":undefined}
            onClick={() => {
              setShowPortfolio(false);
              setShowSources(true);
              setMobile(false);
            }}
          >
            <BookOpen size={18} /> Legal sources
          </button>
          <button className="nav" onClick={()=>setResetOpen(true)}>
            <RotateCcw size={18} /> Reset synthetic data
          </button>
          <div className="demo-note" role="status">
            <span className={"dot" + (saveState === "error" ? " warn" : "")} />{" "}
            {saveState === "error"
              ? "Not saved: browser storage unavailable"
              : saveState === "saved"
                ? "Saved in this browser"
                : "Demo workspace"}
            {saveState === "error" && (
              <small>Export a backup before closing. Changes are temporary.</small>
            )}
          </div>
        </div>
      </aside>
      {mobile && (
        <button
          className="overlay"
          aria-label="Close menu"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="body">
        <header className="topbar">
          <button
            className="icon mobile-menu"
            aria-label="Open navigation"
            aria-expanded={mobile}
            aria-controls="module-navigation"
            onClick={() => setMobile(!mobile)}
          >
            <PanelLeft size={23} />
          </button>
          <button className="mobile-matters" onClick={()=>{if(showPortfolio){setShowPortfolio(false);setFilter("All");}requestAnimationFrame(()=>document.querySelector(".matter-list")?.scrollIntoView({block:"start",behavior:"instant"}));}}>Matters</button>
          <div className="crumb">
            <BriefcaseBusiness size={17} /> Private client{" "}
            <ChevronRight size={15} /> {showPortfolio ? "Practice overview" : modNames[m.module]}
          </div>
          <div className="top-actions">
            <span className="fiction">
              <span className="dot" /> Fictional data only
            </span>
            <a
              href="https://github.com/tarunag10/EstatePilot"
              target="_blank"
              rel="noreferrer"
              className="repo-link"
              aria-label="Repository"
            >
              <span className="repo-label">Repository</span> <ArrowUpRight size={15} />
            </a>
          </div>
        </header>
        <div className="content">
          {!showPortfolio && <section className="matter-list" aria-label="Demonstration matters">
            <div className="list-head">
              <div>
                <h2>Matters</h2>
                <p>{listed.length} matters</p>
              </div>
              <button className="icon create-icon" aria-label="New fictional matter" onClick={()=>setCreateOpen(true)}><Plus size={21}/></button>
            </div>
            <label className="search">
              <Search size={17} />
              <input
                ref={searchRef}
                aria-label="Search matters"
                placeholder="Search matters"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label className="status-filter"><span className="sr-only">Filter matters by status</span><select value={matterStatus} onChange={e=>setMatterStatus(e.target.value)}><option value="all">All statuses</option><option value="blocked">Action required</option><option value="ready">Awaiting review</option><option value="approved">Demo approved</option><option value="overdue">Overdue key dates</option><option value="evidence">Missing expected evidence</option></select></label>
            <div className="matter-items" ref={listRef}>
              {listed.map((x) => {
                const I = moduleIcons[x.module];
                const blocks = findings(x).filter(
                  (f) => f.level === "blocker",
                ).length;
                return (
                  <button
                    key={x.id}
                    className={"matter " + (m.id === x.id ? "selected" : "")}
                    onClick={() => switchMatter(x.id)}
                    aria-current={m.id === x.id ? "true" : undefined}
                  >
                    <span className="case-icon"><I size={18} strokeWidth={1.7}/></span>
                    <div className="matter-details">
                      <div className="matter-line"><span className="case-num">{x.id}</span><span className={"case-dot "+(blocks?"red":"green")} aria-hidden="true"/></div>
                      <strong>{x.title}</strong>
                      <small>{x.subtitle}</small>
                      <span className="case-status">{approved(x)?"Approved":blocks?blocks+" blockers":"Ready for review"}</span>
                    </div>
                  </button>
                );
              })}
              {!listed.length && (
                <Empty text="No matching matters." />
              )}
            </div>
          </section>}
          <main id="main" className={"main "+(showPortfolio?"portfolio-main":"")}>
            {showPortfolio ? <Portfolio matters={matters} create={()=>setCreateOpen(true)} exportBackup={downloadBackup} importBackup={importBackup} open={(id,review)=>{setFilter("All");setMatterStatus("all");setQuery("");switchMatter(id);if(review)setTab("Review & approval");}}/> : <>

            <div className="heading">
              <div>
                <div className="eyebrow">
                  <Icon size={16} /> {modNames[m.module]} <span>·</span> {m.id}
                </div>
                <h1>{m.title}</h1>
                <p>{m.description}</p>
              </div>
              <div className="heading-actions">
                <Status
                  type={
                    accepted ? "ready" : blockers.length ? "blocked" : "pending"
                  }
                >
                  {accepted
                    ? "Demo approved"
                    : blockers.length
                      ? "Action required"
                      : "Awaiting approval"}
                </Status>
                <div className="action-toolbar">
                <button className="btn" disabled={!(undo[m.id]?.length)} onClick={restoreEdit}><Undo2 size={16}/> Undo edit{!!undo[m.id]?.length && <span className="undo-count" aria-hidden="true">{undo[m.id].length}</span>}</button>
                <button className="btn" onClick={()=>download(m.id+"-review-brief.txt",reviewBrief(m),"text/plain")}><FileText size={16}/> Review brief</button>
                <button className="btn" onClick={()=>{setCloneTitle(m.title + " (copy)");setCloneOpen(true);}}><Copy size={16}/> Duplicate matter</button>
                <button className="btn danger" disabled={matters.length<=1} title={matters.length<=1?"Keep at least one matter in the demonstration":undefined} onClick={()=>setDeleteOpen(true)}><Trash2 size={16}/> Delete matter</button>
                <Button variant="primary" onClick={()=>{setShowSources(false);setTab("Documents");scrollMain();}}>
                  <FileText size={16} /> Open documents
                </Button></div>
              </div>
            </div>
            <div role="status" className={message || restoreNotice ? "notice" : "sr-only"}>
              {message || restoreNotice}
            </div>
            {accepted && <div className="notice lock-notice"><AlertCircle size={16} /><span>Revision {m.revision} is approved and locked. Reopen it from Review &amp; approval to make further edits.</span></div>}
            {showSources ? (
              <Panel
                title="Legal source register"
                description="Research baseline: 31 December 2026. Re-check current law before use."
                action={
                  <Button onClick={() => setShowSources(false)}>
                    <ArrowLeft size={16} /> Back to matter
                  </Button>
                }
              >
                {Object.entries(sources)
                  .filter(([, s]) => s.url)
                  .map(([id, s]) => (
                    <div key={id} className="source-row">
                      <BookOpen size={19} />
                      <a
                        className="source-link"
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {s.name} <ArrowUpRight size={14} />
                      </a>
                    </div>
                  ))}
              </Panel>
            ) : (
              <>
                <nav className="tabs" aria-label="Matter sections">
                  {tabs.map((v) => (
                    <button
                      key={v}
                      aria-current={tab === v ? "page" : undefined}
                      className={tab === v ? "tab active" : "tab"}
                      onClick={() => {
                        setTab(v);
                        setHighlighted("");
                        setActiveEvidence("");
                        setMessage("");
                        setDraft("");
                      }}
                    >
                      {v === "Overview" ? (
                        <LayoutDashboard size={16} />
                      ) : v === "People" ? (
                        <Users size={16} />
                      ) : v === "Evidence" ? (
                        <Files size={16} />
                      ) : v === "Review & approval" ? (
                        <ClipboardCheck size={16} />
                      ) : v === "Documents" ? (<FileText size={16}/>) : v === "Assist" ? (<FileSearch size={16}/>) : v === "Activity" ? (<History size={16}/>) : v === moduleTab ? (<FolderOpen size={16}/>) : (
                        <Icon size={16} />
                      )}{" "}
                      {v}
                      {v === "Review & approval" && blockers.length > 0 && (
                        <span>{blockers.length}</span>
                      )}
                    </button>
                  ))}
                </nav>
                <div className="tab-content" key={m.id + "-" + tab + "-" + formEpoch}>
                  {tab === "Overview"
                    ? overview()
                    : tab === "People"
                      ? people()
                      : tab === "Evidence"
                        ? evidence()
                        : tab === "Review & approval"
                          ? review()
                          : tab === "Documents"
                            ? <Documents matter={m}/>
                            : tab === "Assist"
                            ? assist()
                            : tab === "Activity"
                            ? activity()
                            : m.module === "LPA"
                              ? signatures()
                              : m.module === "Wills"
                                ? instructions()
                                : m.module === "Accounts"
                                  ? ledger()
                                  : inventory()}
                </div>
              </>
            )}
            </>}
            <footer>
              EstatePilot · Demonstration only · Fictional data only · Changes
              stay in this browser. No submissions or live AI calls.
            </footer>
          </main>
        </div>
      </div>
      {inspected && m.evidence.some(e=>e.id===inspected) && <EvidenceInspector evidence={m.evidence.find(e=>e.id===inspected)!} close={()=>setInspected("")} edit={()=>{const id=inspected;setInspected("");setActiveEvidence(id);setTab("Evidence");setShowSources(false);setTimeout(()=>document.getElementById("evidence-"+id)?.scrollIntoView({block:"center",behavior:"instant"}),80);}}/>}
      {createOpen && <Modal title="New fictional matter" close={()=>setCreateOpen(false)}><p className="hint">Create a blank practice case. Never enter real names or identifying information.</p><form onSubmit={e=>{e.preventDefault(); if(createTitle.trim()) createMatter();}}><div className="fields"><Field label="Fictional matter name" value={createTitle} onChange={setCreateTitle} autoFocus/><label className="field"><span>Workflow template</span><select value={createType} onChange={e=>setCreateType(e.target.value)}>{fixtures.filter((x,i,a)=>a.findIndex(y=>y.module===x.module&&(x.module!=="LPA"||y.lpaType===x.lpaType))===i).map(x=><option key={x.id} value={x.id}>{labels[x.module]}{x.module==="LPA"?" · "+x.lpaType:""}</option>)}</select></label></div><div className="dialog-actions"><button type="button" className="btn" onClick={()=>setCreateOpen(false)}>Cancel</button><button type="submit" className="btn primary" disabled={!createTitle.trim()}>Create fictional matter</button></div></form></Modal>}
      {deleteOpen && <Modal title="Delete fictional matter?" close={()=>setDeleteOpen(false)}><p>Remove <strong>{m.title}</strong> ({m.id}) and its saved edits from this browser? This cannot be undone. Export a backup from Practice overview first if you need a copy.</p><div className="dialog-actions"><button className="btn" onClick={()=>setDeleteOpen(false)}>Cancel</button><button className="btn danger" onClick={deleteMatter}>Delete matter</button></div></Modal>}
      {resetOpen && <Modal title="Reset demonstration?" close={()=>setResetOpen(false)}><p>All current edits, new fictional matters and demo approvals will be discarded. Export any draft you want to keep first.</p><div className="dialog-actions"><button className="btn" onClick={()=>setResetOpen(false)}>Cancel</button><button className="btn danger" onClick={reset}>Reset all fictional data</button></div></Modal>}
      {searchOpen && <Modal title="Search workspace" close={()=>{setSearchOpen(false);setGlobalQuery("");}}>
        <label className="search global-search"><Search size={17}/><input aria-label="Search all matters and records" placeholder="Search matters, people, evidence and records" value={globalQuery} autoFocus data-autofocus onChange={e=>setGlobalQuery(e.target.value)}/></label>
        <p className="hint">Type at least 2 characters. Searches fictional records and findings saved in this browser.</p>
        <div className="search-results">
          {globalResults.map((res,i)=><button key={res.matterId+res.section+res.label+i} className="search-result" onClick={()=>goToResult(res)}><span className="micro-label">{res.matterId} · {res.section}</span><strong>{res.label}</strong><span className="muted">{res.matterTitle} — {res.detail}</span></button>)}
          {globalQuery.trim().length>=2 && !globalResults.length && <Empty text="No matching records."/>}
        </div>
      </Modal>}
      {cloneOpen && <Modal title="Duplicate fictional matter" close={()=>setCloneOpen(false)}><p className="hint">Creates a new fictional copy at revision 0 with no approvals or review history. Records and key dates are copied as a starting point.</p><form onSubmit={e=>{e.preventDefault(); duplicateMatter();}}><div className="fields"><Field label="New matter name" value={cloneTitle} onChange={setCloneTitle} autoFocus/></div><div className="dialog-actions"><button type="button" className="btn" onClick={()=>setCloneOpen(false)}>Cancel</button><button type="submit" className="btn primary" disabled={!cloneTitle.trim()}>Create duplicate</button></div></form></Modal>}
      {chaserOpen && <Modal title="Chaser letters" close={()=>setChaserOpen("")}><div className="letter-preview"><pre>{chaserOpen}</pre></div><div className="dialog-actions"><button className="btn" onClick={()=>setChaserOpen("")}>Close</button><button className="btn primary" onClick={()=>download(m.id+"-chaser-letters.txt",chaserOpen,"text/plain;charset=utf-8")}><Download size={16}/> Download letters (.txt)</button></div></Modal>}
      {importState && <Modal title={importState.title} close={()=>setImportState(null)}><p>{importState.imported ? importState.imported + " record(s) added in a new revision." : "No records were added."}</p>{importState.errors.length>0 && <div><p className="hint">{importState.errors.length} issue(s) found:</p><ul className="import-errors">{importState.errors.map((err,i)=><li key={i}>{err}</li>)}</ul></div>}<p className="hint">{importState.title === "Asset import" ? "CSV header: Description, Holder, Type, Ownership, Share %, Value GBP, Valuation date, Evidence ID. JSON records use label, holder, liability, ownership, sharePct, pence, date and evidence." : "CSV header: Description, Type, Date, Amount GBP, Evidence, Account, Beneficiary. JSON records use description, kind, date, pence, evidence, account and beneficiary."}</p><div className="dialog-actions"><button className="btn primary" onClick={()=>setImportState(null)}>Close</button></div></Modal>}
    </div>
  );
}
export default App;
