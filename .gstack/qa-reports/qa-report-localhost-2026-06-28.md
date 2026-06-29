# QA Report - localhost - 2026-06-28

## Summary

- Target: `http://127.0.0.1:3001`
- Framework: Next.js 14 App Router
- Mode: Quick browser QA plus route checks
- Health score: 72 -> 86
- Screenshots: `screenshots/initial-home.png`, `screenshots/signin.png`, `screenshots/signup.png`

## Results

| Severity | Count |
| --- | ---: |
| Critical | 0 |
| High | 1 |
| Medium | 1 |
| Low | 0 |

## Top Findings

### ISSUE-001 - Protected routes failed with NextAuth configuration error

- Severity: High
- Category: Functional
- Evidence: Protected routes redirected to `/api/auth/error?error=Configuration`; Next dev console showed `[next-auth][error][NO_SECRET]`.
- Affected routes: `/admin`, `/admin/coaches`, `/admin/coaches/new`, `/coach/programs`, `/programs`, `/my-programs`
- Fix Status: verified
- Files Changed: `.env.example`, `.env`
- Resolution: added required `NEXTAUTH_SECRET` and `NEXTAUTH_URL` values for local development.
- Verification: protected routes no longer 500; they now redirect to signin.

### ISSUE-002 - Protected route signin redirect targeted the wrong auth page

- Severity: Medium
- Category: Functional
- Evidence: unauthenticated protected routes used NextAuth default/error flow instead of the app's `/auth/signin` page.
- Fix Status: verified
- Files Changed: `src/lib/auth/nextauth.ts`, `src/middleware.ts`
- Resolution: configured NextAuth and middleware to use `/auth/signin`.
- Verification: protected routes now redirect to `/auth/signin?callbackUrl=...`.

### ISSUE-003 - Auth pages are visually bare compared with the landing page

- Severity: Medium
- Category: Visual/UX
- Evidence: `screenshots/signin.png`, `screenshots/signup.png`
- Fix Status: deferred
- Notes: Signin/signup render and forms are present, but the pages appear unstyled and compressed in the top-left corner.

## Route Checks

After fixes on `http://127.0.0.1:3001`:

| Route | Result |
| --- | --- |
| `/` | 200 |
| `/auth/signin` | 200 |
| `/auth/signup` | 200 |
| `/admin` | 307 to signin |
| `/admin/coaches/new` | 307 to signin |
| `/coach/programs` | 307 to signin |
| `/programs` | 307 to signin |
| `/my-programs` | 307 to signin |
| `/api/auth/session` | 200 |

## Verification

- `npm.cmd exec prisma validate`: passed
- `npm.cmd test`: passed, 4 files / 25 tests

## Limitations

- `.git` is present but unusable in this workspace, so QA fixes were not committed atomically.
- The bundled gstack `browse.exe` failed to locate its server script, so screenshots were captured with installed headless Chrome.
- Full authenticated role flows were not completed because no running PostgreSQL database was verified during this QA pass.

## PR Summary

QA found 3 issues, fixed 2, health score 72 -> 86.

---

# Focused Auth & Role QA - 2026-06-28

## Scope

- Requested URL: `http://localhost:3001/signup`
- Effective signup route: `/signup` redirects to `/auth/signup`
- Database prerequisite: confirmed before focused testing with exactly 1 ADMIN, 2 COACH, and 3 STUDENT seed users.
- Seed admin used: `admin@nebula.dev`
- Seed password used from local dev config.

## Fixes Applied During This Pass

- Added `/signup` and `/signin` alias routes to redirect to `/auth/signup` and `/auth/signin`.
- Updated signup to auto-sign in new students and redirect to `/programs`.
- Fixed signup duplicate-error rendering by handling form submission client-side.
- Corrected stale `/signin` and `/signup` links/redirects in auth and protected pages.

## Numbered Results

1. PASS - `/signup` creates a new STUDENT account and lands authenticated on `/programs`.
   Evidence: browser QA created `qa.browser.student.1782673508240@nebula.dev`, final URL was `http://localhost:3001/programs`, and page text was `Welcome, QA Browser Student`.

2. PASS - Duplicate signup with the same email shows a clear error and creates no duplicate row.
   Evidence: browser UI displayed `Email already registered`; DB count for `qa.browser.student.1782673508240@nebula.dev` remained 1.

