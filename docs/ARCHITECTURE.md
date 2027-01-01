# Architecture and reuse assessment

## Design

- Next.js App Router, React, TypeScript, Tailwind; static build export for a zero-key synthetic Vercel demo.
- `lib/fixtures.ts`: twelve wholly fictional typed cases (EP-001 to EP-012) and synthetic extracts, including a post-6-April-2027 pension estate, a taxable trust event, mirror wills with minors and an intestacy with spouse and issue.
- `lib/domain.ts`: pure deterministic rules, integer-pence arithmetic, evidence links, revisions and approval gate. No side effects or network.
- `lib/assistant.ts`: offline exact-source preview; optional local-only CLI OpenAI-compatible adapter with timeout, HTTPS or loopback, no redirects, JSON structural checks and exact quote checks. Never invokes actions or edits matter state.
- `lib/storage.ts`: versioned local browser storage for fictional matters. Serializes the workspace, validates untrusted stored or imported data (types, enums, safe pence, unique IDs, limits) and returns null for damaged or unsupported data. Nothing is sent to a server.
- `app/page.tsx`: single responsive workspace with React state, persisted to this browser's local storage. Multi-step per-matter undo, matter deletion, backup export/import, local downloads only. Reset clears the saved copy. A storage failure shows a warning.
- `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx`: recovery screens for runtime errors and missing pages. `app/icon.svg` provides the workspace icon. `vercel.json` adds security headers for the static deployment, including a Content-Security-Policy (inline scripts and styles are permitted because the static export inlines hydration scripts; `object-src 'none'`, `frame-ancestors 'none'` and `form-action 'self'` restrict the rest) and Strict-Transport-Security.
- `app/workbench.tsx`: practice dashboard, evidence inspector (native dialog), financial/signing/residue visualisations.
- `app/documents.tsx`: document selection (will, report, cover sheet), sandboxed previews, print / save-as-PDF, Word/HTML downloads and CSV exports. Raw JSON is kept in the data export area.
- `lib/will.ts`: deterministic, limited will drafting template shared by HTML and Word output. Trust gifts, conditions, substitutes and execution notes become drafting notes or explicit placeholders.
- `lib/will-docx.ts`: generates actual Office Open XML using the MIT-licensed docx dependency, loaded only for Word downloads. No model or server call.
- `lib/report.ts`: structured report and cover-sheet builder, HTML renderer and new sections for valuation history, distribution plans, LP3 log, execution and trust records, balance history, key dates and activity.
- `lib/report-docx.ts`: Word output for reports and cover sheets for every module, generated in the browser only.
- `lib/import.ts`: deterministic CSV/JSON import for assets and ledger entries with header/field validation, row limits, row-specific errors and evidence ID checks. JSON accepts arrays or `{assets}`/`{ledger}` wrappers with integer pence.
- `lib/clauses.ts`: illustrative, source-linked will drafting prompts. Not precedents or legal wording.
- `lib/templates.ts`: offline deterministic letters and file notes built from matter fields; no model calls.
- `lib/workspace.ts`: derived portfolio counts, typed finding routing, blank templates, monotonic undo, evidence checklist, due-date states, workspace search, matter cloning and plain-text review brief.
- `lib/domain.ts`: adds income/tax ledger categories, accounts and beneficiaries, valuation/balance history, distribution plans, deadlines, grant route/date, LPA form version/appointment method/continuation sheets/LP3 log, will execution fields, trust gifts/terms/TRS/trustee events, review history with before/after changes, guarded reopen and new finding rules. All calculations remain pure and deterministic.
- `app/page.tsx` (workspace tools): activity tab, key dates, evidence checklist, global search dialog, CSV/JSON import dialogs, duplicate-matter dialog, chaser letters, saved views, approved-revision lock with reopen flow, module editors and evidence-linked assist actions.
- Practice pack (v0.8): `lib/forms.ts` (official form library), `lib/authorities.ts` (dated authority register), `lib/rules.ts` (rule register linked to authorities with a self-check), `lib/workflows.ts` (five-module stage model with progress), `lib/form-plan.ts` (deterministic plan from recorded matter facts with reasons and gaps). All pure, offline and typed; no module performs a network call.
- Assurance (v0.8): `lib/lean.ts` (LEAN operating record derived from the matter), `lib/eva.ts` (Evidence Verification Artefacts with canonical payload, pure-TS SHA-256 and tamper detection), `lib/calendar.ts` (GOV.UK bank holidays and working-day arithmetic), `lib/statutory-dates.ts` (sourced deadline rules and suggested deadlines).
- Connectors (v0.8): `lib/connectors.ts` documents sixteen official services as contracts with direction, authentication, env key names only, capabilities, data shared and an approval gate; `scripts/connectors.ts` is an offline CLI. Nothing is integrated and no credentials are read by the browser bundle.
- `app/practice-pack.tsx` and `app/assurance.tsx`: the two v0.8 workspace views (form plan, forms, authorities, rules, workflow, connectors; LEAN, EVA, suggested deadlines) with downloads. The drafted report now includes LEAN and EVA sections.
- Governance (v0.8): `docs/production/` holds the DPIA, ROPA, retention, threat model, security, incident response, AML/CDD, client care, data classification, deployment, accessibility and BCDR documents, each with an implemented / operator-action / out-of-scope status. `docs/ANALYSIS-2027-01.md` is the gap register; `docs/BUILD-CONTRACT.md` fixes the module interfaces.
- Release tooling: `npm run test:coverage` uses Node's built-in coverage; `playwright.config.ts` selects Chromium by default and optional Firefox/WebKit projects with `PLAYWRIGHT_PROJECTS`; `.github/dependabot.yml` and `.github/workflows/codeql.yml` add dependency and static-analysis automation (not executed in this environment).
- Tests: Node test runner, Playwright + axe browser fixtures, static build. Tests verify prototype behavior not statutory compliance.

