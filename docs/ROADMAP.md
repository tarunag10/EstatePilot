# Roadmap and limitations

**Now (research release):** testate/intestate/complex estate inventories, manual IHT route, LPA date preflight, simulated approval, simplified wills instructions, accounts and trust registers, evidence-linked offline assistance, curated fixtures.

**v0.2 shipped:** practice portfolio, blank fictional intake, source inspector, actionable findings, review brief, visual summaries, confirmed reset and revision-safe undo. Conservative re-review controls for edited evidence, probate inputs and LPA signatures. See [product upgrade](PRODUCT-UPGRADE.md).

**v0.4 review:** printable draft reports, explicit incomplete cash reconciliation, stricter role/witness and LP3 same-day checks, evidence/approval re-review safeguards, executable fictional evaluation cases.

**v0.5:** dedicated document previews, clearly distinguished file types, limited fictional draft wills in HTML and Word, separate instructions/report, plain-language UI, working correspondence dialog.

**Next (supervised discovery):** practitioner interviews; map full variants of probate applications, grants with will annexed, renunciation, non-standard/signing-by-direction LPAs, joint attorney applications, applicable form versions and continuation sheets; formal rule review; build independent gold set. Improve party/evidence consistency and edge cases with reviewers.

**v0.6 shipped:** validated local browser persistence of fictional work, multi-step undo, matter deletion, practice backup export/import, exact subtotal arithmetic, input hardening, error and not-found screens, workspace icon, deployment security headers and a single `npm run verify` release check. See [README](../README.md#v06-workspace-hardening).

**Then (prototype hardening):** authentic document ingestion and exact page/offset provenance, secure DOCX export, file hashes and signed revision approvals; database-backed version history, role checks, tenant isolation, secure network model adapters, fully validated trust/IHT workflow, accounting journals and opening/closing schedules. Integrations only with owners' consent.

**Pilot only after approval:** security and privacy review, DPIA/retention controls, insurance and risk review, practitioner validation, independent accessibility/usability review, incident and support procedures. Measure outcomes; no claim of readiness today.

Limitations: no actual file ingest/OCR, exhaustive mandatory form field/version engine, complete tax reporting or valuation rules, entitlement calculator, full grant application or filing, legally validated will drafting or execution, STEP-account schedules, financial journal, trust registration or E-signature. User edits are kept only in this browser's local storage (device-local, unencrypted, cleared by reset or browser data deletion) and approval is a simulated control, not audit-grade. Dates do not establish actual signing chronology. No real practitioner observations or accuracy benchmark. Money uses exact integers within bounded individual amounts; no currency conversion, interest, IHT or capital/income accounting. Only fictional scenarios are suitable for this release.
