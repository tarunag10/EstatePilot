# EstatePilot build contract (January 2027)

This file fixes the exact module interfaces used by the January 2027 practice-pack build. Every
module below is **pure, offline, deterministic and typed**. No module performs network calls,
reads credentials, or stores client data. All legal facts carry a `checkedOn` date and a status;
anything not confirmed against a primary source on that date is marked `unverified` or `indexed`
and must not state a number.

## Rules for every contributor

- TypeScript strict, ESM, Node 24+/26 test runner: `node --experimental-strip-types --test tests/*.test.ts`.
- Relative imports must include the `.ts` extension (`import { x } from "./forms.ts"`).
- Use `import type` for type-only imports. No enums, namespaces, decorators or `any`.
- British English. Neutral, non-promotional product copy. No "AI will decide", no legal advice claims.
- Do not edit `package.json`, `README.md`, `CHANGELOG.md`, `lib/domain.ts`, `lib/storage.ts`,
  `lib/fixtures.ts`, `app/*`, `tests/domain.test.ts` or any existing test file. Create only the
  files assigned to you. One new test file per module: `tests/<module>.test.ts`.
- No real client data, no real names, no official form facsimiles, no scraped form text. Record
  form titles, official page URLs, preparation checklists and procedural notes only.
- Every fact you assert must have been read from a fetched official page during this build
  (gov.uk, legislation.gov.uk, hmctsformfinder, hmrc, gov.uk/government/publications, etc.).
  Record `checkedOn` as `2027-01-01` only when you actually fetched that page.
- Never invent a fee, threshold, deadline or form code. If unsure, omit the number and mark
  `status: "unverified"`.

## 1. `lib/forms.ts` — official form library

```ts
import type { Module } from "./domain.ts";

export type FormArea = "Probate" | "IHT" | "LPA" | "Court of Protection" | "Trusts" | "Wills" | "Estate accounts";
export type FormStatus = "verified" | "indexed" | "unverified";
export type OfficialForm = {
  id: string;                 // form code, e.g. "PA1P", "IHT400", "LP1F"
  title: string;              // official title, short
  area: FormArea;
  provider: string;           // "HMCTS" | "HMRC" | "OPG" | "Ministry of Justice" | "GOV.UK"
  url: string;                // official landing/publication page
  usedWhen: string;           // one or two sentences, factual
  channel: string;            // e.g. "HMCTS MyHMCTS (online)", "HMCTS paper", "HMRC online", "OPG online/paper"
  keyPoints: string[];        // preparation checklist (3-6 items), never a field-by-field facsimile
  companions: string[];       // related form ids (may be empty)
  status: FormStatus;
  checkedOn: string;          // ISO date
  notes?: string;
};

export const FORMS: OfficialForm[];
export const formById: (id: string) => OfficialForm | undefined;
export function formsForModule(module: Module): OfficialForm[];
export function formSearch(query: string): OfficialForm[];   // case-insensitive over id/title/area/usedWhen
export const FORM_AREAS: FormArea[];
```

Coverage target (verify each against the official provider page): probate application forms (PA1P,
PA1A, PA1P/PA1A online route, PA15 renunciation, PA16?, PA17?, PA2?, PA1P guidance), IHT reporting
(IHT400, IHT205, IHT207, IHT400 Calculation, IHT421, IHT435–IHT438, IHT405, IHT407, IHT408, IHT409,
IHT411–IHT420 as applicable, IHT100/IHT100a for trusts), LPA (LP1F, LP1H, LP3, LP12, LP10?, LP1C?,
LP2?), Court of Protection (COP1, COP1A, COP3, COP4?, COP44?, COP24?), trusts (TRS registration,
IHT100 series), wills (no prescribed form — record the statutory requirements reference instead, e.g.
Wills Act 1837 s9 guidance page), estate accounts (no prescribed form — STEP/ICAEW guidance reference).
Aim for 45–70 entries. Where a form has been withdrawn or replaced, say so in `notes` and use
`status: "indexed"`.

## 2. `lib/authorities.ts` — authority and source register

