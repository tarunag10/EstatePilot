# EstatePilot product requirements · v0.1 research prototype

**Audience:** private client solicitors and support staff in England & Wales; legal software PMs, engineering teams and evaluators. **Status:** discovery hypothesis and functional prototype, not a validated commercial product. No practitioners interviewed for this release.

## Product hypothesis

An evidence-first pre-submission workspace can reduce avoidable rework, make supervision more efficient and improve visibility of why a file is not ready. Existing practice management products cover more of the end-to-end matter. EstatePilot explores the review layer, not replacing a firm's document, accounting or filing platforms.

## Personas

| Persona (fictional composite) | Goal | Pain hypothesis | Success |
| --- | --- | --- | --- |
| Private client paralegal, Priya | Collect valuations, parties and evidence | Repeated chasers, spreadsheets, missing records | One list of evidenced gaps, draft requests |
| Supervising solicitor, Jo | Review complex cases and approve readiness | Context switching and hidden assumptions | Traceable issue-to-source records, approval history |
| Probate fee earner, Alex | Establish route, prepare application and administer estate | Inconsistent valuations and joint ownership ambiguity | Reliable inventory and route checkpoints |
| LPA specialist, Sam | Avoid signing and registration errors | Dates recorded out of order or absent pages | Repeatable preflight with explicit ambiguities |
| Finance/administration clerk, Morgan | Draft estate cash accounts | Missing postings and spreadsheet mismatches | Exact arithmetic and traceable reconciliation |
| Product owner, Taylor | Validate repeatable workflow and adoption | Feature lists without evidence of workflow fit | Testable outcomes, interview observations |

## User journey

1. Open fictional case; verify jurisdiction and matter type. Real firm would perform conflict, client identity, authority, engagement and safeguarding steps first.
2. Capture parties, relationships and structured instructions. Keep source evidence extract separate from interpretation.
3. Register original document and dated valuations. Record unknown values as null, not zero. Confirm source manually.
4. Run deterministic readiness checks. Open missing values, conflicting dates, signature order, document/witness or duplicate findings. Review official source links.
5. Draft correspondence, resolve gaps and record independent practitioner checkpoints. Choose tax route independently, do not infer from totals.
6. Review remaining advisory findings and record fictional approval with rationale. Changes supersede earlier approval.
7. Export draft JSON record/CSV ledger; real user would separately use approved filing/case management system. No autonomous submission.
8. Track administration: collection, liabilities, taxes, distributions and final accounts; this prototype records plan/review checkpoints, not end-to-end operational case management.

## Problem statements, backlog and acceptance criteria

| Priority | User story / problem | Acceptance criteria | Evidence classification |
| --- | --- | --- | --- |
| P0 | As a probate assistant I need a structured inventory so missing value never appears as zero | unknown count; precise pence; missing date/evidence/ownership blockers; joint ownership advisory; totals labelled recorded, not IHT | Sourced valuation requirement + design hypothesis |
| P0 | As a solicitor I need to review route and IHT readiness | testate requires confirmed will/death evidence; intestate review; explicit manual IHT route; full-account code checkpoint; no calculated tax | Sourced, simplified gate |
| P0 | As an LPA reviewer I need to check signature order | donor prerequisites and §9 before §10 before all §11 before §15; same date unresolved until practitioner confirms; absent witness details flagged | LP12 sourced, supported simplified single-applicant case |
| P0 | As supervisor I need review provenance | evidence IDs, quotes, rule sources; active approval requires no blockers, name/rationale; edit invalidates approval | Design/approval assumption |
| P0 | As an evaluator I need a no-key demo | eight labelled scenarios; no external requests; validated local browser persistence; reset; backup export/import; responsive accessible controls | User requirement |
| P1 | As a wills drafter I need structured instructions | people graph, appointments, gifts, residue totals, capacity/undue influence prompts, witness checklist, separately labelled HTML/Word illustrative will and JSON data exports | Sourced legal prompts + workflow assumptions |
| P1 | As accounts clerk I need to identify reconciliation mismatch | exact pence; separate receipts/realisation/expense/distribution; discrepancy; CSV injection mitigation | Arithmetic + design hypothesis |
| P1 | As trustee support I need an administrative register | people, assets, TRS review, deed review | HMRC source + assumption |
| P1 | As fee earner I need draft assistance | offline quotes and template correspondence; optional provider output is review-only and traceable; no automated conclusions | Design assumption |
| P2 | As firm admin I need durable matter history and integrations | tenant isolation/auth roles, approved retention, immutable audit, secure export and filing adapters; explicitly not implemented | Unvalidated customer hypothesis |
| P2 | As researcher I need assess actual error reduction | prospective supervised tests with baseline comparison; independently labelled corpus; no fabricated ROI | Unvalidated hypothesis |

## Success metrics (proposed, not measured)

- Task completion: % of participants completing probate triage and correcting an LPA issue without coaching; target ≥80% in usability pilot, not measured.
- Median time to identify seeded blockers compared to incumbent process, measured with matched tasks; no claimed improvement.
- False positives/negatives against practitioner independently labelled scenarios; zero missed high-risk blockers is proposed pilot gate, not a guarantee.
- Evidence trace rate: share of surfaced findings with existing source or explicit missing-source status.
- Approval integrity: 100% of attempted approvals with blockers prevented in evaluation; revision invalidates approval.
- Adoption: voluntary reuse, interview interest, subjective perceived usefulness; no user feedback collected yet.
- Operational safety: zero real-data exposure, zero unintended filing or payment, accessibility findings triaged and re-tested.

## Out of scope

Legal advice or tax approval, mental capacity determinations, statutory entitlement calculations, complete LPA form/version checks, actual document extraction, automatic filing, real probate accounts, commercial hosting of client data, digital signatures. Require private-client solicitor validation before handling real matters.
