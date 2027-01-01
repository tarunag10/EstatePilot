# EstatePilot

**Evidence-led private client workflow prototype for England and Wales**
Created by Tarun Agarwal / CodeCounsel for private client practice research, product demonstrations and evaluation.

EstatePilot converts fictional client files into a structured workspace, links records to evidence, surfaces objectively detectable gaps and reserves decisions for a human practitioner. It does not replace practice management software or give legal advice.

**[Live fictional demo](https://estatepilot-app.vercel.app/)**

## Run the demonstration

Requires Node.js 24 and npm. File-integrity tests also use the `unzip` command.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The opening matter is an estate with a missing property valuation and unresolved tax reporting. Select other fictional matters from the sidebar. Edits, new matters, deletions and demo approvals are saved in this browser only; **Reset synthetic data** clears the saved copy and restores fixtures. Do not enter real client or personal information.

## Interface design

The document-first workspace uses a neutral split-pane layout, semantic matter register, compact review summaries, and consistent native-feeling controls. v0.7 extends the same restrained system with inline sub-records, timelines, a visible workspace-search trigger and wrapped toolbars. See [design refinement](docs/DESIGN-REFINEMENT.md) for the Apple HIG-informed decisions, scope and verification; no account-level design skill was installed or used.

The Documents workspace previews and downloads reports for every module as HTML and editable Word (.docx), plus a one-page cover sheet, a print / save-as-PDF action and CSV exports for assets, evidence, review history, activity and accounts ledger. Wills also have an illustrative clause-based draft in HTML and Word. JSON data is separately labelled.

## Optional practice-management hand-off

**Add to LEAP** prepares a local ZIP of the current fictional matter revision, editable Word drafts, import instructions and a checksum manifest. Optional EstatePilot JSON/CSV exports are separate from the manual document import folder. No live connection or upload; the feature can be hidden and removed independently. See [LEAP document hand-off](docs/LEAP-HANDOFF.md).

**Try API sandbox** demonstrates simulated matter creation, actual draft Word document registration/upload, byte-integrity verification, duplicate-safe retries and a request log. No live LEAP traffic or credentials. A loopback HTTP simulator and separately gated UK read-only connection probe are included for developers. The probe has not been authenticated against LEAP; live write access requires approved developer/app access and a separate test account. See [API sandbox and integration requirements](docs/LEAP-API-SANDBOX.md).

## Private client practice pack (v0.8)

v0.8 adds the practice layer that the v0.7 prototype lacked, all of it offline, deterministic and dated:

- **Form plan and form library** — a deterministic plan that maps a matter's recorded facts to likely required official England & Wales forms with reasons and gaps, backed by a dated library of official forms (probate, IHT, LPA, Court of Protection, trusts, wills, estate accounts) with provider pages, channels, preparation key points and verification status.
- **Authority and rule registers** — dated authority entries (statutes, statutory instruments, court rules, guidance, regulator and professional sources) and a rule register that links each rule to its authority and marks it `deterministic` or `review-only`.
- **Workflow stage model** — stages, deliverables, evidence kinds, forms, rules and exit gates for all five modules, with stage progress derived from the matter.
- **LEAN operating record** — Locate, Evidence, Assess, Next steps, derived per matter. Assess is blocked whenever a blocker finding exists and never claims the matter is ready.
- **EVA evidence artefacts** — Evidence Verification Artefacts bind each claim to a source, excerpt and SHA-256 hash (pure TypeScript, no Node crypto), with tamper detection and JSON/CSV export.
- **England & Wales deadline engine** — GOV.UK bank holidays and working-day arithmetic plus sourced deadline rules (IHT payment and IHT400 delivery, corrective account, IPFDA claims, TRS registration and updates, probate caveat, standing search, LPA objection). Suggested deadlines are computed from matter dates and require confirmation.
- **Connector registry and offline CLI** — 16 official services documented as contracts (direction, authentication, env key names only, capabilities, data shared, approval gate). Nothing is integrated and no network call is made; `npm run connectors -- list|show|check|manifest|plan` is available.
- **Production governance set** — DPIA, ROPA, retention, threat model, security, incident response, AML/CDD, client care, data classification, deployment, accessibility and BCDR documents, each with an explicit implemented / operator-action / out-of-scope status.

The analysis behind this release, including the gap register and the residual risks before any real client data, is in [the January 2027 analysis](docs/ANALYSIS-2027-01.md). Practitioner detail is in [forms and sources](docs/FORMS-AND-SOURCES.md), [form plan](docs/FORM-PLAN.md), [LEAN and EVA](docs/LEAN-EVA.md), [connectors](docs/CONNECTORS.md) and [production controls](docs/production/README.md). Four further fictional matters (EP-009 to EP-012) and a wider evaluation gold set cover pensions from 6 April 2027, charitable gifts, foreign assets, a taxable trust event, mirror wills with minors and intestacy with spouse and issue.

**This repository is public and holds fictional demonstration data only.** Do not commit client names, matter records or real documents. The app still has no authentication, no server-side storage and no live submission; those remain operator actions documented in [deployment](docs/production/DEPLOYMENT.md).

## Demonstration scope

| Workflow | Demonstrated |
| --- | --- |
| Probate readiness | Testate/intestate scenarios; people, death certificate/will register, editable asset and liability inventory, ownership share, valuation history, grant route/date, practitioner IHT route record, distribution plan, intestacy prompts, draft valuation and chaser letters, CSV/JSON asset import, review gates and history |
| LPA preflight | LP1F and LP1H; people and signers, multiple applicants, date sequencing, same-day ambiguity, witness conflicts and prompts, form version, appointment method, continuation sheets, appointment sheet summary, LP3 notification log, registration timeline, manually confirmed section/page checklist, human approval |
| Wills | People and relationship view, appointments, specific, residue and trust gifts with conditions and substitutes, percentage consistency and review checkpoints, execution record, will search and capacity notes, source-linked illustrative clause library; illustrative draft will in HTML and Word, separate instructions and review report; not a will for execution |
| Estate accounts | Exact integer-pence ledger with income/tax categories, reserves, account and beneficiary fields, balance history, cash reconciliation, beneficiary statements and CSV/JSON import |
| Trusts | People and asset register, trust terms, beneficiary classes, TRS status/reference, review date, trustee events and administrative checkpoints |
| Workspace tools | Activity log with field changes, key-date tracking, expected-evidence checklist, global search (Ctrl/Cmd+K), saved views, matter duplication, batch chasers, review lock and guarded reopen |
| Assistance | Offline exact-extract, proposed-action preview, offline letter templates, draft review labels, evidence audit lines, save-to-notes with audit; opt-in OpenAI-compatible CLI adapter for synthetic fixtures only |
| Practice pack | Form plan from recorded facts, official form library, authority register, rule register, workflow stages and connector contracts, with search and filters |
| Assurance | LEAN record, EVA artefact set with hash verification and export, suggested statutory deadlines with rule and authority references |

No live form submission, document OCR, client records, authentication, server-side storage, durable audit trail, tax calculation, determination of legal validity or capacity. The approval button records a **fictional** reviewer decision for the current revision only; it is not an identity check or an electronic signature. Browser storage is local to one device and is not encrypted or audit-grade.

## Verification

```bash
npm run verify
npm run test:coverage
npx playwright install chromium
npm run test:browser
# Optional browsers when installed: PLAYWRIGHT_PROJECTS=chromium,firefox,webkit npm run test:browser
```

`npm run verify` runs lint, typecheck, unit tests and the static production build. `npm run test:coverage` runs the same Node tests with built-in coverage. The default browser project is Chromium; Firefox and WebKit projects are available through `PLAYWRIGHT_PROJECTS`. Set `PLAYWRIGHT_PORT` when port 3000 is already in use on the machine. v0.8 adds 112 unit tests across the practice pack modules (196 total). See [test results](docs/TEST-RESULTS.md) for the recorded runs and environment notes.

See [actual test results](docs/TEST-RESULTS.md). CI is configured to run these checks; configuration alone does not indicate a successful remote run.

## Optional AI adapter

The public application is static and performs no external AI calls. To experiment locally:

```bash
npm run assist -- EP-003
# Optional only, with an authorised OpenAI-compatible base URL and API key
npm run assist -- EP-003 --provider
```

Set ESTATEPILOT_AI_BASE_URL (e.g. the user's compatible local gateway base URL or DeepSeek API base URL), ESTATEPILOT_AI_MODEL and ESTATEPILOT_AI_KEY in your environment. HTTPS or loopback HTTP only. No real provider used in baseline tests. Output is untrusted draft text; exact quote/ID validation is a guard, not a semantic proof or legal accuracy test. Never upload real data. No credential is included.

## Product and engineering documentation

- [Product requirements, personas, journeys, backlog and metrics](docs/PRD.md)
- [Deep analysis and gap register, January 2027](docs/ANALYSIS-2027-01.md)
- [Research and dated legal source register](docs/SOURCES.md)
- [Official forms and authorities](docs/FORMS-AND-SOURCES.md)
- [Form plan](docs/FORM-PLAN.md)
- [LEAN operating record and EVA artefacts](docs/LEAN-EVA.md)
- [Connector contracts](docs/CONNECTORS.md)
- [Production control set](docs/production/README.md)
- [Product research and practitioner discovery](docs/DISCOVERY.md)
- [Reuse and architecture](docs/ARCHITECTURE.md)
- [Evaluation dataset](eval/README.md)
- [Roadmap and known limitations](docs/ROADMAP.md)
- [Demonstration guide and product case study](docs/DEMO.md)

## Licence

[EstatePilot Source-Available Evaluation Licence](LICENSE). The original code is available to view and run locally for the evaluation and research purposes set out in the licence; no general commercial reuse or redistribution grant. This is a bespoke source-available licence, not an OSI-approved open-source licence. Public visibility does not technically prevent reading, copying or forking, and GitHub's terms and applicable law still apply. Third-party dependencies retain their own terms.

## v0.2 practice workspace

[Open the fictional demonstration](https://estatepilot-app.vercel.app/). Choose **Practice overview** to see live blocker counts and filter the practice portfolio; select any matter to open its review. **New fictional matter** creates a blank workflow from one of the supported templates, without copying the seed's people, evidence or approval. Duplicate matter creates a revision-0 copy without approvals. Ctrl/Cmd+K or the search button opens global workspace search across matters and records.

Matter screens now provide prioritised clickable findings, a revision-aware readiness panel, exact-source evidence inspector, recorded financial / signing / residue / reconciliation summaries, text review briefs, per-matter undo and a confirmed reset. Evidence or financial record changes can reopen dependent review checkpoints. Undo creates a new revision and cannot restore approval. The public demo must contain fictional information only; no authentication, durable server storage, OCR, or external AI was added.

## v0.7 workflow and reporting release

- **Trustworthy revisions:** approved revisions lock edits until a practitioner reopens the matter with a reason; reopening and edits create new revisions and supersede earlier reviews. The Activity tab shows a before/after change view and exports CSV.
- **Day-to-day tools:** key dates with overdue states, expected-evidence checklist, saved views (including overdue and missing evidence), global search with jump-to-record, matter duplication, batch chaser letters, and CSV/JSON import for assets and ledger entries with row-specific validation.
- **Documents:** structured report builder for HTML and real Word output for every module, a single-page cover sheet, print / save-as-PDF, and additional CSV exports.
- **Module depth:** probate grant route/date, ownership share, valuation history and distribution plan; LPA form version, appointment method, continuation sheets, multiple applicants, LP3 log, appointment sheet and registration timeline; will clause library, trust gifts, conditions, substitutes and execution record; accounts income/tax, reserves, accounts and beneficiaries, balance history and beneficiary statements; trusts terms, beneficiary classes, TRS fields, review date and trustee events.
- **Assist:** offline letter templates, confirmed-extract versus draft labels, evidence audit lines, and save suggestion to notes with its audit line. Suggestions remain drafts for practitioner review.
- **Release:** version 0.7.0, coverage script, optional Playwright Firefox/WebKit projects, Dependabot and CodeQL configuration. See [CHANGELOG](CHANGELOG.md) and [test results](docs/TEST-RESULTS.md).

Still excluded: backend services, authentication, server storage, OCR, live form submission, tax/capacity/validity determinations and live AI calls in the web app.

## v0.6 workspace hardening

- Saved fictional work: matters, selection and approvals persist in this browser through validated local storage. Damaged or future-version data is ignored safely, and reset clears the saved copy. A storage failure shows a clear warning instead of losing work silently.
- Multi-step undo: keep up to 20 edits per matter, each restore as a new revision that cannot revive an approval.
- Matter lifecycle: delete a fictional matter with confirmation, keeping at least one matter. Practice overview exports a JSON backup and imports only validated backups (maximum 2 MB).
- Hardened arithmetic and inputs: exact subtotal addition, protected revision identity and review history, partial amount typing, field length limits, and safer residue share handling.
- Recovery and presentation: error and not-found screens, workspace icon, focused new-matter dialog with Enter to create, no-referrer metadata and Vercel security headers.
- Release tooling: `npm run verify`, ESM package configuration and updated verification records.

See [v0.2 product audit and design decisions](docs/PRODUCT-UPGRADE.md).
