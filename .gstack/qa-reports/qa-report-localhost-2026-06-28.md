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