Data flow: fictional fixture → editable matter records → pure checks → findings (evidence IDs / official sources) → manual review note → revision-scoped simulated approval → draft export. Assistant reads confirmed excerpt(s) and returns proposed text separately. It cannot perform approvals, modify state or submit anything.

## Reuse review

Reviewed available repository metadata/README-level public or authorised access only. No files copied from existing repositories. No private knowledge, credentials, client data or proprietary implementation details redistributed. Names are given as portfolio context; interfaces below are design candidates, not implemented integrations.

| Existing project | Reuse candidate | Decision |
| --- | --- | --- |
| AccessLaw UK | matter/evidence review pattern | independently implement minimal subset; no shared auth/database |
| EW Conveyancing and Litigation | source register, quality gates, evidence handoff | use conceptual approach; domain and language differ |
| CodeCounsel Legal Agent | bounded drafting and human review | independently implement exact quote gate and offline output |
| LegalMerge | template-based letter generation | simple deterministic text now; evaluate later for DOCX |
| LexForm | form-oriented workflow | not located by repository search/exact-name lookup; no code assessed |
| DocBeam | OCR/document intake | not integrated; synthetic extracts only |
| ExactDraft | document integrity | future version/hashing concept; no chain/wallet or existing code |
| BloodLegalLint | deterministic observable consistency checks | independently implement typed rules; no Blood runtime |
| ClausePilot | proposed findings and review controls | conceptual; no add-in or private artefacts |
| GDPR Helper | data minimisation and local operation | separate temporary synthetic demo |
| Actlyra | readiness checklist concepts | independent prototype |
| CodeCounsel Model Foundry | evaluation-only records and grading | portable dataset, not imported or validated against private schemas |
| AI Switchboard | compatible configured chat-completions endpoint | CLI adapter contract only; live routing not verified |
| BloodContextForge | evidence-preserving context | future bounded-context extraction; not integrated |

## Security model

Public demo has no real-data access, no auth, no server-side store, no service secrets and no autonomous submission. Browser local storage keeps only fictional demo records on one device; it is not encrypted, tenant-isolated or audit-grade, and backup files must also contain fictional data only. Not suitable for private data. React escapes rendered strings; CSV export prefixes formula-leading values. Provider adapter is local and explicit, only selects immutable fictional fixtures, uses configured endpoint and credential supplied in environment. Quote checks do not guarantee semantic grounding; provider output remains untrusted. No live provider invocation or cost measured. No real confidential source documents in repository.

Production architecture would require approved identity, RBAC, tenant boundaries, encrypted database/object storage, document version hashes, immutable event audit, retention/deletion policy, secure provider routing, redaction, DPIA, threat model, dependency monitoring, supervised validation and incident procedures. Static demo cannot provide these guarantees. The v0.8 governance documents record these as operator actions; the EVA hash records an artefact as built and is not a signature or a proof that the underlying source is genuine.
