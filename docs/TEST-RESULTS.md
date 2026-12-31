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
