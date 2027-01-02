# Changelog

All notable changes to the EstatePilot fictional prototype. No release is production-ready for real client data.

## Unreleased — 2 January 2027

Official-source review of the form and authority registers against the GOV.UK content API.

- `lib/forms.ts`: 69 → **142** official entries. Adds probate claims (N2, N3, N205D), PA18 pre-lodgement, EX160 help with fees, the OPG ending-power set (LP2, LP13, LPA005–LPA008, EP1PG, EP2PG, EP3PG, EPA101, EP5), 20 IHT claim and trust-charge forms (IHT30, IHT35, IHT38, IHT216, IHT217, IHT401a, IHT423, IHT430, IHT500, IOV2, C4, IHT70, IHT100f/h, IHT122, IHT105, D31–D39), trust returns (SA900, R185, VPE1, SFE1) and 25 further Court of Protection forms and guidance notes.
- `lib/authorities.ts`: 68 → **84**. Adds IHTA 1984 ss 216/217/226, MCA 2005 Sch 1 para 13, CPR Part 57, EPA Act 1985, OPG/GOV.UK caveat, standing search, LPA registration, LPA fee, probate search, Tell Us Once, court fee help and the MoJ probate time-limits written answer; all 20 previously dangling deadline-rule authority ids now resolve.
- `lib/statutory-dates.ts`: re-pointed authority ids to the register; IHT38 rule states the 3-year sale requirement alongside the 4-year claim date; IHT35 wording matches the GOV.UK page (sale within 12 months of death).
- `app/page.tsx`: fix React hydration error #418 by setting the browser date after mount instead of during render (the key-date label shows "Checking date" until mounted). Verified on the exported build with the clock moved forward.
- Tests: 206 (new test asserts every deadline rule authority id resolves). Bounds for register size widened deliberately.

## 0.9.1 — 1 January 2027

- Correct completed transfer steps on duplicate-safe replay and recovery, and announce the step completion to assistive technology.

## 0.9.0 — 1 January 2027

- Optional independent API sandbox: matter matching, document registration, actual DOCX transfer, hash verification, receipts, duplicate-safe retries and simulated 401/429/503 failures.
- Local loopback HTTP simulator and gated UK read-only LEAP connection probe; no real tenant tested or live writes implemented.

## 0.8.1 — 1 January 2027

- Optional, removable LEAP document hand-off for every module: draft Word pack, optional data registers, manual import instructions and SHA-256 manifest. Requires explicit fictional draft confirmation; no network or live integration.

## 0.8.0 — 1 January 2027

Practice pack, assurance layer and production control set. All research dated 1 January 2027 and
checked against primary GOV.UK, legislation.gov.uk and regulator pages; forms, authorities, rules
and deadline rules are a dated baseline for practitioner confirmation, not advice.

### Form plan and official form library

- `lib/form-plan.ts`: deterministic plan mapping a matter's recorded facts to likely required forms, with reasons, dependencies, gaps and a review-required note; Markdown and text export.
- `lib/forms.ts`: 69 official England & Wales forms across probate, IHT, LPA, Court of Protection, trusts, wills and estate accounts, each with provider page, channel, preparation key points, companion forms, status and checked date.
- New **Form plan** and **Forms** views in the Practice pack tab with search and area filters.

### Authorities, rules and workflows

- `lib/authorities.ts`: 68 dated authorities (statutes, statutory instruments, court rules, guidance, regulator and professional sources).
- `lib/rules.ts`: 70 rules linked to authorities, classified `deterministic` or `review-only`, with `validateRuleRegister()` self-check.
- `lib/workflows.ts`: stage model for all five modules with deliverables, evidence kinds, form and rule references, exit gates and derived stage progress.

### Assurance

- `lib/lean.ts`: LEAN (Locate, Evidence, Assess, Next steps) record derived per matter; Assess blocks while blockers exist.
- `lib/eva.ts`: Evidence Verification Artefacts with canonical payload, pure-TS SHA-256, tamper detection, JSON and injection-safe CSV export.
- `lib/calendar.ts` and `lib/statutory-dates.ts`: England & Wales bank holidays from the GOV.UK feed, working-day arithmetic and 15 sourced deadline rules with suggested deadlines computed from matter dates.
- New **Assurance** tab; LEAN record and EVA summary added to the drafted report.

### Connectors

- `lib/connectors.ts`: 16 connector contracts (direction, authentication, env key names only, capabilities, data shared, approval gate). All `not-integrated` or `planned`; no network calls.
- `scripts/connectors.ts`: offline CLI (`npm run connectors -- list|show|check|manifest|plan`).

### Data and evaluation

- Four new fictional matters: EP-009 (pension in estate after 6 April 2027, charitable gift, foreign asset), EP-010 (taxable trust event, TRS update), EP-011 (mirror wills with minors and trust gift), EP-012 (intestacy with spouse and issue).
- Eval gold set expanded from 13 to 28 scenarios.

### Production controls and platform