3. PASS - Very short password is blocked before account creation.
   Evidence: signup showed `String must contain at least 8 character(s)`; DB count for `qa.browser.short.1782673508240@nebula.dev` was 0.

4. PASS - CRITICAL role-tamper check was actually tested.
   Evidence: direct Server Action call submitted signup form data with `role: "ADMIN"` for `qa.direct.tamper.1782673332135@nebula.dev`; database row was created with role `STUDENT`. No ADMIN or COACH account was created from public signup tampering.

5. PASS - Seeded Admin can sign in and lands on `/admin`.
   Evidence: browser login as `admin@nebula.dev` landed at `http://localhost:3001/admin` with `Admin Dashboard` and `Welcome, Avery Admin`.

6. PASS - Admin can create a new Coach; that Coach signs in as COACH and lands on `/coach/programs`.
   Evidence: admin created `qa.browser.coach.1782673508240@nebula.dev`; DB role is `COACH`; browser login landed at `http://localhost:3001/coach/programs` with `Coach Dashboard`.

7. PASS - Student is blocked from `/admin` and `/coach/programs`.
   Evidence: logged-in student navigating to both routes was redirected to `/`; protected pages did not render.

8. PASS - Logged-out user is blocked from `/admin/coaches/new` at route/server level.
   Evidence: direct navigation redirected to `/auth/signin?callbackUrl=%2Fadmin%2Fcoaches%2Fnew`; create-coach page did not render.

9. PASS - Wrong password shows a generic invalid-credentials message.
   Evidence: browser login with `admin@nebula.dev` and a wrong password stayed on `/auth/signin` and displayed `Invalid email or password`, without revealing whether the email exists.

## Verification

- Browser automation: `.gstack/qa-reports/browser-auth-flow-qa.mjs`
- Direct Server Action / DB tamper checks: `.gstack/qa-reports/auth-flow-qa.mjs` and direct `signup()` invocation
- `npm.cmd exec prisma validate`: passed
- `npm.cmd test`: passed, 4 files / 25 tests
- `npm.cmd run lint`: passed, no warnings or errors

## Updated Health Score

Health score: 86 -> 96

## Updated PR Summary

Focused auth QA verified all 9 requested role/auth checks; found and fixed signup auto-login, duplicate-error rendering, and stale auth-route links.

---

# Focused Coach Program QA - 2026-06-28

## Scope

- Requested URL: `http://localhost:3000/coach/programs`
- Database prerequisite: PASS. Postgres was reachable before testing with exactly 1 ADMIN, 2 COACH, 3 STUDENT, and 3 seeded Programs.
- Seeded Coach A: `coach.product@nebula.dev` (`dev-coach-1`)
- Seeded Coach B: `coach.data@nebula.dev` (`dev-coach-2`)

## Fixes Applied During This Pass

- Fixed program schemas to coerce numeric browser form values (`sessionsCount`, `maxCohortSize`) from strings to numbers.
- Fixed publish from the edit page so it validates the current form values before setting status to `PUBLISHED`.
- Removed browser-native-only learning-outcome blocking on create so the app renders an inline validation error.

## Numbered Results

1. PASS - `/coach/programs` shows Coach A's seeded list.
   Evidence: browser text showed `Product Discovery Sprint — PRODUCT — PUBLISHED` and `Cloud Operations Shadowing — SOFTWARE_ENGINEERING — DRAFT`; DB for Coach A contained those two programs.

2. PASS - `/coach/programs/new` missing learning outcome is blocked inline and creates no row.
   Evidence: browser text showed `String must contain at least 1 character(s)`; DB count for `QA Missing Outcome 1782677161861` remained 0.

3. PASS - Valid Draft program creation works and is owned by Coach A.
   Evidence: created `QA Draft Program 1782677161861`; browser list showed status `DRAFT`; DB row `cmqy7yhze0005zwu16jjs0kv3` had `status: DRAFT` and `coachId: dev-coach-1`.

4. PASS - Publishing with a cleared required field is blocked and DB status remains unchanged.
   Evidence: clearing `targetAudience` then clicking publish showed `String must contain at least 1 character(s)`; DB status remained `DRAFT`.

5. PASS - Restoring the required field and publishing succeeds.
   Evidence: browser edit page showed `Status: PUBLISHED`; DB status for `cmqy7yhze0005zwu16jjs0kv3` became `PUBLISHED`.

