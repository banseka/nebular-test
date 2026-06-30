# Product Notes

## What Was Prioritized and Why

The milestone order intentionally prioritized trust and data integrity before
feature breadth.

1. Auth and user management came first so every later feature had clear role
   boundaries.
2. The data model and seed data came early so each flow could be tested with
   representative admin, coach, student, program, cohort, session, exploration,
   and enrollment records.
3. Coach program ownership and cohort/session rules came before student
   enrollment so students could only interact with valid published offerings.
4. Enrollment rules came before dashboards and polish because enrollment is the
   core business action and must be correct under duplicate, full, and concurrent
   attempts.
5. Admin dashboard, explorations, and polish came after the core permission and
   integrity model was in place.

That ordering was deliberate: a polished app with weak ownership or enrollment
rules would be riskier than a smaller app with strong boundaries.

## What Was Intentionally Not Built

These were left out because they were beyond the explicit milestone scope:

- Real-time notifications or reminders
- Payment, billing, invoices, or subscriptions
- Calendar integration
- Email delivery
- File uploads
- Rich exploration authoring tools
- Student discussion/community features
- Coach analytics beyond the admin dashboard counts and recent activity
- Production observability, alerting, and incident workflows
- A fully verified Vercel production deployment

## What One More Week Would Improve

With one more week, the best improvements would be:

- Complete any missing exploration UI pages around the existing exploration
  domain/server-action support.
- Run a fresh-clone README walkthrough on a clean machine or container.
- Add end-to-end browser tests for the most important student and coach flows.
- Tighten visual consistency on coach/admin forms that still use plain markup.
- Add production deployment hardening and verify a real Vercel URL against a
  production database.
- Add lightweight analytics events for program views, enrollment attempts, and
  coach publishing steps.

## What To Measure After Launch

Useful launch metrics:

- Program view to enrollment conversion rate
- Cohort fill rate
- Time from coach account creation to first published program
- Time from published program to first cohort opened
- Student signup to first enrollment conversion
- Duplicate/full enrollment rejection rate
- Coach program draft abandonment rate
- Number of students with multiple cohort enrollments
- Exploration submission completion rate

## Why This Is Valuable for Nebula

For students, Nebula gives a concrete path from browsing to participation. They
can see only published opportunities, understand cohort timing, enroll in open
cohorts, and track their session schedule from one place.

For coaches, the platform creates a structured way to publish job immersion
programs, open cohorts, manage session schedules, and attach explorations to the
learning experience while preserving ownership boundaries.

For admins, the platform provides account control and a dashboard view into
programs, active cohorts, enrollments, students, coaches, and upcoming sessions.

## Architecture Decisions Surfaced During QA

### Server-generated sessions at cohort creation

Sessions are generated server-side when a cohort is created. The public create
path does not accept client-submitted session arrays. If a client tries to submit
sessions during cohort creation, the payload is rejected with:

```text
Session payload is not accepted during cohort creation
```

This is deliberate. It keeps cohort creation simple and prevents clients from
choosing the initial session structure. The independent session count, date
range, and order rules are enforced when sessions are edited through
`updateSessions()`. QA confirmed `updateSessions()` rejects:

- Wrong session count
- Dates before the cohort start date
- Dates after the cohort end date
- Duplicate order values
- Non-sequential order values
- Cross-coach session edits

### Multiple cohorts under the same program

A student may enroll in multiple different cohorts under the same program. This
is deliberate because the rule is no duplicate enrollment in the same cohort,
not one enrollment per program.

Same-cohort duplicates are blocked by the unique enrollment constraint and
mapped to a clear error. Different cohorts under the same program remain allowed.

## Deployment Status

Production deployment has not been verified in this workspace. The current
state is local-ready, not production-certified. A production deployment should
not be considered complete until the deployed URL, production environment
variables, production migrations/seed state, sign-in, and a basic enrollment flow
are all checked against the real deployed instance.
