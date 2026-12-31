# Changelog

All notable changes to the EstatePilot fictional prototype. No release is production-ready for real client data.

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