```ts
import type { Module } from "./domain.ts";

export type AuthorityKind =
  | "statute" | "statutory-instrument" | "court-rule" | "practice-direction"
  | "guidance" | "regulator" | "form" | "professional";

export type Authority = {
  id: string;            // short slug, e.g. "wa1837-s9"
  title: string;
  kind: AuthorityKind;
  issuer: string;        // "Parliament", "HMCTS", "HMRC", "OPG", "MoJ", "SRA", "STEP", "ICO", "OFSI"
  citation?: string;     // e.g. "Wills Act 1837, s 9"
  url: string;
  topic: string;
  appliesTo: Module[] | ["All"];
  checkedOn: string;
  status: "verified" | "indexed";
  note?: string;
};

export const AUTHORITIES: Authority[];
export const authorityById: (id: string) => Authority | undefined;
export function authoritiesForModule(module: Module): Authority[];
export function authoritySearch(query: string): Authority[];
```

Coverage target: 45–70 entries across Wills Act 1837 (s9, s15, s18, s33), Administration of Estates
Act 1925 (s46, s47), Inheritance Tax Act 1984 (s4, s7, s8A–s8M, s18, s38, s106, s147?), IHTA
sections on excepted estates (s14?), Mental Capacity Act 2005 (s1–s3, s9, s22?), Lasting Powers of
Attorney regulations (SI 2007/1253 as amended), Trustee Act 1925/2000, Trusts (Capital and Income)
Act 2013, Charities Act 2011 (s?), Inheritance (Provision for Family and Dependants) Act 1975,
Trustee Delegation Act 1999, Stamp Duties? (not relevant), SRA Accounts Rules 2019, SRA Standards
and Regulations, Money Laundering Regulations 2017, Proceeds of Crime Act 2002 (s330?), Trust
Registration Service guidance, probate fees guidance, HMCTS probate guidance, OPG LPA guidance,
HMRC IHT manuals (IHTM), TRS manual, COP rules (Court of Protection Rules 2017), Non-Contentious
Probate Rules 1987 (as amended), Wills Act, plus ICO guidance on lawful basis and retention, and
the Law Society private client guidance. Mark `verified` only where you fetched the page.

## 3. `lib/rules.ts` — rule register

```ts
import type { Module } from "./domain.ts";

export type Rule = {
  id: string;
  title: string;
  module: Module | "All";
  statement: string;          // the rule as a practitioner would apply it
  authorityIds: string[];     // must all exist in lib/authorities.ts
  automation: "deterministic" | "review-only";
  checkedOn: string;
  note?: string;
};

export const RULES: Rule[];
export const ruleById: (id: string) => Rule | undefined;
export function rulesForModule(module: Module): Rule[];
export function rulesByAuthority(authorityId: string): Rule[];
export function validateRuleRegister(): string[];   // returns problems; must return [] for the shipped data
```

Target 40–70 rules. `automation: "deterministic"` only where the rule can be checked mechanically
from matter fields (e.g. missing valuation, signature order, witness conflict); statutory
entitlement, capacity and tax remain `review-only`. Every `authorityIds` entry must resolve.

## 4. `lib/workflows.ts` — stage model

```ts
import type { Matter, Module } from "./domain.ts";

export type Stage = {
  id: string;
  name: string;
  purpose: string;
  deliverables: string[];
  evidenceKinds: string[];
  formIds: string[];
  ruleIds: string[];
  exitGate: string;
};

export type Workflow = { module: Module; summary: string; stages: Stage[] };

export const WORKFLOWS: Record<Module, Workflow>;
export function workflowFor(module: Module): Workflow;
export type StageProgress = { stageId: string; name: string; total: number; done: number; open: number; state: "complete" | "in progress" | "not started" };
export function stageProgress(m: Matter): StageProgress[];
```

Stage names for Probate must align with the existing `administrationStage` values. `formIds` and
`ruleIds` must resolve against `lib/forms.ts` and `lib/rules.ts` (add a test that asserts this).

## 5. `lib/lean.ts` — LEAN operating standard record

LEAN = Locate, Evidence, Assess, Next steps (the operating standard used across CodeCounsel
practice tools).

```ts
import type { Matter } from "./domain.ts";

export type LeanStep = "Locate" | "Evidence" | "Assess" | "Next steps";
export type LeanState = "complete" | "open" | "blocked";
export type LeanEntry = {
  step: LeanStep;
  state: LeanState;
  summary: string;
  prompts: string[];      // questions the practitioner must be able to answer
  facts: string[];        // derived facts from the matter
  refs: string[];         // evidence ids / finding ids / deadline ids
};
export type LeanRecord = {
  matterId: string;
  generatedFor: string;   // ISO date used for date comparisons
  entries: LeanEntry[];
  complete: number;
  blocked: number;
  note: string;
};

export function buildLeanRecord(m: Matter, today: string): LeanRecord;
export function leanToText(record: LeanRecord): string;
export function leanToMarkdown(record: LeanRecord): string;
```

