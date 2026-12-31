# EstatePilot v0.2: prototype product audit and design

## Objective

Upgrade the existing research prototype into a coherent practice workspace for product evaluation and supervised practitioner research. Preserve the public source-available licence, all existing modules, synthetic-only scope and the approval boundary. No existing CodeCounsel repositories or other deployed services are changed.

## Audit and decisions

Audit based on the v0.1 production export rendered at 1440×1000 and 390×844, source inspection, and exercising the rebuilt prototype in Chromium. This is not practitioner usability research.

| Journey / observed problem | v0.2 change | Test or acceptance |
| --- | --- | --- |
| Practice entry: no portfolio-wide view, no structured new matter | practice dashboard with derived totals, status/search filters and blank synthetic workflow templates | portfolio counts, open matter, create matter |
| Probate overview: form and repeated status dominate; blockers not navigable | prioritised readiness and next-action cards; direct section/record navigation; recorded asset and debt chart | known values unchanged, unknowns excluded; target navigation |
| LPA: signing information spread through edits with only generic sequence bar | recorded-date visualisation and exact-source inspector; missing section group and orphan signature checks | adverse fixtures, date checks, form type / signing changes reopen confirmation |
| Evidence review: links navigate to generic register | accessible modal with exact extract, record metadata and link to highlighted editable evidence | keyboard Escape and source navigation |
| Wills/accounting/trusts: primarily form-driven | residue instruction visual; cash reconciliation comparison; financial position for trusts | summaries derived from deterministic data, not legal outcomes |
| Editing: reset immediately discards work; prior confirmations may persist | confirmation dialog, undo as a fresh revision, explicit re-review of affected checks and tax route | review becomes superseded; undo cannot revive it |
| Exports: JSON or ledger CSV only | plain-text review brief with findings, evidence IDs/excerpts, official guidance and review notes | fixture and download test |
| Mobile: register and navigation dominate | responsive panels, scrollable tabs, compact register and explicit return-to-matters control | mobile viewport checks and visual inspection |

## Visual language

Original EstatePilot identity, using a calm evergreen rail and neutral paper-like surfaces; system sans-serif stack, stronger type hierarchy, compact segmented navigation, coherent control sizes, spacing, restrained shadow and border, meaningful status labels/icons, native accessible dialog and form controls. Reduced-motion preference respected. Charts are CSS visual comparisons with exact values and text context, not invented progress percentages. No decorative stock imagery because this is a working legal matter tool.

Apple's official [Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles) and [Layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout) informed the choices (reviewed 31 December 2026): focus on task, user control/recovery, consistency, clarity, progressive disclosure and adaptive layout. The named Apple design and UI/UX Pro Max skill packages were not present in the available skill list or filesystem; this is an independent design system, not a claim to have used those unavailable packages or replicated an Apple interface.

## Safety and scope

The review brief is not a formal legal opinion. Counts only represent prototype findings. Financial chart is not a probate, IHT or trust tax valuation. LPA dates do not establish actual chronology, and page group checklist is not an OPG form parser. The new rule changes are conservative prototype data-consistency controls; not a new statutory interpretation. New matters are blank practice templates, not legal forms. User-editable information remains in memory; a page refresh discards it. Review history is simulated, not audit-grade. No real client records, cloud AI or filings.

## Remaining prioritised work (not built)

1. **P0 validation:** qualified practitioner review of supported rules, exceptions and latest forms; think-aloud tests with private client solicitors; measure completion time and missed findings, not assumed ROI.
2. **P1 supervised pilot:** consented authentication, encrypted tenant-isolated matter persistence, immutable revision log, exact page-level document provenance, redaction and retention, approved provider adapter. No pilot before privacy/security review.
3. **P1 richer private client workflow:** grant variants, non-standard LPAs, complete form/version engine, valuation interest and estate accounting schedules only with validated rules and source register. No autonomous filing or tax decisions.
4. **P2 integration:** evaluate permitted CodeCounsel integrations, export DOCX and PDF packs and practitioner-approved practice management connectors. Independent test corpus and measured adoption before launch.

See the original [PRD](PRD.md), [roadmap](ROADMAP.md) and [verification results](TEST-RESULTS.md).
