# Feature Specification: Admin Dashboard

**Feature Branch**: `006-admin-dashboard`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description of Milestone 6 — Admin Dashboard.

## User Scenarios & Testing

### User Story 1 - Admin Views Dashboard with Aggregate Counts (Priority: P1)

An admin navigates to /admin and sees a dashboard showing key platform metrics:
total programs, published programs, active cohorts, total enrollments, total
students, and total coaches. Each number is computed via direct aggregate
queries, not by fetching rows into memory. The published-program count
reuses the same filter logic already used by the coach-facing program list
to prevent drift.

**Why this priority**: Without the dashboard, the admin has no overview of
platform health. This is the core value of the admin experience.

**Independent Test**: Sign in as ADMIN, navigate to /admin. Verify all six
counts appear and each matches a direct count against the database seed data.
Verify the published-program count matches what the coach program list
shows for PUBLISHED programs.

**Acceptance Scenarios**:

1. **Given** an admin with seed data in the database, **When** the admin
   navigates to /admin, **Then** the page displays: total programs count,
   published programs count, active cohorts count (OPEN + FULL), total
   enrollments count, total students count, total coaches count.
2. **Given** an admin, **When** the admin views the published programs
   count, **Then** it matches the count of programs where status is
   PUBLISHED (same filter as the coach program list).
3. **Given** an admin, **When** the admin views the active cohorts count,
   **Then** it counts only cohorts with status OPEN or FULL (CLOSED
   cohorts are excluded).
4. **Given** an admin, **When** the admin views any count, **Then** the
   number is computed by a direct database aggregate query, not by
   fetching all rows and counting in application code.

---

### User Story 2 - Admin Views Upcoming Sessions and Latest Enrollments (Priority: P1)

An admin sees two list sections on the dashboard: upcoming sessions (next
10 sessions by dateTime, showing title, program, cohort, and date) and
latest enrollments (last 10 by enrolledAt, showing student name, program,
cohort, and enrollment date). Each section shows a clear empty state when
there are no items.

**Why this priority**: Lists provide actionable context beyond raw numbers.
They are part of the core dashboard value.

**Independent Test**: Sign in as admin, verify the upcoming sessions list
shows sessions ordered by dateTime ascending, limited to 10, with correct
title/program/cohort/date fields. Verify the latest enrollments list shows
enrollments ordered by enrolledAt descending, limited to 10, with correct
student/program/cohort/date fields. Seed a database with no sessions or
enrollments and verify empty states render.

**Acceptance Scenarios**:

1. **Given** an admin with sessions in the database, **When** the admin
   views the upcoming sessions section, **Then** sessions with a future
   dateTime are shown, ordered ascending by dateTime, limited to 10,
   each displaying session title, program title, cohort identifier,
   and session date.
2. **Given** an admin with enrollments in the database, **When** the admin
   views the latest enrollments section, **Then** the 10 most recent
   enrollments are shown, ordered descending by enrolledAt, each
   displaying student name, program title, cohort identifier, and
   enrollment date.
3. **Given** an admin with zero upcoming sessions, **When** the admin
   views the upcoming sessions section, **Then** a clear empty state
   message is shown (e.g., "No upcoming sessions"), not a blank section.
4. **Given** an admin with zero enrollments, **When** the admin views the
   latest enrollments section, **Then** a clear empty state message is
   shown, not a blank section.

---

### User Story 3 - Non-Admin Access is Blocked (Priority: P1)

A coach or student attempting to navigate directly to /admin (URL bar
entry, not just missing nav links) is rejected with a redirect or 403.
The existing layout-level guard handles this; this milestone confirms it
works, not rebuilds it.

**Why this priority**: Authorization is foundational. If non-admins can
reach /admin, the dashboard is a security hole.

**Independent Test**: Sign in as COACH, navigate directly to /admin via
URL. Verify redirect to /coach/programs or an error. Sign in as STUDENT,
navigate directly to /admin. Verify redirect to / or an error. Sign in as
ADMIN, verify /admin loads successfully.

**Acceptance Scenarios**:

1. **Given** a user signed in as COACH, **When** the user navigates
   directly to /admin, **Then** the user is redirected away (not shown
   the dashboard).
2. **Given** a user signed in as STUDENT, **When** the user navigates
   directly to /admin, **Then** the user is redirected away (not shown
   the dashboard).
3. **Given** a user signed in as ADMIN, **When** the user navigates
   to /admin, **Then** the dashboard loads and displays all sections.

---

