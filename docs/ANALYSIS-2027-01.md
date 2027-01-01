# EstatePilot deep analysis and gap register — 1 January 2027

**Scope.** Full read of `tarunag10/EstatePilot` at commit `d310221` (v0.7.0, 59 tracked files, ~7,200
lines of TypeScript, docs and tests), compared with the England & Wales conveyancing and litigation
toolkits in the same portfolio and with the public England & Wales private-client procedural
position checked on 1 January 2027.

**Method.** Static read of every source file; execution of the existing verification suite
(`npm ci`, `npm run lint`, `npm run typecheck`, `npm test` — 84/84 passing before any change);
targeted checks of primary GOV.UK pages on 1 January 2027 for fees, thresholds and procedure.
Nothing in this document is legal advice and none of it certifies the product for live client work.

---

## 1. What the repository is today

| Layer | Files | State |
| --- | --- | --- |
| Domain model and rules | `lib/domain.ts` (1,263 lines) | Pure deterministic rules, integer-pence money, evidence links, revision-scoped approval gate, ~90 finding rules across five modules |
| Seed data | `lib/fixtures.ts` (565 lines) | Eight wholly fictional matters: EP-001/002/003 Probate, EP-004/007 LPA (LP1F/LP1H), EP-005 Wills, EP-006 Accounts, EP-008 Trusts |
| Workspace tools | `lib/workspace.ts`, `lib/storage.ts` | Portfolio counts, evidence checklist, due-date states, search, clone, undo, validated browser storage |
| Documents | `lib/report.ts`, `lib/report-docx.ts`, `lib/will.ts`, `lib/will-docx.ts`, `lib/clauses.ts`, `lib/templates.ts` | HTML/Word reports per module, cover sheet, illustrative will draft, offline letters |
| Import | `lib/import.ts` | CSV/JSON asset and ledger import with row-level validation |
| Assistance | `lib/assistant.ts`, `scripts/assist.ts` | Offline exact-extract preview; opt-in OpenAI-compatible CLI adapter, fixture-only |
| UI | `app/page.tsx` (2,350 lines), `app/workbench.tsx`, `app/documents.tsx` | Single responsive workspace, tabs: Overview, People, Evidence, module tab, Documents, Assist, Activity, Review & approval |
| Evaluation | `eval/private-client.jsonl` | 13 curated scenarios with expected blocker ids |
| Tests | `tests/*.test.ts`, `tests/browser/workflows.spec.ts` | 84 Node tests, 32 Playwright procedures (Chromium, Firefox, WebKit recorded as passing locally) |
| Deployment | `vercel.json`, static export | Live fictional demo at estatepilot-app.vercel.app (HTTP 200 on 1 January 2027) |

**Strengths that should not be regressed**

- Deterministic, side-effect-free rule layer with explicit blocker/advisory separation and
  revision-scoped approval that cannot be revived by undo.
- Honest labelling throughout: unknown is `null` not zero, recorded sums are not IHT values, the
  approval button is a simulated control, storage is device-local.
- Exact integer-pence arithmetic with bounded inputs; CSV exports guard against formula injection.
- Real verification: lint, strict TypeScript, 84 unit tests, static build, 32 browser procedures,
  axe scans and 320–1440 px overflow checks, recorded with their environment workarounds.

---

## 2. Gap register

Severity: **P0** blocks any real private-client use; **P1** materially weakens the product for a
practising private-client team; **P2** quality, depth or maintainability.

### 2.1 Legal content and procedure

| # | Sev | Gap | Evidence in repo | Resolution in this release |
| --- | --- | --- | --- | --- |
| L1 | P1 | No form library. The app records a manual LPA page checklist and a grant route, but never tells the practitioner *which* official form or channel applies | No form code appears outside `lpaType` and the page checklist | `lib/forms.ts`: official England & Wales form library (probate, IHT, LPA, Court of Protection, trusts) with provider page, channel, preparation key points and verification status |
| L2 | P1 | Source register is 10 links inside `lib/domain.ts`, far thinner than the 84-source conveyancing register | `sources` record in `lib/domain.ts` | `lib/authorities.ts`: dated authority register with kind, issuer, citation, module applicability and checked date |
| L3 | P1 | No rule register mapping each product rule to a legal authority; rules and sources are not navigable | Rules are inline inside `findings()` | `lib/rules.ts`: rule register with authority ids, automation classification (`deterministic` / `review-only`) and a self-validation function |
| L4 | P1 | No matter lifecycle model. `administrationStage` exists for probate only; LPA, wills, accounts and trusts have no stages, deliverables or exit gates | `Matter.administrationStage` is a probate-only union | `lib/workflows.ts`: stage model for all five modules with deliverables, evidence kinds, form ids, rule ids and exit gates, plus derived stage progress |
| L5 | P1 | No statutory deadline engine. Deadlines are free-text rows a user types | `Deadline` type, `dueState()` | `lib/calendar.ts` (England & Wales bank holidays 2026–2030, working-day arithmetic) and `lib/statutory-dates.ts` (sourced deadline rules with computed due dates) |
| L6 | P1 | 2027 law changes are absent. From 6 April 2027 most unused pension funds and pension death benefits fall within the estate for Inheritance Tax, with personal representatives liable for reporting and payment (GOV.UK, *Inheritance Tax: unused pension funds and death benefits*; Finance Act 2026); the probate application fee is £526 for estates over £5,000 (GOV.UK, *Applying for probate: Fees*, checked 1 January 2027); death-in-service benefits remain excluded | Nothing in the repo references pensions, the current fee or the 2027 commencement | Authority and rule register entries; pension fields added to the probate evidence checklist; forms and fee notes |
| L7 | P2 | No Court of Protection, trust taxation or charity angle; no foreign-domicile or non-UK asset prompt | None | Authority, form and workflow coverage; new fictional matter |

