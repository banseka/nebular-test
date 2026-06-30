# Quickstart: Coach Cohort Roster

## Prerequisites

- PostgreSQL is reachable via `DATABASE_URL`.
- Prisma migrations are applied.
- Seed data includes ADMIN, at least two COACH users, STUDENT users, programs, cohorts, sessions, and enrollments.
- At least one cohort has enrollments and at least one cohort has zero enrollments.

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

Open `http://localhost:3000/coach/cohorts/[id]` with a real cohort id.

## Manual QA Scenarios

### Owning Coach

1. Sign in as the coach who owns the program for a cohort.
2. Open `/coach/cohorts/[id]`.
3. Confirm date range, status, maxParticipants, full session list, roster count, and roster rows render.
4. Confirm roster rows show name, email, and enrolledAt ordered earliest first.
5. Query the database Enrollment count for that cohort and confirm the displayed roster count matches.

### Admin

1. Sign in as admin.
2. Open the same `/coach/cohorts/[id]`.
3. Confirm the read-only roster renders.
4. Confirm no coach mutation controls are exposed through this page.

### Different Coach

1. Sign in as another coach who does not own the cohort's parent program.
2. Open the direct URL `/coach/cohorts/[id]`.
3. Confirm the request is rejected or redirected and roster content is not served.

### Student

1. Sign in as a student.
2. Open the direct URL `/coach/cohorts/[id]`.
3. Confirm the request is rejected or redirected and roster content is not served.
4. Repeat with a student who is enrolled in that cohort.

### Empty Roster

1. Open a cohort with zero enrollments as the owning coach or admin.
2. Confirm the roster count is zero.
3. Confirm a clear empty state appears.

## Expected Automated Coverage

- Authorization tests for owning coach, admin, different coach, student, and enrolled student.
- Read-model tests for roster count matching Enrollment row count.
- Read-model tests for roster ordering by enrolledAt ascending.
- Route/page tests or QA checks proving roster content is not served to unauthorized users.
