# TODO

## Required for Final Submission

- [x] Include the intended documentation files in the eventual reviewed submission change set.

## Gold Team Implementation Requirements

- [x] Coordinate credential, session, API, request-security and recovery policies with the backend.
- [x] Implement email/password Login and Register using the accepted wireframes/shared UI.
- [x] Integrate session verification, expiration, server-confirmed logout and account controls.
- [x] Gate private saved workflows while retaining public exploration and safe public drafts.
- [x] Clear private state on account changes, reject stale responses and preserve uncertain-write safeguards.

## Final Validation

- [x] Run applicable unit, lint, type, build, default browser and owned normalized regression checks after implementation.
- [x] Verify guest/User A/User B behavior, expiration, logout and private-state isolation through the real backend.
- [x] Verify no automatic mutation replay after authentication recovery or lost responses.
- [x] Recheck all ten views, responsive header clearance, keyboard access and contained scrolling.
- [x] Reconcile documentation with completed authentication and review local production configuration, migrations and deployment risks.
- [ ] Verify the hosted environment and live application under a separately authorized deployment.

## Known Limitations

- Saved scenarios and predictions require a verified session. Other users’ and legacy ownerless records remain inaccessible; service credentials never establish record ownership.
- Local full-stack certification passed on December 7, 2026; hosted deployment readiness remains unverified. Normalized fixtures establish their own authenticated owner and explicit trusted origin.
- Research/evidence exclusions remain explicit; retrospective results do not prove prospective accuracy.
- A previously observed intermittent backtesting timeout remains a historical integration risk; see [verification evidence](testing.md#verification-evidence).
- Dated local test results do not certify the current hosted application.
- The approved wireframe ZIP is distributed separately; it is ignored by Git and excluded from Docker contexts.

## Future Improvements

- Optional component/token consolidation requires demonstrated benefit and is not required for Tasks 13–14.
- Recovery/settings/social sign-in and other excluded account features require separate scope approval.

See [architecture](architecture.md), [development](development.md), [testing](testing.md)
and the single [Gold Team implementation guide](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/development.md#gold-team-implementation-guide).
Authentication integration and final local application certification are complete. Hosted deployment remains pending.

## December 7, 2026 — Frontend authentication integration

- Merged `member/nikita-auth` (`31f7ffa`, PR #13) into `member/wes` without conflicts; retained login/register forms, validation, account controls and styling.
- Reconciled with backend `889a9a9`: `/api` session cookie, separate legacy-cookie expiry, private-only cookie forwarding, CSRF validation, trusted origin/forwarding checks and server-only service credentials.
- Added session revalidation, cross-tab transitions, stale-response rejection, private-state clearing, guest preview retention through login and explicit login links for saved workflows. Uncertain writes remain manual recovery operations.
- Added the isolated `scripts/test-auth.py` runner for real PostgreSQL, Flask and Next gateway/browser coverage. It also builds production output and runs default Home/Content/Demo regressions; it does not run final normalized certification.
- Corrected password reveal spacing and touch targets; checked account layouts at 320, 390, 768 and 1440px.
- Focused verification passed: 535 Vitest tests, five real auth integration/browser cases, 36 default browser cases, lint, typecheck and production build; plus 52 lifecycle, 11 runner-safety and two Compose checks. Full final certification was subsequently completed below.
- See [testing](testing.md#focused-authentication-integration) for commands, scope and evidence limitations.

## December 7, 2026 — Final full-stack certification

- Backend `make test`: 2,034 passed, five pinned-source cases reserved for certification. Full `make certify`: 2,039 passed (1,489 unit, 550 integration), zero skipped; combined statement/branch coverage 96.257095% against the unchanged 95% gate.
- Frontend: 535 unit/component tests in 36 files; 52 lifecycle/configuration, 11 runner-safety and two Compose checks; lint, typecheck and production builds passed. Docker `make test` and `make _e2e` passed.
- Full normalized integration: 54 browser cases and 36 default regressions passed against the integrated backend source. Real historical data, public previews, private saved workflows, uncertainty recovery, tournaments and backtesting passed.
- Real account acceptance: five browser cases plus 36 default regressions passed, including guest/register/login/logout, refresh, expiration, User A/B and ownerless-record isolation, populated cross-tab private-state clearing and no automatic mutation replay.
- Captured all ten views at 320, 390, 768 and 1440px: 40 primary captures, plus the normalized run's section captures (148 normalized images total). Reviewed representative desktop/mobile and account captures.
- Confirmed fixture corrections: explicit guest session in isolated default browser tests; trusted origin scoped only to the normalized Next process. Product source and security checks are unchanged. Auth screenshot setup resets scroll/focus and excludes development-tool chrome.
- Reviewed both repositories' documentation, migration compatibility, PostgreSQL-only application configuration, production image and team/source preservation. No push, master merge, deployment or production database changes.
- Consolidated local HTML report, exact timings, failed attempts, coverage, screenshots and cleanup receipts: sibling directory `goalstats-full-certification-2026-12-07/report.html` (local evidence, not published).

## December 7, 2026 — Release qualification

- Verified certified baseline, fetched remote references and reviewed master divergence and teammate preservation. No release operations performed.
- Corrected deployment documentation to require the explicit trusted frontend origin. Frontend native/Docker launchers now supply their advertised loopback origin; gateway security is unchanged.
- Release and academic qualification remain BLOCKED on provider configuration/revision evidence, backup and isolated restore rehearsal, and final rubric deliverables (including personal reflections and Canvas requirements).
- See [release gate](release.md). Consolidated local report: sibling `goalstats-release-readiness-2026-12-07/report.html`; original full certification evidence is preserved.

## December 7, 2026 — Manual registration regression

- Reproduced real browser 403 at `127.0.0.1:3001`: Next normalized its request URL to `localhost`, while Host/Origin/forwarding headers correctly identified `127.0.0.1`. The already-running process predated launcher origin configuration.
- Corrected the shared gateway's development-only loopback handling, requiring exact Origin/Host/port agreement and retaining CSRF/forwarding checks. Production and Vercel remain strict.
- Expanded real authentication tests to unconfigured Next, both hostnames and the native launcher; added isolated production-mode Docker/HTTPS/PostgreSQL coverage. Prior runner origin injection had hidden this failure.
- Manual and automated evidence: sibling `goalstats-registration-fix-2026-12-07/`. Hosted release/submission blockers remain unchanged.
- Verification passed: 551 unit/component tests, 53 lifecycle checks, two Compose checks, lint/typecheck, native and Docker production builds, five existing real-auth cases plus 36 default browser cases, 54 normalized integration cases, and seven explicit account workflows with 35 negative browser checks across the running local app, unconfigured Next, native launcher and production HTTPS runtime.

## Approved guest policy — December 7, 2026

- [x] Compare prior public-interaction requirements and record the approved stricter [access policy](access-policy.md).
- [x] Protect selections, filters, details, calculations and saved workflows across four preview views; preserve the other six views.
- [x] Enforce sessions independently in Flask and forward credentials through the existing gateway.
- [x] Reset Teams alongside other feature state on logout, expiry and account changes.
- [x] Complete focused backend and real-browser regression evidence: 344 backend integration tests, 573 frontend unit tests, 7 real account/policy cases, 54 normalized feature cases, 36 default regressions, and both launcher/origin checks passed. Lint, formatting, type checks and production build passed.

- [x] Correct saved-scenario Save readiness: wait for the team catalog before validation/PATCH; deterministic delayed-catalog regression preserves the no-replay guarantees.

## Approved workspace corrections C01–C06 — December 7, 2026

- [x] C01: Enclose the complete functional workspace in native inert semantics and retain native disabled form behavior; keep account actions outside.
- [x] C02: Preserve public shell and headings during verification/unavailability; restore private state only after authentication.
- [x] C03: Reuse AccountControls and signed-in return navigation in AuthLayout without changing teammate form implementations.
- [x] C04: Share compact token-based prompts and whole-workspace dimming; retain Teams’ safe tabbed preview and remove duplicate guest notices.
- [x] C05: Reuse one explicit four-state session store, revision-scoped request deduplication, stale-response protection and account-scoped recovery.
- [x] C06: Closed after three unchanged isolated small-mobile repetitions, then 54/54 complete normalized workflows and 36/36 default regressions. Quiet-run prediction reads took 33–54 ms in the browser and 3–14 ms in Flask; no application SQL exceeded 10 ms. Resource contention is the best-supported explanation for the previous delay; no application, assertion, security, numerical or timeout changes were needed. L05, T11 and VIEW04 are PASS; evidence and the prior failure remain in sibling `goalstats-workspace-access-corrections-2026-12-07/report.html`.
- Manual/visual acceptance remains with Wesley. No commits, pushes, merges or deployments are authorized by these checks.