- `docs/production/`: DPIA, ROPA, retention, threat model, security, incident response, AML/CDD, client care, data classification, deployment, accessibility and BCDR.
- `vercel.json`: adds Content-Security-Policy and Strict-Transport-Security; verified against the exported build with the sandboxed preview iframe and downloads.
- `playwright.config.ts`: port configurable through `PLAYWRIGHT_PORT`.
- Narrow-viewport top bar fix and wrapping pack sub-tabs.
- 112 new unit tests (196 total).
- `docs/ANALYSIS-2027-01.md`, `docs/FORMS-AND-SOURCES.md`, `docs/FORM-PLAN.md`, `docs/LEAN-EVA.md`, `docs/CONNECTORS.md`, `docs/BUILD-CONTRACT.md`.

## 0.7.0 — 31 December 2026

### Workspace tools

- Activity log per matter with revision summaries and field-level before/after changes; activity CSV export and Word/PDF-ready report section.
- Approved revisions now lock edits until explicitly reopened by a practitioner with a reason. Reopening creates a new revision and old reviews become superseded.
- Key dates panel with overdue, due-today and upcoming states, note fields and completion checkbox.
- Saved views in the matter list: action required, awaiting review, demo approved, overdue key dates and missing expected evidence.
- Evidence checklist panel showing expected documents for the workflow, required status and whether each is recorded.
- Global workspace search (Ctrl/Cmd+K or the search button in the matter list) across matters, people, evidence, assets, signers, gifts, ledger entries, notes and findings, with jump-to-record.
- Matter duplication from any fictional matter at revision 0 without approvals or review history.
- CSV and JSON import for assets/liabilities and estate ledger entries with validation, row-specific errors and row limits.
- Batch chaser letters for all assets missing valuation evidence, with text download.

### Reports and documents

- Structured report builder used for HTML, Word and cover sheet output.
- Cover sheet for every module: status, readiness, key figures, blockers, key dates and latest review.
- Real Word (.docx) report and cover sheet downloads for every module, matching the HTML content.
- Print / save as PDF button for the current document preview.
- Extra CSV downloads for assets, evidence, review history and activity history.
- Offline letter templates for valuation requests, chasers, document requests, LP3 reminders, file notes and review summaries.
- Word downloads remain generated in the browser only.

### Module features

- **Probate:** record grant route and date, ownership share percentage, valuation history per asset, distribution plan and intestacy prompts.
- **LPA:** form version, attorney appointment method, continuation sheets, multiple applicants, appointment sheet summary, LP3 notification log, registration timeline and witness prompts.
- **Wills:** trust gifts, gift conditions and substitute beneficiaries, execution record (date and witnesses), will search and capacity notes, and a source-linked clause library with illustrative drafting prompts.
- **Estate accounts:** income and tax categories, reserve held, account and beneficiary fields, balance history, distributions grouped by beneficiary and downloadable draft beneficiary statements.
- **Trusts:** trust terms, beneficiary classes, TRS status/reference, next review date and trustee events.
- **Assist:** offline letter generator, clear review labels for confirmed extracts and draft suggestions, evidence audit lines, and save suggestion to matter notes with its audit line.

### Design and accessibility

- Styling extends the existing restrained document-first system: consistent panels, inline sub-records, timeline layout, responsive toolbar wrapping and focus-visible states.
- Visible search trigger added beside the matter-list create button so global search is discoverable without the keyboard shortcut.
- Automated axe scans extended to the module editors, assist, activity and search dialog states.

### Release tooling and docs

- `npm run test:coverage` using Node's built-in test coverage.
- Optional Playwright Firefox and WebKit projects selectable with `PLAYWRIGHT_PROJECTS`; both passed 32/32 locally on the v0.7.0 build alongside Chromium. Fixed Firefox reload restoring an enabled Undo button, WebKit inline summary metric height, and a WebKit hydration timing wait in the browser test.
- Dependabot configuration for npm and GitHub Actions, and a CodeQL workflow for JavaScript/TypeScript.
- Updated README, roadmap, architecture, verification results and this changelog.

## 0.6.0 — 31 December 2026

- Validated browser-local persistence of fictional matters, selection and approvals.
- Multi-step per-matter undo as new revisions; matter delete with confirmation.
- Practice backup export and validated JSON import.
- Exact subtotal arithmetic, input hardening, protected revision fields and safer residue share handling.
- Error, not-found and global error screens; workspace icon; metadata and Vercel security headers.
- `npm run verify` release check, ESM package configuration and revised verification records.

## 0.5.0 — 31 December 2026

- Dedicated Documents workspace with sandboxed previews and distinct file types.
- Draft wills in HTML and editable Word (.docx) with explicit unsettled instructions and execution placeholders.
- Separate instructions and review report, printable draft reports for every module, and corrected correspondence draft dialog.

## 0.4.0 — 31 December 2026

- Printable draft reports, explicit incomplete cash reconciliation, stricter witness and LP3 checks, re-review safeguards and executable fictional evaluation cases.

## 0.2.0 — 31 December 2026

- Practice overview, blank fictional intake, evidence inspector, actionable findings, review brief, visual summaries, confirmed reset and revision-safe undo.