### Edge Cases

- What happens when the database has zero programs, zero cohorts, zero
  enrollments, and zero sessions? (All counts show 0. Upcoming sessions
  and latest enrollments show empty state messages. No broken layout.)
- What happens when there are fewer than 10 upcoming sessions or fewer
  than 10 recent enrollments? (Show however many exist, up to 10.)
- What happens when a session's dateTime is exactly now? (Included in
  "upcoming" — dateTime >= now is upcoming.)
- What happens when multiple coaches have the same name? (Student and
  coach names are displayed as-is from the User record; no deduplication
  needed for a dashboard overview.)

## Requirements

### Functional Requirements

- **FR-001**: System MUST display a total programs count (all statuses:
  DRAFT, PUBLISHED, ARCHIVED) on the admin dashboard.
- **FR-002**: System MUST display a published programs count that uses
  the same filter logic as the coach-facing published program query
  (i.e., `buildPublishedProgramWhere` or equivalent), not a separately
  reimplemented filter.
- **FR-003**: System MUST display an active cohorts count defined as
  cohorts with status OPEN or FULL (CLOSED cohorts excluded).
- **FR-004**: System MUST display a total enrollments count (all
  Enrollment rows).
- **FR-005**: System MUST display a total students count (Users with
  role STUDENT).
- **FR-006**: System MUST display a total coaches count (Users with
  role COACH).
- **FR-007**: System MUST display an upcoming sessions list: sessions
  with dateTime >= now, ordered ascending by dateTime, limited to 10,
  each showing session title, program title, cohort, and date.
- **FR-008**: System MUST display a latest enrollments list: most
  recent N enrollments (default 10), ordered descending by enrolledAt,
  each showing student name, program title, cohort, and enrolledAt.
- **FR-009**: All counts MUST be computed via direct aggregate queries
  (COUNT or Prisma aggregate), not by fetching full row sets into
  memory and counting in application code.
- **FR-010**: If there are zero upcoming sessions or zero recent
  enrollments, the system MUST show a clear empty state message for
  that section, not a blank or broken layout.
- **FR-AUTH**: System MUST authorize the /admin route server-side.
  Only users with role ADMIN may access it. The existing layout guard
  in `src/app/admin/layout.tsx` already enforces this; this milestone
  confirms it remains in place, not rebuilds it.
- **FR-INVARIANTS**: Dashboard data MUST reflect the current database
  state at page load time. No caching that could show stale counts.

### Key Entities

- **Program**: Existing entity. Dashboard reads total count and
  published count (filtered by status).
- **Cohort**: Existing entity. Dashboard reads active count (OPEN + FULL).
- **Session**: Existing entity. Dashboard reads upcoming sessions list.
- **Enrollment**: Existing entity. Dashboard reads total count and
  latest N records.
- **User**: Existing entity. Dashboard reads student count and coach
  count (filtered by role).

## Success Criteria

### Measurable Outcomes

- **SC-001**: Every number on the admin dashboard exactly matches a
  direct count/query against the database seed data.
- **SC-002**: The published-program count on the dashboard matches
  exactly what the coach program list page shows for PUBLISHED programs
  (same underlying query/filter).
- **SC-003**: A Coach or Student cannot reach /admin via direct URL
  navigation — they are redirected or receive a 403.
- **SC-004**: Empty states render correctly when a section has no data
  (zero upcoming sessions, zero enrollments).
- **SC-005**: The admin dashboard loads within 2 seconds on a standard
  connection with seed-scale data (<50 programs, <20 cohorts, <100
  enrollments).

## Assumptions

- The existing `src/app/admin/layout.tsx` guard (ADMIN role check) is
  sufficient and does not need to be modified or rebuilt.
- The published-program filter from Milestone 2 (`buildPublishedProgramWhere`
  in `src/lib/domain/programs.ts`) is the single source of truth for
  published program counts. The dashboard reuses it, not a parallel query.
- Seed data provides enough programs, cohorts, sessions, and enrollments
  to verify all counts and lists.
- The dashboard is a single server-rendered page (Next.js App Router
  server component), not a client-side SPA. No client-side data
  fetching or polling.
- The "active cohorts" definition (OPEN + FULL) is the correct business
  interpretation for this milestone. If the definition changes later
  (e.g., FULL cohorts become inactive), only the dashboard query needs
  updating.
- Session dateTime comparisons use the database server's clock, not
  the browser's, for consistency.
- The enrollment list shows student name from the User relation, not a
  separate display name field.
