# UI Route Contract: Coach Cohort Roster

## `GET /coach/cohorts/[id]`

Audience:

- Owning COACH for the cohort's parent program.
- ADMIN in read-only mode.

Unauthorized:

- Different COACH users are rejected.
- STUDENT users are rejected, including students enrolled in the cohort.
- Logged-out users are redirected to signin.
- Missing cohort ids return not found or a safe redirect.

Required authorization:

- Resolve the authenticated session actor.
- Resolve the requested cohort and its parent program ownership.
- Allow when actor is ADMIN.
- Allow when actor is COACH and actor id equals parent program coach id.
- Reject all other actors before rendering roster content.

Rendered content:

- Cohort date range.
- Cohort status.
- Cohort maxParticipants.
- Full session list ordered by session order:
  - title
  - date
  - duration
  - order
- Roster count.
- Roster rows ordered by enrolledAt ascending:
  - student name
  - student email
  - enrolledAt timestamp

Empty state:

- If roster count is zero, render an explicit empty roster state.

Read-only guarantee:

- The route does not expose edit controls or mutation actions to admins.
- Existing coach edit routes remain responsible for cohort/session mutations.

Count consistency:

- Roster count must use the same persisted enrollment count source used by public program detail and student my-program participant counts.

QA evidence expectations:

- Owning coach receives roster content.
- Admin receives roster content.
- Different coach direct URL access does not receive roster content.
- Student direct URL access does not receive roster content.
- Displayed roster count equals database Enrollment row count.
