# Architecture and reuse assessment

## Design

- Next.js App Router, React, TypeScript, Tailwind; static build export for a zero-key synthetic Vercel demo.
- `lib/fixtures.ts`: eight wholly fictional typed cases and synthetic extracts.
- `lib/domain.ts`: pure deterministic rules, integer-pence arithmetic, evidence links, revisions and approval gate. No side effects or network.
- `lib/assistant.ts`: offline exact-source preview; optional local-only CLI OpenAI-compatible adapter with timeout, HTTPS or loopback, no redirects, JSON structural checks and exact quote checks. Never invokes actions or edits matter state.
- `lib/storage.ts`: versioned local browser storage for fictional matters. Serializes the workspace, validates untrusted stored or imported data (types, enums, safe pence, unique IDs, limits) and returns null for damaged or unsupported data. Nothing is sent to a server.
- `app/page.tsx`: single responsive workspace with React state, persisted to this browser's local storage. Multi-step per-matter undo, matter deletion, backup export/import, local downloads only. Reset clears the saved copy. A storage failure shows a warning.
- `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx`: recovery screens for runtime errors and missing pages. `app/icon.svg` provides the workspace icon. `vercel.json` adds security headers for the static deployment.
- `app/workbench.tsx`: practice dashboard, evidence inspector (native dialog), financial/signing/residue visualisations.
- `app/documents.tsx`: document selection, sandboxed previews and format-specific file downloads. Raw JSON is kept in the data export area.
- `lib/will.ts`: deterministic, limited will drafting template shared by HTML and Word output. Unsettled instructions become placeholders or separate drafting notes.
- `lib/will-docx.ts`: generates actual Office Open XML using the MIT-licensed docx dependency, loaded only for Word downloads. No model or server call.
- `lib/report.ts`: standalone HTML reports for all matter types.
- `lib/workspace.ts`: derived portfolio counts, typed finding routing, blank templates, monotonic undo and plain-text review brief.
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

Production architecture would require approved identity, RBAC, tenant boundaries, encrypted database/object storage, document version hashes, immutable event audit, retention/deletion policy, secure provider routing, redaction, DPIA, threat model, dependency monitoring, supervised validation and incident procedures. Static demo cannot provide these guarantees.
