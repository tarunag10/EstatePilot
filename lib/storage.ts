import type {
  Asset,
  Check,
  Evidence,
  Gift,
  Ledger,
  Matter,
  Module,
  Person,
  Review,
  Signer,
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
  "expense",
  "distribution",
];
const GIFT_KINDS: Gift["kind"][] = ["specific", "residue"];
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

function sanitizeAsset(item: Record<string, unknown>, id: string): Asset {
  return {
    id,
    label: text(item.label, "", 300),
    holder: text(item.holder, "", 300),
    ownership: choice(item.ownership, OWNERSHIPS, "unknown"),
    pence: pence(item.pence),
    date: date(item.date),
    evidence: text(item.evidence, "", 120),
    liability: flag(item.liability),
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
    taxRoute: choice(value.taxRoute, TAX_ROUTES, "unreviewed"),
    hmrcCode: text(value.hmrcCode, "", 120),
    assets: uniqueIds(rows(value.assets), sanitizeAsset),
    lpaType: choice(value.lpaType, LPA_TYPES, "LP1F"),
    signers: uniqueIds(rows(value.signers), sanitizeSigner),
    pages: uniqueIds(rows(value.pages), sanitizeCheck),
    sameDayConfirmed: flag(value.sameDayConfirmed),
    notification: choice(value.notification, NOTIFICATIONS, "unreviewed"),
    notificationDate: date(value.notificationDate),
    notificationEvidence: text(value.notificationEvidence, "", 120),
    notificationOrderConfirmed: flag(value.notificationOrderConfirmed),
    registration: choice(value.registration, REGISTRATIONS, "not submitted"),
    registrationRef: text(value.registrationRef, "", 200),
    checks: uniqueIds(rows(value.checks), sanitizeCheck),
    gifts: uniqueIds(rows(value.gifts), sanitizeGift),
    willInstructions: sanitizeWillInstructions(value.willInstructions),
    ledger: uniqueIds(rows(value.ledger), sanitizeLedger),
    openingPence: pence(value.openingPence),
    statementPence: pence(value.statementPence),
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
