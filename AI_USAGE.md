# AI Usage

This project used AI as an implementation accelerator and as a QA partner, but
the final behavior was checked against source code, tests, database state, and
focused browser/domain QA.

## Tools Used

| Tool | Used for |
| --- | --- |
| Claude | Coding assistance, implementation iteration, and review-style reasoning during feature work |
| speckit | Milestone specification, clarification, planning, task generation, analysis, and implementation workflow structure |
| gstack QA | Browser/domain QA passes, route checks, role-flow checks, and targeted regression investigation |

## Where AI Moved Faster

The clearest acceleration was the speckit-driven milestone loop. Each milestone
was turned into a spec, plan, and task list before implementation, which made it
much faster to keep auth, coach program CRUD, cohort scheduling, student
enrollment, admin dashboard, explorations, and polish work moving in a consistent
shape.

A concrete implementation example was cohort auto-scheduling. AI helped sketch
and iterate the server-side date distribution logic, then QA verified that a
14-day cohort with 4 sessions produced evenly distributed dates inside the cohort
range and that manual edits were not overwritten afterward.

## Where AI Was Wrong, Incomplete, or Risky

The most important caught risk was in Milestone 3 cohort/session validation.
An early QA pass saw invalid client-supplied session payloads rejected with the
same error every time:

```text
Session payload is not accepted during cohort creation
```

That result was ambiguous. It could have meant the app independently checked
session count, date range, and order but surfaced a generic message, or it could
have meant a blanket gate rejected any submitted sessions before those rules were
evaluated.

A second targeted QA pass inspected the actual code path and resolved the
ambiguity:

- Cohort creation is a two-step product flow from the user's perspective.
- The create path accepts cohort fields only.
- Sessions are generated server-side during cohort creation.
- Client-submitted session arrays are rejected by a blanket guard.
- Independent session count/date/order validation happens later through
  `updateSessions()` when a coach edits sessions after creation.

That follow-up mattered because the first result alone could have led us to
claim independent creation-time validation that did not actually exist.

## Review and Validation Process

The code was validated through a milestone-by-milestone QA process:

- Auth and role QA checked signup, duplicate signup, role tampering, seeded admin
  login, admin-created coach login, student route blocking, logged-out route
  blocking, and generic invalid credential errors.
- Coach program QA checked ownership, draft/published behavior, validation, and
  published-only filters.
- Cohort/session QA checked cohort creation rules, server-generated sessions,
  auto-schedule behavior, session edit invariants, and cross-coach protections.
- Student enrollment QA checked published-only browsing, direct unpublished URL
  blocking, enrollment creation, duplicate enrollment, same-program different
  cohort enrollment, full-cohort behavior, and near-simultaneous enrollment.
- Polish validation ran Prisma validation, Vitest, lint, build, and coverage.

The recurring command checks were:

```bash
npm run prisma:validate
npm test
npm run lint
npm run build
npm exec vitest run -- --coverage
```

## Areas Checked Most Carefully

The highest-attention areas were ownership and authorization boundaries:

- Public signup cannot create privileged users.
- Students cannot access admin or coach routes.
- Coaches cannot view or mutate another coach's programs, cohorts, sessions, or
  explorations.
- Admin-only account creation is protected server-side.
- Student-facing program pages never expose draft or archived programs.

The other especially careful area was enrollment concurrency and capacity:

- Duplicate enrollment is backed by the database unique constraint.
- Full cohorts reject new enrollment with `Cohort is full`.
- Filling the last seat creates the enrollment and flips the cohort to `FULL` in
  the same transaction.
- A near-simultaneous enrollment check was exercised so final enrollment count
  did not exceed `maxParticipants`.