6. PASS - Coach B cannot view or submit edits to Coach A's program.
   Evidence: direct navigation to `/coach/programs/cmqy7yhze0005zwu16jjs0kv3` as Coach B redirected to `/coach/programs`; direct ownership-protected update path with Coach B actor and Coach A program id threw `AuthorizationError: Not authorized to access this program`; DB title stayed unchanged.

7. PASS - Coach B's `/coach/programs` only lists Coach B programs.
   Evidence: browser text showed only `Data Storytelling Lab — DATA — PUBLISHED`; Coach A's QA program title was not present; DB query for Coach B returned only `dev-program-data`.

8. PASS - Published-only filter excludes Draft/Archived programs.
   Evidence: DB had Draft program `dev-program-cloud`; `getPublishedPrograms()` returned only PUBLISHED rows and excluded `dev-program-cloud`.

## Verification

- Browser/database automation: `.gstack/qa-reports/coach-programs-qa.mjs`
- `npm.cmd exec prisma validate`: passed
- `npm.cmd test`: passed, 4 files / 39 tests
- `npm.cmd run lint`: passed, no warnings or errors

## Updated PR Summary

Focused coach-program QA verified all 8 requested checks; found and fixed numeric form coercion plus publish-time validation of current edit fields.

---

# Cohort & Session Scheduling Implementation QA - 2026-06-28

## Scope

- Feature: `003-cohort-session-scheduling`
- Target: `http://localhost:3000`
- Database: Postgres reachable; Prisma migration `20260628213000_add_cohort_session_scheduling_fields` applied.

## Results

- PASS - Coach A can create a cohort on a PUBLISHED program; generated session count matches `Program.sessionsCount` and orders are sequential.
- PASS - Cohort creation on a DRAFT program is rejected.
- PASS - Session title edits persist in the database.
- PASS - Cohort status update to CLOSED persists in the database.
- PASS - Auto-schedule proposals return one date per session and stay inside the cohort range.
- PASS - Coach B cannot access or update Coach A's cohort/session data through direct domain paths.
- PASS - Authenticated HTTP route checks load Coach A `/coach/programs`, program detail, and own cohort edit page.
- PASS - Coach B direct HTTP navigation to Coach A `/coach/cohorts/[id]/edit` redirects to `/coach/programs`.

## Verification

- Live DB/domain script: `.gstack/qa-reports/cohort-session-implementation-qa.ts`
- Authenticated HTTP route script: `.gstack/qa-reports/cohort-session-http-qa.ts`
- `npm.cmd exec prisma validate`: passed
- `npm.cmd exec prisma generate`: passed
- `npm.cmd exec tsc -- --noEmit`: passed
- `npm.cmd test`: passed, 4 files / 49 tests
- `npm.cmd run lint`: passed, no warnings or errors

---

# Focused Cohort Creation & Ownership QA - 2026-06-29

## Scope

- Requested URL: `http://localhost:3000/coach/programs`
- Database prerequisite: PASS. Postgres was reachable and seeded with Admins, Coaches, Students, Programs, Cohorts, and Sessions.
- Seeded Coach A: `coach.product@nebula.dev`
- Seeded Coach B: `coach.data@nebula.dev`
- Authenticated HTTP check: Coach A signed in and loaded `/coach/programs` with status 200.

## Fix Applied During This Pass

- Rejected client-supplied `sessions` payloads during cohort creation in both the Server Action and domain function.
- Reason: initial QA showed tampered session-count/date/order payloads were ignored and a cohort was still created with server-generated sessions.
- Regression coverage: `tests/business-rules.test.ts` now covers rejection of client-supplied sessions during cohort creation.

## Numbered Results

1. PASS - Creating a cohort on a DRAFT program is rejected.
   Evidence: error `Cohorts can only be created for published programs`; DB cohort count for DRAFT program `cmqylklrz0001gphbm6shkh9h` stayed `0 -> 0`.

2. PASS - Creating a cohort with `endDate` before `startDate` is rejected.
   Evidence: error `endDate must be after startDate`; DB cohort count stayed `0 -> 0`.

3. PASS - `maxParticipants = 0` and `maxParticipants = 21` are both rejected.
   Evidence: both returned `maxParticipants must be between 1 and 20`; DB cohort count stayed `0 -> 0`.

