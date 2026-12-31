import type {
  Asset,
  BalanceRecord,
  Check,
  Deadline,
  Distribution,
  Evidence,
  Gift,
  HistoryEntry,
  Ledger,
  Lp3Entry,
  Matter,
  Module,
  Person,
  Review,
  Signer,
  TrusteeEvent,
  ValuationRecord,
  WillInstructions,
} from "./domain.ts";
import { blankWillInstructions, validAmount, validDate } from "./domain.ts";

// The public demo keeps fictional work in this browser only. Nothing is sent
// to a server. Stored data is untrusted input and is validated before use.
export const STORAGE_KEY = "estatepilot.workspace.v1";
export const STORAGE_VERSION = 1;
export const MAX_STORED_MATTERS = 200;
export const MAX_ROWS_PER_LIST = 500;
export type StoredWorkspace = { matters: Matter[]; selected: string };

const MODULES: Module[] = ["Probate", "LPA", "Wills", "Accounts", "Trusts"];
const ADMIN_STAGES: Matter["administrationStage"][] = [
  "Intake",
  "Evidence gathering",
  "Grant preparation",
  "Grant recorded",
  "Asset realisation",
  "Debts and tax",
  "Distribution",
  "Final accounts",
];
const PROBATE_ROUTES: Matter["probateRoute"][] = ["testate", "intestate", "unknown"];
const TAX_ROUTES: Matter["taxRoute"][] = [
  "unreviewed",
  "excepted (reviewed)",
  "full account (reviewed)",
];
const LPA_TYPES: Matter["lpaType"][] = ["LP1F", "LP1H"];
const NOTIFICATIONS: Matter["notification"][] = [
  "unreviewed",
  "not required",
  "notified",
];
const REGISTRATIONS: Matter["registration"][] = [
  "not submitted",
  "submitted",
  "registered",
];
const SIGNER_ROLES: Signer["role"][] = [
  "donor",
  "certificate provider",
  "attorney",
  "replacement attorney",
  "section 5",
  "continuation",
  "applicant",
];
const OWNERSHIPS: Asset["ownership"][] = [
  "sole",
  "joint tenants",
  "tenants in common",
  "unknown",
];
const LEDGER_KINDS: Ledger["kind"][] = [
  "realisation",
  "receipt",
  "income",
  "expense",
  "tax",
  "distribution",
];
const GIFT_KINDS: Gift["kind"][] = ["specific", "residue", "trust"];
const GRANT_ROUTES: Matter["grantRoute"][] = [
  "not confirmed",
  "probate of will",
  "letters of administration",
  "letters of administration with will annexed",
  "renunciation or other (review)",
];
const APPOINTMENT_METHODS: Matter["appointmentMethod"][] = [
  "jointly",
  "jointly and severally",
  "not recorded",
];
const TRS_STATUSES: Matter["trsStatus"][] = [
  "unreviewed",
  "not registerable (reviewed)",
  "registered",
  "update required",
];
const DISTRIBUTION_STATUSES: Distribution["status"][] = ["planned", "paid", "held"];
const TRUSTEE_EVENTS: TrusteeEvent["event"][] = ["appointed", "retired"];
const HISTORY_KINDS: HistoryEntry["kind"][] = ["edit", "approval", "restore", "reopen", "created"];
const REVOCATIONS: WillInstructions["revocation"][] = [
  "unreviewed",
  "revoke previous",
  "retain / review",
];
const EVIDENCE_KINDS = [
  "Death certificate",
  "Will",
  "Valuation",
  "LPA pack",
  "Review note",
  "Statement",
  "Trust deed",
];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, fallback = "", max = 20000) =>
  typeof v === "string" ? v.slice(0, max) : fallback;
const flag = (v: unknown, fallback = false) =>
  typeof v === "boolean" ? v : fallback;
const integer = (v: unknown, fallback = 0) =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= 1_000_000
    ? v
    : fallback;
const pence = (v: unknown): number | null =>
  typeof v === "number" && validAmount(v) ? v : null;
const date = (v: unknown) => {
  const value = text(v, "", 10);
  return validDate(value) ? value : "";
};
const choice = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === "string" && allowed.includes(v as T) ? (v as T) : fallback;
const rows = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter(isRecord).slice(0, MAX_ROWS_PER_LIST) : [];

// Restore one validated row id per record so React keys and evidence links stay
// usable even when stored data is damaged or duplicated.
function uniqueIds<T extends { id: string }>(
  raw: Record<string, unknown>[],
  build: (item: Record<string, unknown>, id: string) => T,
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  raw.forEach((item, index) => {
    let id = text(item.id, "", 80).trim() || "item-" + index;
    let suffix = 1;
    while (seen.has(id)) id = "item-" + index + "-" + suffix++;
    seen.add(id);
    out.push(build(item, id));
  });
  return out;
}

function sanitizePerson(item: Record<string, unknown>, id: string): Person {
  return {
    id,
    name: text(item.name, "", 200),
    role: text(item.role, "", 120),
    relationship: text(item.relationship, "", 120),
    address: text(item.address, "", 500),
  };
}

