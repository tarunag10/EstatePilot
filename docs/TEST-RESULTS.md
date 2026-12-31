# Verification results — 31 December 2026

Local clean prototype worktree, Linux, Node v24.24.0, npm 11.21.3, Next 16.5.3. No real client material, legal filing, provider spend or live model calls.

| Command | Actual outcome |
| --- | --- |
| npm install | Success (370 packages installed; package lock retained) |
| npm run lint | Passed, no ESLint errors or warnings on final code |
| npm run typecheck | Passed |
| npm test | 25/25 passed: domain, financial, evidence, dates, duplicate records, approval, exports, adapter mock |
| npm run build | Passed; static export routes generated |
| npm run test:browser | 6/6 passed against exported production output served over loopback |
| npm audit --omit=dev | Registry response reported 0 known production dependency vulnerabilities at the time of check (not a security guarantee) |

Browser installer CDN returned HTTP 403 in this execution environment; used an isolated npm-distributed Chromium executable for local tests via PLAYWRIGHT_CHROMIUM_EXECUTABLE. Normal CI installs Playwright Chromium. Final browser suite checks probate navigation, correspondence and export; blocked and superseded approval; LPA signing conflict; accounts discrepancy correction; mobile navigation/no document overflow; axe WCAG 2 A/AA and 2.1 A/AA on default overview; evidence assistant and rendered desktop/mobile layouts. Screenshots visually inspected. No claim of full WCAG conformance, cross-browser compatibility or exhaustive UX testing. Earlier duplicate evidence-reference key warning fixed by deduplication; final production tests passed.

Unit tests cover positive, negative, ambiguous and adversarial cases. The provider test uses mock transport, not a real network call. Accuracy, throughput, customer adoption, legal validity and production security have not been evaluated. The source register and deterministic checks are a research baseline; independent qualified practitioner review remains required.

CI workflow is included but remote Action status is not asserted here. Deployment, if created, is separate from existing production services.

## v0.2 regression and design verification — 31 December 2026

| Check | Observed result |
| --- | --- |
| ESLint | Pass |
| TypeScript | Pass |
| Node unit/integration tests | 32/32 pass |
| Next.js static production build | Pass |
| Playwright Chromium procedures | 12/12 pass against production export |
| Selected axe WCAG 2 A/AA and 2.1 A/AA checks | No violations in scanned overview, portfolio, new-matter dialog, LPA signing and review, evidence register and ledger states |
| Responsive checks | All five workflow visualisations checked at 1440×900 and 390×844, no horizontal document overflow |
| Visual QA | Before/after desktop and mobile; portfolio, LPA overview, exact evidence modal manually inspected |

The first redesigned overview scan flagged insufficient contrast on the matter IDs (4.48:1); darkened that foreground colour and reran the complete browser suite. Local Chromium uses the isolated executable described above. New tests cover portfolio filtering, blank fictional intake, blocker navigation, exact evidence inspection and Escape, text review brief downloads, undo and reset controls, repeat approval safeguards and dependent check invalidation. No client records or external AI calls; no legal accuracy, usability study, full WCAG conformance, cross-browser guarantee, or customer adoption claim.

## v0.3 document-first interface — 31 December 2026

| Check | Observed result |
| --- | --- |
| ESLint and TypeScript | Both passed |
| Node unit/integration tests | 32/32 passed, no domain-rule changes |
| Next.js static production build | Passed |
| Playwright Chromium | 14/14 passed on final production export (37.3 seconds in this environment) |
| Selected axe checks | Zero violations in the scanned overview, portfolio, dialog, LPA signing and review, evidence and ledger states |
| Responsive verification | 320, 390, 768, 1024 and 1440 CSS pixel widths: document-level overflow checks passed; all five module visualisations tested at 390 and 1440 |
| Visual and interaction QA | Before/after desktop, probate and LPA overview, signing checks, evidence inspector, mobile portfolio and compact register; semantic headers and keyboard action tested |

Initial compact-width regression exposed 12px toolbar overflow at 320px; fixed the narrow repository control while retaining its accessible name. Manual visual check found a compressed summary at 390px; corrected flex sizing, added a regression assertion and reran the entire suite. This is an actual local Chromium result, not cross-browser certification, full WCAG conformance, or practitioner validation. No legal logic or production services changed; fictional data only.
