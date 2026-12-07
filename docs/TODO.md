# TODO

## Required for Final Submission

- [ ] Include the intended documentation files in the eventual reviewed submission change set.

## Gold Team Implementation Requirements

- [x] Coordinate credential, session, API, request-security and recovery policies with the backend.
- [x] Implement email/password Login and Register using the accepted wireframes/shared UI.
- [x] Integrate session verification, expiration, server-confirmed logout and account controls.
- [x] Gate private saved workflows while retaining public exploration and safe public drafts.
- [x] Clear private state on account changes, reject stale responses and preserve uncertain-write safeguards.

## Final Validation

- [ ] Run applicable unit, lint, type, build, default browser and owned normalized regression checks after implementation.
- [x] Verify guest/User A/User B behavior, expiration, logout and private-state isolation through the real backend.
- [x] Verify no automatic mutation replay after authentication recovery or lost responses.
- [ ] Recheck all eight views, responsive header clearance, keyboard access and contained scrolling.
- [ ] Reconcile documentation with completed authentication and verify authorized deployment readiness.

## Known Limitations

- Saved scenarios and predictions require a verified session. Other users’ and legacy ownerless records remain inaccessible; service credentials never establish record ownership.
- Full normalized certification and deployment readiness remain deferred. The normalized fixtures now establish their own authenticated owner; that complete suite has not been run for this integration.
- Research/evidence exclusions remain explicit; retrospective results do not prove prospective accuracy.
- A previously observed intermittent backtesting timeout remains a historical integration risk; see [verification evidence](testing.md#verification-evidence).
- Dated local test results do not certify the current hosted application.
- The approved wireframe ZIP is distributed separately; it is ignored by Git and excluded from Docker contexts.

## Future Improvements

- Optional component/token consolidation requires demonstrated benefit and is not required for Tasks 13–14.
- Recovery/settings/social sign-in and other excluded account features require separate scope approval.

See [architecture](architecture.md), [development](development.md), [testing](testing.md)
and the single [Gold Team implementation guide](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/development.md#gold-team-implementation-guide).
Authentication integration is complete locally. Final application certification and deployment remain pending.

## December 7, 2026 — Frontend authentication integration

- Merged `member/nikita-auth` (`31f7ffa`, PR #13) into `member/wes` without conflicts; retained login/register forms, validation, account controls and styling.
- Reconciled with backend `889a9a9`: `/api` session cookie, separate legacy-cookie expiry, private-only cookie forwarding, CSRF validation, trusted origin/forwarding checks and server-only service credentials.
- Added session revalidation, cross-tab transitions, stale-response rejection, private-state clearing, guest preview retention through login and explicit login links for saved workflows. Uncertain writes remain manual recovery operations.
- Added the isolated `scripts/test-auth.py` runner for real PostgreSQL, Flask and Next gateway/browser coverage. It also builds production output and runs default Home/Content/Demo regressions; it does not run final normalized certification.
- Corrected password reveal spacing and touch targets; checked account layouts at 320, 390, 768 and 1440px.
- Focused verification passed: 535 Vitest tests, five real auth integration/browser cases, 36 default browser cases, lint, typecheck and production build; plus 52 lifecycle, 11 runner-safety and two Compose checks. Full final certification remains unchecked above.
- See [testing](testing.md#focused-authentication-integration) for commands, scope and evidence limitations.
