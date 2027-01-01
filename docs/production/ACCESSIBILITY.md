# Accessibility statement and known gaps

**Template and control record — not legal advice.** This is an accessibility statement template and
record of what has been tested in the EstatePilot demonstration. It is not legal advice, not a
certification of WCAG conformance and not an independent audit. Sources are listed under "Sources"
and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Repository owner for the demo; firm accessibility lead for a production deployment |
| Version | January 2027 |
| Review date | 1 July 2027, or after any significant interface change or audit |

## Purpose

To state the accessibility target, describe the testing that has actually been carried out, list
known gaps honestly, and set out what a firm must do before publishing its own statement.

## Scope

- **In scope:** the EstatePilot workspace in `app/` (practice overview, matter views, editors,
  dialogs, documents workspace, exports) and the static Vercel demonstration.
- **Out of scope:** the firm's wider website; third-party services such as HMCTS, HMRC, OPG,
  GOV.UK Pay and GOV.UK Notify; Vercel's hosting interface.

## Commitment and target

The design target is **WCAG 2.2 level AA**. The workspace uses semantic HTML, native dialog elements,
visible labels and headings, keyboard-reachable controls and responsive layouts. The public sector
accessibility regulations for websites and mobile applications apply to public sector bodies, not to
a private firm's tool; the GOV.UK guidance on those requirements is used here as a reference for good
practice, not as a legal duty on this repository. Automated checks are not a substitute for manual
and assistive-technology testing.

## Testing that has been carried out

The following is recorded in `docs/TEST-RESULTS.md`; refer to that file for the exact runs and
environment notes.

| Test | Result recorded |
| --- | --- |
| Selected axe WCAG 2 A/AA and 2.1 A/AA scans in Playwright (Chromium) | Zero violations in the scanned states: overview, portfolio, new-matter dialog, LPA signing and review, evidence register, accounts ledger, wills and trusts views, documents workspace |
| Colour contrast | An early scan flagged insufficient contrast on matter IDs (4.48:1); the foreground colour was darkened and the browser suite rerun |
| Keyboard and interaction | Semantic headers and a keyboard action were tested; dialogs are native and close with Escape |
| Responsive layout | Overflow checks at 320–1440 CSS pixels; a 12px toolbar overflow at 320px and a compressed summary at 390px were found and fixed |
| Browser projects | Chromium by default; Firefox and WebKit projects are configured and were reported as passing in a local follow-up run with environment workarounds |

## Known gaps and limitations

- No independent WCAG 2.2 AA audit has been carried out, and no claim of full conformance is made.
- Automated axe scans cover selected states and rules only; they do not test all WCAG success
  criteria or all user journeys.
- Screen-reader testing with NVDA, JAWS or VoiceOver is not recorded.
- Keyboard-only completion of every journey is not recorded as a systematic test.
- Exported Word, HTML, CSV and print/PDF outputs have not been checked against accessibility
  checkers; Word package structure was validated, but the files were not opened in desktop
  Microsoft Word.
- The optional local AI adapter output is untrusted draft text and its readability has not been
  evaluated.
- No accessibility statement with a feedback contact has been published for the demo; a firm
  deployment must publish one with a contact route and a response commitment.
- Focus appearance and reduced-motion behaviour have not been separately audited.

## Controls

- **Implemented in the repository:** semantic HTML, native dialogs, visible labels and headings,
  keyboard-reachable controls, responsive layouts, automated axe scans in the browser suite and
  recorded fixes for contrast and overflow defects.
- **Operator action required:** independent WCAG 2.2 AA audit, assistive-technology testing,
  published statement with a feedback contact, accessibility testing of exported documents, and
  accessibility in procurement and design review.
- **Out of scope:** the firm's wider website, third-party services and legal advice on accessibility
  duties applicable to the firm.

## Operator action required

1. Commission an independent accessibility audit of the deployed product against WCAG 2.2 AA,
   including assistive-technology testing.
2. Fix or record accepted exceptions; publish a dated accessibility statement with a feedback route.
3. Include accessibility in procurement, design review and definition of done.
4. Test exported documents and printed outputs for accessibility.
5. Repeat testing after significant interface change and at the review date.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Accessibility statement and known-gaps record | Implemented in repo | This document |
| Automated axe scans in the browser suite | Implemented in repo | `tests/browser/`, recorded in `docs/TEST-RESULTS.md` |
| Contrast defect found and fixed | Implemented in repo | Recorded in `docs/TEST-RESULTS.md` |
| Responsive overflow checks (320–1440 px) | Implemented in repo | Recorded in `docs/TEST-RESULTS.md` |
| Native dialogs, semantic headings and keyboard-reachable controls | Implemented in repo | `app/workbench.tsx`, `app/page.tsx`, `app/documents.tsx` |
| Independent WCAG 2.2 AA audit and assistive-technology testing | Operator action required | Not carried out |
| Published accessibility statement with feedback contact | Operator action required | Not published |
| Exported document accessibility testing | Operator action required | Not carried out |
| Legal advice on accessibility duties applicable to the firm | Out of scope | Template only |

## Sources

- [W3C: Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [GOV.UK: Understanding accessibility requirements for public sector bodies](https://www.gov.uk/guidance/accessibility-requirements-for-public-sector-websites-and-apps)
- [GOV.UK: Make your website or app accessible and publish an accessibility statement](https://www.gov.uk/guidance/make-your-website-or-app-accessible-and-publish-an-accessibility-statement)
- [GOV.UK: Meet the requirements of equality and accessibility regulations](https://www.gov.uk/guidance/meet-the-requirements-of-equality-and-accessibility-regulations)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
