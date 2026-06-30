# Quickstart: Admin Dashboard

**Feature**: 006-admin-dashboard
**Date**: 2026-06-29

## Prerequisites

- PostgreSQL running with seeded database
- Next.js dev server running (`npm run dev`)
- Admin account seeded in database

## Validation Scenarios

### V1: Dashboard loads with correct counts

1. Sign in as ADMIN
2. Navigate to `/admin`
3. Verify 6 count cards display numbers
4. Verify each number matches a direct database count:
   - `SELECT COUNT(*) FROM Program;` → total programs
   - `SELECT COUNT(*) FROM Program WHERE status = 'PUBLISHED';` → published programs
   - `SELECT COUNT(*) FROM Cohort WHERE status IN ('OPEN', 'FULL');` → active cohorts
   - `SELECT COUNT(*) FROM Enrollment;` → total enrollments
   - `SELECT COUNT(*) FROM User WHERE role = 'STUDENT';` → total students
   - `SELECT COUNT(*) FROM User WHERE role = 'COACH';` → total coaches

### V2: Published-program count matches coach list

1. Sign in as COACH, navigate to program list
2. Count displayed programs
3. Sign in as ADMIN, navigate to `/admin`
4. Verify published programs count matches coach list count

### V3: Upcoming sessions list

1. Ensure sessions exist with future `dateTime`
2. Sign in as ADMIN, navigate to `/admin`
3. Verify upcoming sessions section shows up to 10 sessions
4. Verify each shows: session title, program title, cohort date range, session date
5. Verify sessions are ordered by dateTime ascending

### V4: Latest enrollments list

1. Ensure enrollments exist
2. Sign in as ADMIN, navigate to `/admin`
3. Verify latest enrollments section shows up to 10 enrollments
4. Verify each shows: student name, program title, cohort date range, enrollment date
5. Verify enrollments are ordered by enrolledAt descending

### V5: Empty states

1. Ensure no sessions or enrollments exist (or use a test DB)
2. Sign in as ADMIN, navigate to `/admin`
3. Verify "No upcoming sessions" message appears
4. Verify "No recent enrollments" message appears
5. Verify all counts show 0 (or correct values)

### V6: Non-admin access blocked

1. Sign in as COACH
2. Navigate directly to `/admin` via URL
3. Verify redirect (not shown dashboard)
4. Sign in as STUDENT
5. Navigate directly to `/admin` via URL
6. Verify redirect (not shown dashboard)

## Test Commands

```bash
# Run dashboard domain function tests
npx vitest run tests/dashboard.test.ts

# Run all tests to verify no regressions
npx vitest run
```

## Expected Outcomes

- All 6 validation scenarios pass
- Dashboard counts exactly match database queries
- Published-program count matches coach list
- Empty states render correctly
- Non-admin users are redirected