function sanitizeEvidence(item: Record<string, unknown>, id: string): Evidence {
  return {
    id,
    title: text(item.title, "", 300),
    kind: choice(item.kind, EVIDENCE_KINDS, "Review note"),
    date: date(item.date),
    excerpt: text(item.excerpt, "", 20000),
    confirmed: flag(item.confirmed),
  };
}

function sanitizeValuation(item: Record<string, unknown>, id: string): ValuationRecord {
  return {
    id,
    date: date(item.date),
    pence: pence(item.pence),
    note: text(item.note, "", 1000),
  };
}
function sanitizeAsset(item: Record<string, unknown>, id: string): Asset {
  const share = item.sharePct;
  return {
    id,
    label: text(item.label, "", 300),
    holder: text(item.holder, "", 300),
    ownership: choice(item.ownership, OWNERSHIPS, "unknown"),
    sharePct: typeof share === "number" && Number.isFinite(share) ? share : null,
    pence: pence(item.pence),
    date: date(item.date),
    evidence: text(item.evidence, "", 120),
    liability: flag(item.liability),
    history: uniqueIds(rows(item.history), sanitizeValuation),
  };
}

function sanitizeSigner(item: Record<string, unknown>, id: string): Signer {
  return {
    id,
    name: text(item.name, "", 200),
    role: choice(item.role, SIGNER_ROLES, "attorney"),
    date: date(item.date),
    witness: text(item.witness, "", 200),
    witnessAddress: text(item.witnessAddress, "", 500),
    evidence: text(item.evidence, "", 120),
  };
}

function sanitizeCheck(item: Record<string, unknown>, id: string): Check {
  return {
    id,
    label: text(item.label, "", 500),
    done: flag(item.done),
    evidence: text(item.evidence, "", 120),
  };
}

function sanitizeGift(item: Record<string, unknown>, id: string): Gift {
  const share = item.share;
  return {
    id,
    beneficiary: text(item.beneficiary, "", 120),
    kind: choice(item.kind, GIFT_KINDS, "specific"),
    instruction: text(item.instruction, "", 4000),
    share:
      typeof share === "number" && Number.isFinite(share) ? share : null,
    condition: text(item.condition, "", 2000),
    substitute: text(item.substitute, "", 2000),
  };
}

function sanitizeLedger(item: Record<string, unknown>, id: string): Ledger {
  return {
    id,
    description: text(item.description, "", 500),
    kind: choice(item.kind, LEDGER_KINDS, "receipt"),
    pence: pence(item.pence),
    date: date(item.date),
    evidence: text(item.evidence, "", 120),
    account: text(item.account, "", 200),
    beneficiary: text(item.beneficiary, "", 200),
  };
}

function sanitizeDistribution(item: Record<string, unknown>, id: string): Distribution {
  return {
    id,
    beneficiary: text(item.beneficiary, "", 200),
    entitlement: text(item.entitlement, "", 500),
    status: choice(item.status, DISTRIBUTION_STATUSES, "planned"),
    note: text(item.note, "", 1000),
  };
}
function sanitizeDeadline(item: Record<string, unknown>, id: string): Deadline {
  return {
    id,
    title: text(item.title, "", 300),
    dueDate: date(item.dueDate),
    done: flag(item.done),
    note: text(item.note, "", 1000),
  };
}
function sanitizeBalance(item: Record<string, unknown>, id: string): BalanceRecord {
  return {
    id,
    date: date(item.date),
    balancePence: pence(item.balancePence),
    note: text(item.note, "", 1000),
  };
}
function sanitizeTrusteeEvent(item: Record<string, unknown>, id: string): TrusteeEvent {
  return {
    id,
    name: text(item.name, "", 200),
    event: choice(item.event, TRUSTEE_EVENTS, "appointed"),
    date: date(item.date),
    note: text(item.note, "", 1000),
  };
}
function sanitizeLp3(item: Record<string, unknown>, id: string): Lp3Entry {
  return {
    id,
    recipient: text(item.recipient, "", 200),
    date: date(item.date),
    method: text(item.method, "", 120),
    note: text(item.note, "", 1000),
  };
}
function sanitizeHistory(item: Record<string, unknown>, id: string): HistoryEntry {
  return {
    id,
    revision: integer(item.revision),
    at: text(item.at, "", 40),
    kind: choice(item.kind, HISTORY_KINDS, "edit"),
    summary: text(item.summary, "", 500),
    changes: rows(item.changes).slice(0, 30).map((change) => ({
      field: text(change.field, "", 200),
      before: text(change.before, "", 300),
      after: text(change.after, "", 300),
    })),
  };
}

function sanitizeReview(item: Record<string, unknown>, id: string): Review {
  return {
    id,
    reviewer: text(item.reviewer, "", 200),
    at: text(item.at, "", 40),
    note: text(item.note, "", 4000),
    revision: integer(item.revision),
  };
}

