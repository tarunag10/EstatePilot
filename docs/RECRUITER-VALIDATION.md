# LEAP Estates workflow alignment and interview readiness

**31 December 2026.** Public product research, not a statement of LEAP's recruitment criteria, endorsement, internal roadmap or comparative performance. EstatePilot is an independent fictional research prototype, not a substitute for LEAP or a production private-client system. The following comparison uses publicly described capabilities and official guidance; the proposed gaps are EstatePilot's, not assertions of deficiencies in LEAP.

| Publicly described capability / practitioner need | EstatePilot demonstration | Remaining gap |
| --- | --- | --- |
| Single-entry matter management for probate, wills, LPAs and trusts | Shared structured matter record; five workflows; practice register and search | Secure persistence, firm-wide client/matter relationship, permissions, case allocation and integration |
| Automated forms, documents and correspondence | Evidence-linked valuation request, JSON/CSV/text and printable HTML; reusable structured data | No prescribed HMCTS/OPG forms, Microsoft Word integration, precedent automation or submission; version-controlled template mapping needs legal review |
| Estate administration, asset valuations and inheritance tax | Testate/intestate cases, valuation evidence, ownership flags, manual IHT reporting path, grant readiness and stage tracking | Full grant variants, entitlement, tax schedules and tax calculation/verification; no autonomous legal conclusions |
| Estate accounts and reconciliation | Integer-pence cash ledger, missing value gating, discrepancy detection and printable cash report | Full STEP-format accounts, capital/income and beneficiary accounts, reserves, bank feed, independent practitioner acceptance |
| Wills and LPA workflow | Beneficiary/appointment/gift records; LP1F/LP1H date, witness and page checks | Drafting and execution variants, complete field and form-version validation, WillSuite/other integrations; qualified review |
| Document management and retrieval | Synthetic evidence register, exact excerpt inspector, source IDs, review history | Original files, OCR, page-level provenance, secure storage, retention, audit-grade approval |

## Demonstrable product judgement

Show EP-003: distinguish known recorded subtotals from unknown valuations, navigate to the precise source and block simulated approval. Show EP-004: reject reversed signing order, missing witness and unreviewed sections without assuming capacity or validity. Show EP-006: identify the £500 mismatch; clearing a balance makes reconciliation unknown rather than falsely zero. Show a clean case (EP-001 or EP-007), then amend a record and explain the required re-review. Export a readable report from the review panel. These are examples of practitioner control, not measures of legal accuracy.

## Priorities beyond the demo

1. Interview private-client fee earners, assistants and accounts teams. Observe an anonymised task walkthrough, including handoffs, duplicate entry, exception handling and sign-off. Validate the actual product problem, not only the interface.
2. With a qualified reviewer, define document versions, role and timing variants, input provenance and sign-off criteria. Establish independently labelled gold cases and test false positives/negatives separately.
3. Prototype mapping structured records into reviewed correspondence and a prescribed-form field preview. Verify exact field/source mapping, missing/ambiguous data and version compatibility before any output used in practice.
4. Establish persistence, role-based permissions, audit trail, security and privacy requirements before considering genuine client records. Separate evidence from AI output; no automated approval or legal filing.
5. Expand accounts into capital/income, tax/reserves and beneficiary schedules only after accounts practitioners validate presentation and accounting rules.

### Hypotheses and measurements (not measured yet)

- Evidence-linked exception resolution reduces time spent locating evidence: measure median time and completion rate in a controlled fictional task versus current workflow.
- Structured capture reduces repeated typing: measure repeated fields, correction rate and documentation errors.
- Deterministic preflight reduces avoidable omissions: measure issue-level precision/recall against practitioner-labelled examples, separately by criticality and supported scenario.
- Clear approvals reduce ambiguous handoffs: measure proportion of users who correctly distinguish a draft, blocked review and current approval.
- Printable drafts support supervisor review: measure successful export and whether reviewers can trace every substantive recorded value. Do not interpret an export as legal approval.

## Interview prompts

Which exceptions currently consume the most time? How are valuation sources recorded and revisited? When do staff rely on a colleague rather than the software? Which grant and LPA variants are common versus specialist? Which document review gates are mandatory and who owns them? What handoffs happen between fee earners and estate accounts? Where would a suggested action help, and where would it be inappropriate? What evidence would convince a team to adopt a change?

## Source references

- LEAP Estates, [matter management](https://www.leapestates.co.uk/feature/matter-management/), [document automation](https://www.leapestates.co.uk/feature/document-automation/), [estate accounts](https://www.leapestates.co.uk/feature/estate-accounts/) and [WillSuite integration](https://www.leapestates.co.uk/feature/will-building/). Reviewed for described capability, not internal implementation.
- HMCTS, [Apply for probate with MyHMCTS](https://www.gov.uk/government/publications/myhmcts-how-to-apply-for-probate-online/apply-for-probate-with-myhmcts).
- HMRC, [Identify assets and debts](https://www.gov.uk/valuing-estate-of-someone-who-died/identify-assets-debts).
- OPG, [LP12 signing and registration guidance](https://www.gov.uk/government/publications/lasting-power-of-attorney-forms/lp12-make-and-register-your-lasting-power-of-attorney-a-guide-web-version), sections 5, 9–11 and 15.
- GOV.UK, [Distribute the estate](https://www.gov.uk/probate-estate/distribute-the-estate).
- [Legal source register](SOURCES.md), [PRD](PRD.md), [roadmap](ROADMAP.md), [test results](TEST-RESULTS.md).