`buildLeanRecord` must be deterministic, must never mutate the matter, and must not claim the matter
is ready when blockers exist. Every entry's `refs` must reference existing ids in the matter.

## 6. `lib/eva.ts` — Evidence Verification Artefacts

EVA = Evidence Verification Artefact: a machine-checkable record binding one claim to its source,
its exact supporting excerpt, a content hash, a status and a human verifier.

```ts
import type { Matter } from "./domain.ts";

export type EvaClaimType = "fact" | "finding" | "valuation" | "date" | "identity" | "authority";
export type EvaStatus = "verified" | "unverified" | "missing-source" | "stale";
export type EvaArtefact = {
  id: string;                 // "EVA-<matterId>-<seq>"
  matterId: string;
  claim: string;              // the proposition being relied on
  claimType: EvaClaimType;
  sourceRef: string;          // evidence id, or "official:<authorityId>", or "missing"
  excerpt: string;            // exact excerpt from the recorded evidence summary, or ""
  hash: string;               // sha256 hex of canonical payload
  status: EvaStatus;
  checkedOn: string;          // date of the source check, or ""
  verifier: string;           // reviewer name when reviewed, else ""
  refs: string[];
};

export function canonicalEvaPayload(a: Omit<EvaArtefact, "hash">): string;
export function hashEva(a: Omit<EvaArtefact, "hash">): string;   // deterministic sha256 hex
export function buildEvaSet(m: Matter, today: string): EvaArtefact[];
export function verifyEvaSet(set: EvaArtefact[]): { ok: boolean; problems: string[] };
export function evaSummary(set: EvaArtefact[]): { total: number; verified: number; unverified: number; missingSource: number; stale: number };
export function evaToJson(m: Matter, today: string): string;
export function evaToCsv(set: EvaArtefact[]): string;            // CSV injection safe
```

Hashing: use a small self-contained SHA-256 implementation or Node's `node:crypto`? The module is
imported by a browser bundle, so **do not import `node:crypto`**. Implement a compact pure-TS
SHA-256 (no dependency) and test it against known vectors (`""` →
`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`). `verifyEvaSet` must recompute
each hash and report tampering.

## 7. `lib/calendar.ts` and `lib/statutory-dates.ts`

```ts
// lib/calendar.ts
export const EW_BANK_HOLIDAYS: Record<string, string>;   // "YYYY-MM-DD" -> name, 2026-2030 inclusive
export function isBankHoliday(date: string): boolean;
export function isWorkingDay(date: string): boolean;     // Mon-Fri and not a bank holiday
export function addWorkingDays(from: string, days: number): string;
export function addCalendarDays(from: string, days: number): string;
export function addMonths(from: string, months: number): string;   // clamps to month end
export function nextWorkingDay(date: string): string;
export function workingDaysBetween(a: string, b: string): number;
```

Bank holidays must be the England & Wales list published by GOV.UK for 2026–2030 (fetch
`https://www.gov.uk/bank-holidays.json`, filter `england-and-wales`). Record the fetch date in a
comment. A test must assert every date is a weekday and that known dates match (e.g. 2027-01-01 is a
bank holiday, 2026-12-25 and 2026-12-28).

```ts
// lib/statutory-dates.ts
import type { Matter } from "./domain.ts";

export type DeadlineRule = {
  id: string;
  title: string;
  area: "Probate" | "IHT" | "LPA" | "Trusts" | "Wills" | "Court of Protection";
  trigger: string;           // what starts the clock
  rule: string;              // plain-English computation
  authorityIds: string[];
  compute: (triggerDate: string) => string | null;
};

export const DEADLINE_RULES: DeadlineRule[];
export function computeDeadline(id: string, triggerDate: string): string | null;
export type SuggestedDeadline = { ruleId: string; title: string; triggerDate: string; dueDate: string; rule: string; authorityIds: string[] };
export function suggestedDeadlines(m: Matter): SuggestedDeadline[];
```