function sanitizeWillInstructions(value: unknown): WillInstructions {
  const fallback = blankWillInstructions();
  if (!isRecord(value)) return fallback;
  return {
    revocation: choice(value.revocation, REVOCATIONS, "unreviewed"),
    fallback: text(value.fallback, "", 4000),
    guardian: text(value.guardian, "", 4000),
    additional: text(value.additional, "", 4000),
    willSearch: text(value.willSearch, "", 4000),
    capacityNotes: text(value.capacityNotes, "", 4000),
    executionDate: date(value.executionDate),
    witness1: text(value.witness1, "", 200),
    witness2: text(value.witness2, "", 200),
  };
}

export function sanitizeMatter(value: unknown): Matter | null {
  if (!isRecord(value)) return null;
  const id = text(value.id, "", 40).trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return null;
  if (typeof value.module !== "string" || !MODULES.includes(value.module as Module))
    return null;
  const mod = value.module as Module;
  return {
    id,
    title: text(value.title, "", 300),
    module: mod,
    subtitle: text(value.subtitle, "", 300),
    description: text(value.description, "", 1000),
    people: uniqueIds(rows(value.people), sanitizePerson),
    evidence: uniqueIds(rows(value.evidence), sanitizeEvidence),
    deceased: text(value.deceased, "", 300),
    deathDate: date(value.deathDate),
    administrationStage: choice(value.administrationStage, ADMIN_STAGES, "Intake"),
    probateRoute: choice(value.probateRoute, PROBATE_ROUTES, "unknown"),
    grantRoute: choice(value.grantRoute, GRANT_ROUTES, "not confirmed"),
    grantDate: date(value.grantDate),
    taxRoute: choice(value.taxRoute, TAX_ROUTES, "unreviewed"),
    hmrcCode: text(value.hmrcCode, "", 120),
    assets: uniqueIds(rows(value.assets), sanitizeAsset),
    distributions: uniqueIds(rows(value.distributions), sanitizeDistribution),
    lpaType: choice(value.lpaType, LPA_TYPES, "LP1F"),
    formVersion: text(value.formVersion, "", 120),
    appointmentMethod: choice(value.appointmentMethod, APPOINTMENT_METHODS, "not recorded"),
    continuationSheets: integer(value.continuationSheets),
    signers: uniqueIds(rows(value.signers), sanitizeSigner),
    pages: uniqueIds(rows(value.pages), sanitizeCheck),
    sameDayConfirmed: flag(value.sameDayConfirmed),
    notification: choice(value.notification, NOTIFICATIONS, "unreviewed"),
    notificationDate: date(value.notificationDate),
    notificationEvidence: text(value.notificationEvidence, "", 120),
    notificationOrderConfirmed: flag(value.notificationOrderConfirmed),
    lp3Log: uniqueIds(rows(value.lp3Log), sanitizeLp3),
    registration: choice(value.registration, REGISTRATIONS, "not submitted"),
    registrationRef: text(value.registrationRef, "", 200),
    checks: uniqueIds(rows(value.checks), sanitizeCheck),
    gifts: uniqueIds(rows(value.gifts), sanitizeGift),
    willInstructions: sanitizeWillInstructions(value.willInstructions),
    ledger: uniqueIds(rows(value.ledger), sanitizeLedger),
    openingPence: pence(value.openingPence),
    statementPence: pence(value.statementPence),
    reservePence: pence(value.reservePence),
    balanceHistory: uniqueIds(rows(value.balanceHistory), sanitizeBalance),
    trusteeEvents: uniqueIds(rows(value.trusteeEvents), sanitizeTrusteeEvent),
    trustTerms: text(value.trustTerms, "", 8000),
    beneficiaryClasses: text(value.beneficiaryClasses, "", 4000),
    trsStatus: choice(value.trsStatus, TRS_STATUSES, "unreviewed"),
    trsRef: text(value.trsRef, "", 200),
    reviewDate: date(value.reviewDate),
    deadlines: uniqueIds(rows(value.deadlines), sanitizeDeadline),
    history: uniqueIds(rows(value.history), sanitizeHistory),
    notes: text(value.notes, "", 20000),
    revision: integer(value.revision),
    reviews: uniqueIds(rows(value.reviews), sanitizeReview),
  };
}

export function serializeWorkspace(matters: Matter[], selected: string): string {
  return JSON.stringify({
    version: STORAGE_VERSION,
    savedAt: new Date().toISOString(),
    fictional: true,
    selected,
    matters,
  });
}

export function parseStoredWorkspace(raw: string | null): StoredWorkspace | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (
    !isRecord(parsed) ||
    parsed.version !== STORAGE_VERSION ||
    !Array.isArray(parsed.matters)
  )
    return null;
  const seen = new Set<string>();
  const matters: Matter[] = [];
  for (const item of parsed.matters.slice(0, MAX_STORED_MATTERS)) {
    const matter = sanitizeMatter(item);
    if (!matter || seen.has(matter.id)) continue;
    seen.add(matter.id);
    matters.push(matter);
  }
  if (!matters.length) return null;
  const selected =
    typeof parsed.selected === "string" &&
    matters.some((matter) => matter.id === parsed.selected)
      ? parsed.selected
      : matters[0].id;
  return { matters, selected };
}
