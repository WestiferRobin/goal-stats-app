# TODO

## Required for Final Submission

- [ ] Include the intended documentation files in the eventual reviewed submission change set.

## Gold Team Implementation Requirements

- [ ] Coordinate credential, session, API, request-security and recovery policies with the backend.
- [ ] Implement email/password Login and Register using the accepted wireframes/shared UI.
- [ ] Integrate session verification, expiration, server-confirmed logout and account controls.
- [ ] Gate private saved workflows while retaining public exploration and safe public drafts.
- [ ] Clear private state on account changes, reject stale responses and preserve uncertain-write safeguards.

## Final Validation

- [ ] Run applicable unit, lint, type, build, default browser and owned normalized regression checks after implementation.
- [ ] Verify guest/User A/User B behavior, expiration, logout and private-state isolation through the real backend.
- [ ] Verify no automatic mutation replay after authentication recovery or lost responses.
- [ ] Recheck all eight views, responsive header clearance, keyboard access and contained scrolling.
- [ ] Reconcile documentation with completed authentication and verify authorized deployment readiness.

## Known Limitations

- Authentication is not implemented; existing saved records are shared.
- Research/evidence exclusions remain explicit; retrospective results do not prove prospective accuracy.
- A previously observed intermittent backtesting timeout remains a historical integration risk; see [verification evidence](testing.md#verification-evidence).
- Dated local test results do not certify the current hosted application.
- The approved wireframe ZIP is distributed separately; it is ignored by Git and excluded from Docker contexts.

## Future Improvements

- Optional component/token consolidation requires demonstrated benefit and is not required for Tasks 13–14.
- Recovery/settings/social sign-in and other excluded account features require separate scope approval.

See [architecture](architecture.md), [development](development.md), [testing](testing.md)
and the single [Gold Team implementation guide](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/development.md#gold-team-implementation-guide).
Authentication and final application validation remain pending.