Rules to cover (verify each from the primary source before shipping; mark uncertain ones by omitting
the numeric rule and keeping `compute` returning null with a note — do not guess): IHT payment
(6 months after end of month of death), IHT400 delivery (12 months after end of month of death),
corrective account (IHT 6 years / 12 years?), Inheritance (Provision for Family and Dependants) Act
1975 claim (6 months from grant), TRS registration (90 days from creation / from becoming liable),
TRS annual update (31 January after the tax year?), LPA registration (no statutory deadline — note
that), LPA objection period (5 weeks? verify), probate caveat (6 months validity, extendable),
standing search (6 months), will deposit? , estate accounts? , COP? Mark anything unverified with
`compute` returning null and a note.

## 8. `lib/connectors.ts` and `scripts/connectors.ts`

```ts
// lib/connectors.ts
import type { Module } from "./domain.ts";

export type ConnectorCategory =
  | "filing" | "tax" | "registry" | "identity" | "screening" | "payment" | "storage" | "signature" | "data";
export type Connector = {
  id: string;
  name: string;
  provider: string;
  category: ConnectorCategory;
  url: string;
  description: string;
  direction: "read" | "write" | "read-write";
  auth: string;
  envKeys: string[];          // env var names an operator would set to configure it (never values)
  capabilities: string[];
  dataShared: string[];
  appliesTo: Module[] | ["All"];
  status: "available" | "planned" | "not-integrated";
  requiresApproval: boolean;  // true for any write/submit/sign/pay capability
  checkedOn: string;
};

export const CONNECTORS: Connector[];
export const connectorById: (id: string) => Connector | undefined;
export function connectorsForModule(module: Module): Connector[];
export function connectorReadiness(id: string, env: Record<string, string | undefined>): { configured: boolean; missing: string[] };
export function validateConnectorUse(id: string, action: "read" | "write", opts: { humanApproved: boolean }): { allowed: boolean; reason: string };
export function exportConnectorManifest(): string;   // deterministic JSON
```

Coverage: HMCTS MyHMCTS (probate online), HMCTS form finder, HMRC IHT online (IHT400 digital
service), HMRC TRS, OPG LPA online (Use the LPA online service / Make and register), GOV.UK Pay
(probate and LPA fees), Companies House API, HM Land Registry Business Gateway (search/portal),
GOV.UK bank holidays API (read), OFSI consolidated sanctions list (screening), HMRC AML supervision
register, identity verification (GOV.UK One Login / certified ID provider), e-signature provider
(adapter contract), document storage (S3-compatible), audit export (append-only), GOV.UK Notify
(correspondence). All are `status: "not-integrated"` or `"planned"` because this static demo makes
no live calls; the manifest documents the contract and what would be shared.

```ts
// scripts/connectors.ts  — CLI, run with: npm run connectors -- <command>
// commands: list | show <id> | check | manifest | plan <id> <read|write>
// `check` reports, for each connector, whether its env keys are present (names only, never values).
// `plan` prints a dry-run description and always states that no network call was made.
```
The CLI must exit 0 on success and 1 on unknown id/command. No network calls.

## 9. Production governance documents

Write these under `docs/production/` (Markdown, neutral, with an explicit "not legal advice / not
certified" notice and a status table of implemented vs operator-action):

- `docs/production/README.md` — index and control matrix.
- `docs/production/DPIA.md` — data protection impact assessment template for private client work.
- `docs/production/ROPA.md` — records of processing activities.
- `docs/production/RETENTION.md` — retention and deletion schedule (with a note to confirm against
  the firm's policy and Limitation Act 1980 / SRA requirements; no invented periods without a source).
- `docs/production/THREAT-MODEL.md` — STRIDE-style threat model for the static demo and target
  production architecture.
- `docs/production/SECURITY.md` — security policy, vulnerability disclosure, dependency policy.
- `docs/production/INCIDENT-RESPONSE.md` — incident and personal data breach response (ICO 72-hour
  notification duty; verify from ico.org.uk).
- `docs/production/AML-CDD.md` — AML/CDD, source of funds, PEP and sanctions screening workflow.
- `docs/production/CLIENT-CARE.md` — client care, engagement, terms of business and conflict checks.
- `docs/production/DATA-CLASSIFICATION.md` — data classification and handling rules.
- `docs/production/DEPLOYMENT.md` — deployment runbook for the Vercel fictional demo and the
  target production architecture (auth, encrypted store, audit).
- `docs/production/ACCESSIBILITY.md` — accessibility statement and known gaps.
- `docs/production/BCDR.md` — backup, continuity and recovery.

Each document: purpose, scope, controls, status (implemented in repo / operator action required /
out of scope), review date, and source links where a legal duty is cited.