### 2.2 Assurance and method

| # | Sev | Gap | Resolution |
| --- | --- | --- | --- |
| A1 | P1 | No operating standard attached to a matter. Conveyancing and litigation both carry LEAN (Locate, Evidence, Assess, Next steps); EstatePilot has no equivalent record | `lib/lean.ts`: LEAN record derived from the matter, with step states, prompts, derived facts and real record references |
| A2 | P1 | No evidence artefact. Evidence has a summary and a confirmed flag, but nothing binds a claim to a source, excerpt and hash, and nothing detects later tampering | `lib/eva.ts`: Evidence Verification Artefacts with canonical payload, pure-TS SHA-256, tamper detection, JSON/CSV export |
| A3 | P2 | No independent gold set beyond 13 scenarios; no negative/adversarial coverage for the new registers | Expanded eval JSONL and register validation tests |

### 2.3 Integration

| # | Sev | Gap | Resolution |
| --- | --- | --- | --- |
| I1 | P1 | No connector inventory. The product cannot say which official services it would touch, what each needs, what data would be shared, or which actions require human approval | `lib/connectors.ts`: connector registry with direction, auth, env key names, capabilities, data shared, status and approval gate; `scripts/connectors.ts` offline CLI; `docs/CONNECTORS.md` |
| I2 | P2 | Nothing describes the target production architecture (identity, encrypted store, immutable audit) beyond a paragraph in `ARCHITECTURE.md` | `docs/production/DEPLOYMENT.md` and `THREAT-MODEL.md` |

### 2.4 Production readiness and governance

| # | Sev | Gap | Resolution |
| --- | --- | --- | --- |
| P1 | P0 for real data | No DPIA, ROPA, retention schedule, data classification, incident response, AML/CDD, client care or BCDR documents | `docs/production/*` control set, each with implemented / operator-action / out-of-scope status |
| P2 | P0 for real data | No authentication, server-side storage, encryption at rest, tenant isolation or immutable audit. Browser storage is device-local and unencrypted | Documented as a hard gate in `docs/production/DEPLOYMENT.md` and `SECURITY.md`; not implemented in the static demo by design |
| P3 | P2 | Security headers lack a Content-Security-Policy and `Strict-Transport-Security` | `vercel.json` headers updated |
| P4 | P2 | No vulnerability disclosure route, no explicit dependency policy | `docs/production/SECURITY.md` |

### 2.5 Data and evaluation

| # | Sev | Gap | Resolution |
| --- | --- | --- | --- |
| D1 | P2 | Eight fictional matters, none covering pensions, foreign assets, Court of Protection, charitable giving, intestacy with issue, or a trust with a taxable event | Additional fictional matters and a wider eval set |

---

## 3. What this release adds

1. `lib/forms.ts`, `lib/authorities.ts`, `lib/rules.ts` — the private-client practice pack.
2. `lib/workflows.ts` — stage model for all five modules.
3. `lib/lean.ts`, `lib/eva.ts` — LEAN record and Evidence Verification Artefacts.
4. `lib/calendar.ts`, `lib/statutory-dates.ts` — England & Wales working-day and deadline engine.
5. `lib/connectors.ts`, `scripts/connectors.ts` — connector registry and offline CLI.
6. `docs/production/*` — DPIA, ROPA, retention, threat model, security, incident response, AML/CDD,
   client care, data classification, deployment, accessibility, BCDR.
7. UI: a **Practice pack** tab (forms, authorities, rules, workflows, connectors) and an
   **Assurance** tab (LEAN record, EVA set, suggested deadlines), with export to HTML/JSON/CSV.
8. New fictional matters and an expanded eval gold set.
9. Security headers, CI coverage of the new modules, documentation.

---

## 4. Residual risks and operator actions before real client data

These are deliberately **not** solved by this release and are recorded here so the boundary is
explicit.

1. **The repository is public.** Private-client work product, matter data and client names must
   never be committed. Switch the repository to private before any real matter is referenced, and
   keep real matter records in an approved private system.
2. **No authentication or server-side storage.** The demo stores fictional data in browser local
   storage. Real use needs identity (for example GOV.UK One Login or an OIDC provider), role-based
   access, tenant isolation, encryption at rest and in transit, and an append-only audit log.
3. **No live submission.** The connector registry documents contracts only; nothing files, pays,
   signs or notifies.
4. **Legal review.** Forms, authorities, rules and deadline rules are a dated research baseline.
   A qualified private-client solicitor must confirm the applicable form version, fee, threshold
   and deadline for each matter at the point of use.
5. **Insurance, DPIA sign-off, retention approval and an incident procedure** are firm-level
   obligations recorded as templates, not as completed controls.

---

## 5. Verification standard for this release

`npm run verify` (lint, strict typecheck, Node tests, static production build) must pass, the
Playwright procedures must pass against the exported build, and every new register must ship with a
test that proves its internal references resolve.
