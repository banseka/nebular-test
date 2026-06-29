# Quickstart: Student Browse & Enroll

## Prerequisites

- PostgreSQL is reachable via `DATABASE_URL`.
- Prisma migrations are applied.
- Seed data includes ADMIN, COACH, STUDENT users, published and unpublished programs, cohorts, sessions, and at least one open cohort with available seats.

## Setup

```powershell
npm.cmd exec prisma validate
npm.cmd exec prisma migrate dev
npm.cmd exec prisma db seed
```

## Run Validation

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000/programs`.

## Manual QA Scenarios

### Published browse and filters

1. Sign in as any authenticated role.
2. Open `/programs`.
3. Confirm only PUBLISHED programs appear.
4. Filter by partial title, exact domain, and partial coach name.
5. Apply all filters together and confirm every result matches all active filters.
6. Directly open a DRAFT or ARCHIVED program id at `/programs/[id]`; confirm the detail does not render.

### Program detail

1. Open a PUBLISHED program at `/programs/[id]`.
2. Confirm title, description, domain, target audience, difficulty, learning outcomes, coach name, and cohorts render.
3. Confirm each cohort shows status, date range, current enrollment count, and max participants.

### Enrollment happy path

1. Sign in as a seeded STUDENT.
2. Open a PUBLISHED program with an OPEN cohort.
3. Enroll in the cohort.
4. Confirm the cohort appears on `/my-programs`.
5. Confirm `/my-programs` shows program title, coach name, cohort date range, participant count, and the full ordered session schedule.

### Role boundaries

1. Sign in as COACH and open `/programs`; confirm published browsing works.
2. As COACH, attempt to enroll; confirm the server rejects it.
3. As COACH, open `/my-programs`; confirm blocked or redirected.
4. Repeat `/my-programs` direct navigation as ADMIN.

### Edge-condition checks

These must be verified by direct invocation or focused tests, not only UI clicks.

1. Full cohort: attempt enrollment when enrollment count equals max participants. Expect `Cohort is full` and no Enrollment row.
2. Duplicate: attempt same student/same cohort enrollment twice, including close-together attempts. Expect `Already enrolled in this cohort` and exactly one row.
3. Last seat: enroll into a cohort with one remaining seat. Expect Enrollment row and cohort status `FULL` in the same transaction outcome.
4. Same program, different cohort: enroll the same student in two different cohorts under one program. Expect both enrollments to exist.

## Expected Automated Coverage

- Domain tests for `enrollStudentInCohort`.
- Transaction tests for last-seat FULL transition.
- Unique-constraint duplicate mapping test.
- Published-only query helper tests for list/detail.
- Role tests for STUDENT-only enrollment and `/my-programs` behavior.
