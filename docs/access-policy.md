# Guest access policy — approved December 7, 2026

This policy supersedes earlier requirements allowing anonymous selections, unsaved
predictions, tournament simulations and backtests. The previously observed guest
Teams interactions matched those earlier requirements. The new policy intentionally
restricts them.

| View | Guest | Authenticated user |
| --- | --- | --- |
| Home | Public | Public |
| About | Public | Public |
| Blog | Public | Public |
| Project | Public | Public |
| Login | Public account form | Existing account navigation |
| Register | Public account form | Existing account navigation |
| Matches | Initial catalog preview | Filters, pagination, match details and prediction actions |
| Teams | Initial team preview | Selection, filters, summaries and detailed comparisons |
| Predictions | Initial workspace preview | Calculations and owner-scoped saved records |
| Analytics | Initial workspace preview | Selections, simulations and backtests |

Guests see one compact Login/Register prompt below the public heading and description.
The entire functional workspace is dimmed and natively inert, including links, tabs,
disclosures and focusable regions; native form controls also remain disabled. Public
header/footer navigation stays available during verification and service outages. Authentication restores the existing workflows; it never grants access
to another user's or a legacy ownerless saved record.

## Independent API enforcement

Flask allows unfiltered team and competition catalogs and the initial matches
catalog page. The matches defaults are limit=50 and offset=0; either can be omitted.
Other query values, duplicate parameters, details, summaries, insights, calculations,
and saved records require a valid PostgreSQL session. Unauthorized requests return
401 before domain operations. Existing CSRF checks apply to protected writes.
The production service token authenticates the gateway, not the user.

The Next gateway forwards only the session cookie for protected operations. Browser
requests handle 401 as session expiration, reject stale account responses, and clear
private state. Logout clears the feature state immediately after successful session
revocation, including Teams. Cross-tab changes, focus and existing periodic session
revalidation also restore guest restrictions. Session expiration is always enforced
by the backend; idle browser presentation updates on its next revalidation.

## Verification and manual checks

1. In a private browser, visit all ten views. Public pages and account forms work.
   Each feature view shows its initial preview and login/register prompt.
2. Try changing Teams selections, Matches filters, prediction inputs, and Analytics
   controls. They must remain disabled; follow the login or registration link.
3. Register/login and repeat: controls unlock, Teams details load, and calculations
   work. Saved data remains scoped to the signed-in user.
4. Send direct unauthenticated detail/filter/calculation requests to Flask and the
   Next gateway. Expect 401; initial unfiltered catalogs still return 200.
5. Log out with another feature tab open. Both tabs must lose protected access,
   private results must clear, and refreshing must not restore access.
6. In the owned test database only, expire the test session, then focus the browser
   or perform a protected request. The session must be rejected and controls locked.

Automated coverage is in backend test_guest_policy.py, existing real-database
authorization suites, frontend feature-access/access-policy unit tests, and
tests/auth/guest-policy.spec.ts plus the existing real-account browser suite.
Do not expire sessions or alter records in a shared database for this check.

## Workspace corrections — December 7, 2026

The shared session store exposes `verifying`, `guest`, `authenticated` and
`unavailable`. Only authenticated state permits protected requests. SessionBoundary
owns verification; concurrent checks share one revision-scoped request. AccountControls
and FeatureAccess subscribe to the same store. AuthLayout reuses AccountControls and
provides a signed-in return link while retaining the existing forms.

Verification failure clears rendered private data and the current preview, locks the
workspace and offers an explicit retry. Same-account uncertain-write markers survive;
no mutation is replayed. Account changes, logout and expiration clear account-scoped
state. Public forms are not remounted when initial verification completes.

Tab through each guest workspace: no protected descendant should receive focus.
Login/Register remain reachable. During an owned backend outage, the public shell
and heading remain visible; recover using Retry account check. Repeat after opening
saved results and with another signed-in tab to verify private state clearing.
