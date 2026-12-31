"use client";
import { useState, type ReactNode } from "react";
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
  X,
  Check,
  CircleDot,
  Scale,
} from "lucide-react";
import { fixtures } from "../lib/fixtures";
import { offlineAssist } from "../lib/assistant";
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
  findings,
  totals,
  reconcile,
  money,
  parsePence,
  revise,
  approve,
  approved,
  draftLetter,
  exportMatter,
  ledgerCsv,
  sources,
  validDate,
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
}: {
  label: string;
  value: string | number;
  onChange?: (s: string) => void;
  type?: string;
  options?: string[];
  readOnly?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select value={value} onChange={(e) => onChange?.(e.target.value)}>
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
          rows={3}
        />
      ) : (
        <input
          type={type === "money" ? "text" : type}
          inputMode={type === "money" ? "decimal" : undefined}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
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
  const valid = input === "" || parsePence(input) !== null;
  return (
    <label className="field">
      <span>{label}</span>
      <input
        inputMode="decimal"
        value={input}
        aria-invalid={!valid}
        onChange={(e) => {
          setInput(e.target.value);
          onChange(parsePence(e.target.value));
        }}
        placeholder="Unknown"
      />
      {!valid && (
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
function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  const m = matters.find((x) => x.id === selected) ?? matters[0];
  const result = findings(m);
  const blockers = result.filter((x) => x.level === "blocker");
  const accepted = approved(m);
  const t = totals(m);
  const r = reconcile(m);
  const update = (patch: Partial<Matter>) => {
    setMatters((old) => old.map((x) => (x.id === m.id ? revise(x, patch) : x)));
    setMessage("");
  };
  const switchMatter = (id: string) => {
    setSelected(id);
    setTab("Overview");
    setReason("");
    setMessage("");
    setDraft("");
    setMobile(false);
    setShowSources(false);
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
    "Assist",
    "Review & approval",
  ];
  const listed = matters.filter(
    (x) =>
      (filter === "All" || x.module === filter) &&
      [x.title, x.id, x.subtitle]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const selectModule = (module: Module | "All") => {
    setFilter(module);
    setQuery("");
    if (module !== "All" && m.module !== module) {
      const next = matters.find((x) => x.module === module);
      if (next) switchMatter(next.id);
    }
  };
  const reset = () => {
    setMatters(copySeed());
    switchMatter("EP-003");
    setFilter("All");
    setQuery("");
    setMessage("Fictional demo reset.");
  };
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
        description="Recorded amounts only. Confirm value at the date of death and link evidence; joint ownership requires separate review."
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
                    pence: null,
                    date: "",
                    evidence: "",
                    liability: false,
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add item
          </Button>
        }
      >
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
            <article className="record" key={a.id}>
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
        {draft && (
          <section className="draft">
            <div className="record-head">
              <h3>Correspondence draft</h3>
              <button
                className="icon"
                aria-label="Close draft"
                onClick={() => setDraft("")}
              >
                <X size={18} />
              </button>
            </div>
            <pre>{draft}</pre>
            <Button
              onClick={() => download(m.id + "-draft.txt", draft, "text/plain")}
            >
              <Download size={16} /> Download draft
            </Button>
          </section>
        )}
      </Panel>
    );
  }
  function overview() {
    return (
      <>
        <div className="metrics">
          <Metric
            label="Review status"
            value={
              accepted
                ? "Approved"
                : blockers.length
                  ? "Action required"
                  : "Awaiting review"
            }
            sub={
              accepted
                ? "Demo approval recorded"
                : "Practitioner sign-off required"
            }
            style={blockers.length ? "attention" : ""}
          />
          <Metric
            label="Open blockers"
            value={blockers.length}
            sub={result.length + " total findings"}
          />
          <Metric
            label="Evidence records"
            value={
              m.evidence.filter((e) => e.confirmed).length +
              "/" +
              m.evidence.length
            }
            sub="Confirmed in this fictional file"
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
                : "Current matter snapshot"
            }
          />
        </div>
        <div className="overview-grid">
          <Panel
            title="Matter intake"
            description="Structured case details"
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
          <Panel
            title="Next actions"
            description="Deterministic findings; prioritised for human review"
          >
            <div className="actionlist">
              {result.slice(0, 5).map((f) => (
                <div key={f.id} className="action-item">
                  <div className={"action-icon " + f.level}>
                    <AlertCircle size={18} />
                  </div>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.detail}</p>
                  </div>
                </div>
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
        </div>
        <Panel
          title="Workflow checkpoints"
          description="Record review against actual fictional evidence, then complete the approval step."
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
        description="Role-specific records. All names and addresses must be fictional."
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
            <article key={p.id} className="record">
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
    return (
      <Panel
        title="Evidence register"
        description="Synthetic extracts, not authentic documents. Confirmation is manually recorded."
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
            <article key={e.id} className="record">
              <div className="record-head">
                <h3>
                  <Files size={17} /> {e.title || "New synthetic record"}
                </h3>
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
                    checked={e.confirmed}
                    onChange={(v) => change({ confirmed: v.target.checked })}
                  />{" "}
                  Confirm extract against fictional source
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
    );
  }
  function signatures() {
    return (
      <>
        <Panel
          title="Signing sequence"
          description="Dates are checked against the LP12 order. Equal dates require confirmation of actual sequence, not invented timestamps."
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
              <article className="record" key={s.id}>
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
          description="Human-confirmed section checklist; not OCR or a complete form parser."
        >
          {checklist(m.pages, (v) => update({ pages: v }))}
        </Panel>
      </>
    );
  }
  function instructions() {
    return (
      <Panel
        title="Drafting instructions"
        description="Structured gifts and residue instructions. No executable will is produced."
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
              {m.gifts
                .filter((g) => g.kind === "residue")
                .reduce((n, g) => n + (g.share ?? 0), 0)}
              %
            </b>
          </div>
        </div>
        {m.gifts.map((g) => {
          const change = (patch: Partial<Gift>) =>
            update({ gifts: editRow(m.gifts, g.id, patch) });
          return (
            <article className="record" key={g.id}>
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
                  label="Instruction"
                  value={g.instruction}
                  onChange={(v) => change({ instruction: v })}
                />
                {g.kind === "residue" && (
                  <Field
                    label="Share %"
                    type="number"
                    value={g.share ?? ""}
                    onChange={(v) =>
                      change({ share: v === "" ? null : Number(v) })
                    }
                  />
                )}
              </div>
            </article>
          );
        })}
      </Panel>
    );
  }
  function ledger() {
    return (
      <Panel
        title="Estate accounts ledger"
        description="Exact pence arithmetic. Reconcile recorded cash against a statement."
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
                    pence: 0,
                    date: "",
                    evidence: "",
                  },
                ],
              })
            }
          >
            <Plus size={16} /> Add transaction
          </Button>
        }
      >
        <div className="summary-strip">
          <div>
            <span>Realisation & receipts</span>
            <b>{money(r.realisations + r.receipts)}</b>
          </div>
          <div>
            <span>Expenses & distributions</span>
            <b>{money(r.expenses + r.distributions)}</b>
          </div>
          <div>
            <span>Book balance</span>
            <b>{money(r.balance)}</b>
          </div>
          <div>
            <span>Difference</span>
            <b className={r.difference ? "error" : ""}>{money(r.difference)}</b>
          </div>
        </div>
        <div className="fields">
          <Amount
            label="Opening cash (GBP)"
            pence={m.openingPence}
            onChange={(v) => update({ openingPence: v ?? -1 })}
          />
          <Amount
            label="Statement closing cash (GBP)"
            pence={m.statementPence}
            onChange={(v) => update({ statementPence: v ?? -1 })}
          />
        </div>
        {m.ledger.map((l) => {
          const change = (patch: Partial<Ledger>) =>
            update({ ledger: editRow(m.ledger, l.id, patch) });
          return (
            <article key={l.id} className="record">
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
                  onChange={(v) => change({ pence: v ?? -1 })}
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
          <Download size={16} /> Draft ledger CSV
        </Button>
      </Panel>
    );
  }
  function assist() {
    const suggestions = offlineAssist(m);
    return (
      <Panel
        title="Evidence-linked assistance"
        description="Offline, deterministic preview. These are draft extracts and proposed actions; human review is required. No model call is made."
      >
        {suggestions.map((s, i) => (
          <article key={i} className="record">
            <div className="record-head">
              <h3>{s.kind.replaceAll("_", " ")}</h3>
              <Status type="pending">Draft</Status>
            </div>
            <p className="whitespace-pre-wrap">{s.text}</p>
            {s.citations.map((c, j) => (
              <button
                key={j}
                title={c.quote}
                className="evidence-link"
                onClick={() => setTab("Evidence")}
              >
                <Files size={14} />
                {m.evidence.find((e) => e.id === c.id)?.title}
              </button>
            ))}
          </article>
        ))}
        {!suggestions.length && (
          <Empty text="Confirm synthetic evidence to generate suggestions." />
        )}
      </Panel>
    );
  }
  function review() {
    return (
      <>
        <Panel
          title="Readiness findings"
          description="Computed from current records. Source links are official guidance, not automated legal conclusions."
        >
          <div className="review-summary">
            <Status type={blockers.length ? "blocked" : "ready"}>
              {blockers.length} blockers
            </Status>
            <Status type="pending">
              {result.length - blockers.length} advisory findings
            </Status>
          </div>
          {result.map((f) => (
            <article className="finding" key={f.id}>
              <Status type={f.level === "blocker" ? "blocked" : "pending"}>
                {f.level === "blocker" ? "Blocker" : "Review"}
              </Status>
              <div>
                <h3>{f.title}</h3>
                <p>{f.detail}</p>
                {f.refs.map((id) => (
                  <button
                    key={id}
                    className="evidence-link"
                    onClick={() => setTab("Evidence")}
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
          {!result.length && (
            <div className="success-box">
              <CheckCircle2 /> No outstanding prototype checks. This is not a
              legal validity determination.
            </div>
          )}
        </Panel>
        <Panel
          title="Practitioner approval"
          description="Approval is a fictional demonstration of human sign-off. Any edit invalidates current approval."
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
            {blockers.length
              ? "Resolve all blockers to enable approval."
              : "Review advisory findings and confirm independent professional judgement."}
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
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <div className="brand">
          <div className="brand-mark">
            <Scale size={25} />
          </div>
          <div>
            <strong>EstatePilot</strong>
            <span>by CodeCounsel</span>
          </div>
        </div>
        <div className="workspace">
          <span>WORKSPACE</span>
          <b>Private client</b>
          <small>England & Wales</small>
        </div>
        <nav aria-label="Modules">
          <button
            className={filter === "All" ? "nav active" : "nav"}
            onClick={() => selectModule("All")}
          >
            <LayoutDashboard size={19} /> All matters{" "}
            <span>{matters.length}</span>
          </button>
          {(Object.keys(moduleIcons) as Module[]).map((k) => {
            const I = moduleIcons[k];
            return (
              <button
                key={k}
                className={filter === k ? "nav active" : "nav"}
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
            className="nav"
            onClick={() => {
              setShowSources(true);
              setMobile(false);
            }}
          >
            <BookOpen size={18} /> Legal sources
          </button>
          <button className="nav" onClick={reset}>
            <RotateCcw size={18} /> Reset synthetic data
          </button>
          <div className="demo-note">
            <span className="dot" /> Research demonstration
            <br />
            <small>No real client data</small>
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
            onClick={() => setMobile(!mobile)}
          >
            <PanelLeft size={23} />
          </button>
          <div className="crumb">
            <BriefcaseBusiness size={17} /> Private client{" "}
            <ChevronRight size={15} /> {modNames[m.module]}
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
            >
              Repository <ArrowUpRight size={15} />
            </a>
          </div>
        </header>
        <div className="content">
          <section className="matter-list" aria-label="Demonstration matters">
            <div className="list-head">
              <div>
                <h2>Matters</h2>
                <p>{listed.length} fictional scenarios</p>
              </div>
              <FolderOpen size={23} />
            </div>
            <label className="search">
              <Search size={17} />
              <input
                aria-label="Search matters"
                placeholder="Search matters"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="matter-items">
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
                    <div className="matter-line">
                      <span className="case-icon">
                        <I size={16} />
                      </span>
                      <span className="case-num">{x.id}</span>
                      <span
                        className={"case-dot " + (blocks ? "red" : "green")}
                      />
                    </div>
                    <strong>{x.title}</strong>
                    <small>{x.subtitle}</small>
                    <span className="case-status">
                      {approved(x)
                        ? "Approved"
                        : blocks
                          ? blocks + " blockers"
                          : "Ready for review"}
                    </span>
                  </button>
                );
              })}
              {!listed.length && (
                <Empty text="No matching fictional scenarios." />
              )}
            </div>
          </section>
          <main id="main" className="main">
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
                <Button
                  onClick={() =>
                    download(
                      m.id + "-draft-matter.json",
                      exportMatter(m),
                      "application/json",
                    )
                  }
                >
                  <Download size={16} /> Export draft
                </Button>
              </div>
            </div>
            <div role="status" className={message ? "notice" : "sr-only"}>
              {message}
            </div>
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
                      ) : (
                        <Icon size={16} />
                      )}{" "}
                      {v}
                      {v === "Review & approval" && blockers.length > 0 && (
                        <span>{blockers.length}</span>
                      )}
                    </button>
                  ))}
                </nav>
                <div className="tab-content" key={m.id + "-" + tab}>
                  {tab === "Overview"
                    ? overview()
                    : tab === "People"
                      ? people()
                      : tab === "Evidence"
                        ? evidence()
                        : tab === "Review & approval"
                          ? review()
                          : tab === "Assist"
                            ? assist()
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
            <footer>
              EstatePilot · Research prototype · Not a legally validated
              production application. Session changes are temporary. No
              submissions or live AI calls.
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
export default App;
