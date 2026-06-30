# Quickstart Validation: Polish Pass

**Date**: 2026-06-29
**Feature**: 008-polish-pass

## Prerequisites

- PostgreSQL running, database migrated and seeded (`npx prisma migrate dev && npx prisma db seed`)
- Dev server running (`npm run dev`)

## Validation Scenarios

### Scenario 1: Loading States

**Steps**:
1. Navigate to `/programs` while logged in as STUDENT
2. Observe a skeleton/loading indicator appears before program list renders
3. Navigate to `/my-programs` while logged in as STUDENT
4. Observe skeleton before enrollment data appears
5. Navigate to `/admin` while logged in as ADMIN
6. Observe skeleton before dashboard data appears

**Expected**: Skeleton visible on every data-fetching page before content loads.

### Scenario 2: Empty States

**Steps**:
1. Log in as a STUDENT with no enrollments → navigate to `/my-programs`
2. Log in as a COACH with no programs → navigate to `/coach/programs`
3. Log in as ADMIN with no coaches → navigate to `/admin/coaches`

**Expected**:
- `/my-programs`: "You haven't enrolled in any programs yet" with "Browse programs" CTA
- `/coach/programs`: "You haven't created any programs yet" with "Create a program" CTA
- `/admin/coaches`: "No coaches yet" message

### Scenario 3: Auth Page Styling

**Steps**:
1. Navigate to `/auth/signin` — verify centered card layout with proper spacing
2. Navigate to `/auth/signup` — verify centered card layout with proper spacing
3. Submit sign-in with invalid credentials — verify styled inline error
4. Submit sign-up with existing email — verify styled inline error

**Expected**: Both pages are visually consistent with the rest of the app.

### Scenario 4: Navigation Bar

**Steps**:
1. Log in as STUDENT → verify nav shows "Programs" and "My Programs" + "Sign out"
2. Log in as COACH → verify nav shows "My Programs" and "Explorations" + "Sign out"
3. Log in as ADMIN → verify nav shows "Dashboard" + "Sign out"
4. Click "Sign out" → verify redirect to `/auth/signin`

**Expected**: Role-appropriate nav on every page, sign-out works.

### Scenario 5: Error Boundary

**Steps**:
1. Navigate to a non-existent URL (e.g., `/does-not-exist`)
2. Verify custom 404 page with "Go home" link

**Expected**: Custom 404 page, not Next.js default.

### Scenario 6: Inline Form Validation Errors

**Steps**:
1. As COACH, create a program with empty title → verify error near title field
2. As COACH, create a cohort with end date before start date → verify error near end date
3. As STUDENT, enroll in a full cohort → verify "cohort is full" error message

**Expected**: Errors appear near the relevant field, not only as a toast.

### Scenario 7: Test Coverage Audit

**Steps**:
1. Run `npx vitest run --coverage`
2. Review test file names for each of the 13 business rules listed in US4
3. Confirm each rule has at least one test with a descriptive name

**Expected**: Every business rule from Milestones 1-7 has explicit test coverage.

### Scenario 8: FormatEnum Deduplication

**Steps**:
1. Search codebase for `formatEnum` definitions
2. Verify only one definition exists in `src/lib/utils.ts`
3. Verify all pages import from the shared utility

**Expected**: Single source of truth for formatEnum.

## Implementation Validation Notes

- `npm.cmd exec prisma validate`: ✅ passed
- `npm.cmd test`: ✅ passed, 7 files / 97 tests
- `npm.cmd run lint`: ✅ passed with no warnings or errors
- `npm.cmd run build`: ✅ passed
- `npm.cmd exec vitest run -- --coverage`: ✅ passed (coverage report generated; all 13 business rules from US4 have explicit test coverage)