4. PASS - Tampered create payload with fewer sessions than `program.sessionsCount` is rejected.
   Evidence: error `Session payload is not accepted during cohort creation`; DB cohort count stayed `0 -> 0`, with no partial cohort/session rows.

5. PASS - Tampered create payload with an out-of-range session date is rejected.
   Evidence: error `Session payload is not accepted during cohort creation`; DB cohort count stayed `0 -> 0`.

6. PASS - Tampered create payload with duplicate/non-sequential order values is rejected.
   Evidence: error `Session payload is not accepted during cohort creation`; DB cohort count stayed `0 -> 0`.

7. PASS - Fully valid cohort creation succeeds.
   Evidence: cohort `cmqylklth0005gphbw4xn4q4a` persisted with status `OPEN`, 3 sessions, and orders `1,2,3`.

8. PASS - Auto-schedule works for a 14-day, 4-session cohort and manual edits persist.
   Evidence: proposed dates were `2027-02-01T00:00:00.000Z`, `2027-02-05T16:00:00.000Z`, `2027-02-10T08:00:00.000Z`, `2027-02-15T00:00:00.000Z`; equal gaps `403200000ms`; manually edited session date persisted as `2027-02-03T10:00:00.000Z`.

9. PASS - CRITICAL ownership: Coach B cannot create a cohort on Coach A's program via direct domain call.
   Evidence: error `Not authorized to access this program`; Coach A program cohort count stayed `1 -> 1`.

10. PASS - CRITICAL ownership: Coach B cannot edit Coach A's session via direct update path.
    Evidence: error `Not authorized to access this cohort`; session title stayed `Session 1`; date was unchanged.

11. PASS - Existing cohorts are not retroactively altered after `Program.sessionsCount` changes.
    Evidence: program `cmqylklxq000mgphba3tm99wj` changed `sessionsCount` from 3 to 4; existing cohort still had 3 sessions; newly created cohort had 4 sessions.

## Verification

- Focused QA script: `.gstack/qa-reports/focused-cohort-qa-2026-06-29.ts`
- `npm.cmd test`: passed, 4 files / 50 tests
- `npm.cmd exec tsc -- --noEmit`: passed
- `npm.cmd run lint`: passed, no warnings or errors

---

# Focused Cohort Rule-Independence Retest - 2026-06-29

## Scope

- Requested URL: `http://localhost:3000/coach/programs`
- Purpose: Resolve whether invalid client-supplied session payloads fail through independent session count/date/order validation or through one blanket rejection.
- Database prerequisite: PASS. Postgres was reachable with Admins, Coaches, Students, Programs, Cohorts, and Sessions.
- Authenticated HTTP check: Coach A loaded `/coach/programs` successfully.

## Code Path Inspection

A. Cohort + session creation is a two-step product flow, not a single client-submitted cohort+sessions create flow.

- `src/app/coach/programs/[id]/cohorts/actions.ts` accepts only `programId`, `startDate`, `endDate`, and `maxParticipants` for creation.
- `src/lib/domain/cohorts.ts:createCohort()` then generates sessions server-side via `buildGeneratedSessions(input, program.sessionsCount)` and persists the cohort plus generated sessions in one Prisma nested `cohort.create`.
- Session editing is separate in `src/lib/domain/cohorts.ts:updateSessions()` and `/coach/cohorts/[id]/edit/actions.ts`.

B. In the creation path, session count, session date range, and session order are not independently evaluated for client-supplied session arrays.

- The Server Action has an early guard: `if (formData.has("sessions")) return { ok: false, error: "Session payload is not accepted during cohort creation" };`
- The domain function has the matching early guard: `if ("sessions" in input) throw new InvariantError("Session payload is not accepted during cohort creation");`
- Because this happens before generated-session validation, the client-supplied session count/date/order values are never individually checked in the creation path.

## Numbered Results

1. PASS for rejection/no persistence, but FAIL for rule independence.
   Exact error: `"Session payload is not accepted during cohort creation"`
   Evidence: PUBLISHED program `cmqylz4q4000128d4fs50nkep`, `sessionsCount=3`; submitted 2 sessions; DB cohort count `0 -> 0`, session count `0 -> 0`.

2. PASS for rejection/no persistence, but FAIL for rule independence.
   Exact error: `"Session payload is not accepted during cohort creation"`
   Evidence: submitted 3 sessions with order `1,2,3`, one date before `startDate`; DB cohort count `0 -> 0`, session count `0 -> 0`.

3. PASS for rejection/no persistence, but FAIL for rule independence.
   Exact error: `"Session payload is not accepted during cohort creation"`
   Evidence: submitted 3 in-range sessions with orders `1,1,3`; DB cohort count `0 -> 0`, session count `0 -> 0`.

## Rule Independence Finding

FAIL - the three messages are the same string, not three distinct rule-specific strings.

Exact unique message returned by all three cases:

`"Session payload is not accepted during cohort creation"`

This means the three business rules are not being independently validated for client-supplied sessions during cohort creation. The app does reject the tampered payloads and persists no Cohort/Session rows, but it rejects them via a single blanket gate before count, date-range, or order validation can fire independently.

## Verification

- Focused rule-independence script: `.gstack/qa-reports/focused-cohort-rule-independence-2026-06-29.ts`
- Authenticated HTTP smoke: `.gstack/qa-reports/cohort-session-http-qa.ts`

---

# Focused Session Update Invariant QA - 2026-06-29

## Scope

- Requested URL: `http://localhost:3000/coach/programs`
- Purpose: Verify whether `updateSessions()` enforces session date-range, order, count, and ownership invariants after cohort creation.
- Database prerequisite: PASS. Postgres was reachable with Admins, Coaches, Students, Programs, Cohorts, and Sessions.
- Authenticated HTTP check: Coach A loaded `/coach/programs`; Coach B remained blocked from Coach A's cohort edit page.
- Test cohort: `cmqymatd50003cdm856y74kuy`
- Test cohort range: `2027-07-01T00:00:00.000Z` to `2027-07-10T00:00:00.000Z`
- Baseline sessions: 3 sessions, dates in range, orders `1,2,3`

## Code Path Inspection

- `src/lib/domain/cohorts.ts:updateSessions()` calls `requireCohortOwner(cohortId, actor.id)` before validating or mutating data.
- It then calls `assertCohortSessions(cohort, cohort.program, sessions)`.
- `assertCohortSessions()` checks:
  - `sessions.length !== program.sessionsCount` -> `cohort session count must match program sessionsCount`
  - `assertSequentialSessionOrders()` -> duplicate and gap order checks
  - `assertSessionWithinCohort()` for each submitted session date
- Only after those checks does `updateSessions()` enter the Prisma transaction that writes session updates.

## Numbered Results

1. PASS - Editing one session date before the cohort start date is rejected.
   Exact error: `"session dateTime must be within cohort date range"`
   Evidence: DB snapshot unchanged; session dates remained `2027-07-01T00:00:00.000Z`, `2027-07-05T12:00:00.000Z`, `2027-07-10T00:00:00.000Z`.

2. PASS - Editing one session date after the cohort end date is rejected.
   Exact error: `"session dateTime must be within cohort date range"`
   Evidence: DB snapshot unchanged; session dates remained in range.

3. PASS - Duplicate order values are rejected.
   Exact error: `"session order must be unique within cohort"`
   Evidence: attempted orders `1,1,3`; DB snapshot unchanged with persisted orders `1,2,3`.

4. PASS - Non-sequential order values with a gap are rejected.
   Exact error: `"session order must be sequential within cohort"`
   Evidence: attempted orders `1,2,4`; DB snapshot unchanged with persisted orders `1,2,3`.

5. PASS - Changing session count away from `program.sessionsCount` is rejected through the direct update path.
   Exact errors: remove case `"cohort session count must match program sessionsCount"`; add case `"cohort session count must match program sessionsCount"`.
   Evidence: direct `updateSessions()` calls with 2 and 4 sessions were possible to attempt but rejected; DB count stayed 3 after both attempts.

6. PASS - `updateSessions()` has its own ownership check.
   Exact error: `"Not authorized to access this cohort"`
   Evidence: Coach B attempted to update Coach A's cohort; DB snapshot unchanged and first session title remained `Session 1`.

## Invariant Conclusion

PASS - the three business rules are enforced post-creation through `updateSessions()`. Date range, duplicate order, gap order, and session-count changes each produced rule-specific errors, and no invalid session state was persisted.

## Verification

- Focused update-invariant script: `.gstack/qa-reports/focused-session-update-invariants-2026-06-29.ts`
- Authenticated HTTP smoke: `.gstack/qa-reports/cohort-session-http-qa.ts`
