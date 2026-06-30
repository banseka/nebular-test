# Feature Specification: Coach Cohort Roster

**Feature Branch**: `005-cohort-roster`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description: "Milestone 5 - Coach: View Enrollments. Add `/coach/cohorts/[id]` so authorized coaches and admins can view cohort details, sessions, and enrolled student roster while blocking other coaches and students."

## Clarifications

### Session 2026-06-29

- Q: Should roster rows ordered by enrollment time show earliest or newest enrollment first? -> A: Roster rows are ordered by `enrolledAt` ascending, earliest enrollment first.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Owning Coach Views Cohort Roster (Priority: P1)

The coach who owns the program for a cohort opens the cohort operational page and sees the cohort schedule plus the enrolled student roster.

**Why this priority**: Coaches need one operational view for attendance preparation and participant context. Without this, enrollments exist but are not usable by the coach running the cohort.

**Independent Test**: Can be fully tested by signing in as the owning coach, opening `/coach/cohorts/[id]` for their cohort, and verifying cohort details, sessions, roster rows, and roster count against database enrollment rows.

**Acceptance Scenarios**:

1. **Given** a logged-in coach owns the program for a cohort, **When** they open `/coach/cohorts/[id]`, **Then** they see the cohort date range, status, maximum participants, session list, enrolled student roster, and roster count.
2. **Given** the cohort has enrolled students, **When** the owning coach views the roster, **Then** each roster row shows student name, student email, and enrolledAt timestamp ordered by enrollment time from earliest to newest.
3. **Given** the cohort has no enrolled students, **When** the owning coach views the page, **Then** the roster section shows a clear empty state instead of a blank or broken section.

---

### User Story 2 - Admin Monitors Any Cohort Roster (Priority: P2)

An administrator opens any cohort roster page in read-only mode for operational monitoring.

**Why this priority**: The upcoming admin dashboard needs equivalent enrollment visibility, and this milestone must ensure admins are not accidentally blocked by coach ownership checks.

**Independent Test**: Can be tested by signing in as an admin, opening a cohort owned by any coach, and verifying the roster renders without edit controls.

**Acceptance Scenarios**:

1. **Given** an admin is logged in, **When** they open `/coach/cohorts/[id]` for any cohort, **Then** the cohort details, session list, roster count, and roster rows are visible.
2. **Given** an admin views the cohort page, **When** the page renders, **Then** the view is read-only and does not grant coach ownership or mutation privileges.

---

### User Story 3 - Unauthorized Users Are Blocked (Priority: P3)

Users who are not the owning coach or an admin are blocked from the cohort roster page even if they know the cohort id.

**Why this priority**: The roster exposes student names, emails, and enrollment timestamps. Authorization must be enforced server-side and cannot depend on navigation hiding.

**Independent Test**: Can be tested by direct URL access as a different coach and as a student, including a student enrolled in the cohort, verifying the roster is not served.

**Acceptance Scenarios**:

1. **Given** Coach B is logged in and does not own the program for Coach A's cohort, **When** Coach B opens `/coach/cohorts/[id]` for Coach A's cohort by direct URL, **Then** the request is rejected with a 403-style response or redirect and the roster is not rendered.
2. **Given** a student is logged in, **When** they open `/coach/cohorts/[id]` directly, **Then** the request is rejected and the roster is not rendered.
3. **Given** a student is enrolled in the cohort, **When** they open `/coach/cohorts/[id]` directly, **Then** enrollment membership does not grant access and the roster is not rendered.

### Edge Cases

- A cohort id that does not exist returns not found or a safe redirect without exposing roster data.
- A coach who owns other cohorts but not the requested cohort is rejected.
- An enrolled student cannot access the coach/admin roster page.
- An admin can view a cohort regardless of which coach owns its program.
- A zero-enrollment cohort shows an empty roster state and a count of zero.
- Roster count on this page must match the enrollment count shown on student-facing program and my-program pages.
- Authorization decisions use the authenticated session actor and cohort ownership relationship, never client-supplied coach or role input.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide `/coach/cohorts/[id]` as a cohort roster page for authorized operational users.
- **FR-002**: The page MUST show cohort date range, status, and maximum participants.
- **FR-003**: The page MUST show the full session list for the cohort, including title, date, duration, and order.
- **FR-004**: The page MUST show a roster of enrolled students with name, email, and enrolledAt timestamp.
- **FR-005**: Roster rows MUST be ordered by enrollment time ascending, with earliest enrollment first.
- **FR-006**: The page MUST show a roster count that exactly matches the cohort's persisted Enrollment row count.
- **FR-007**: The roster count MUST use the same underlying enrollment count source used by public program detail and student my-program views so counts do not drift.
- **FR-008**: If a cohort has zero enrollments, the page MUST show a clear empty roster state.
- **FR-009**: The owning coach of the program that contains the cohort MUST be allowed to view the page.
- **FR-010**: A coach who does not own the program that contains the cohort MUST be rejected through server-side authorization.
- **FR-011**: An admin MUST be allowed to view any cohort roster page in read-only mode.
- **FR-012**: A student MUST be rejected from the page even when that student is enrolled in the cohort.
- **FR-013**: Authorization MUST be based on the authenticated session actor and the cohort's program ownership, never client-provided ownership or role input.
- **FR-014**: Rejected users MUST receive a 403-style response or redirect and MUST NOT receive the roster content.
- **FR-015**: A missing or invalid cohort id MUST return not found or a safe redirect without exposing roster content.
- **FR-AUTH**: System MUST authorize every role-gated operation server-side.
- **FR-VALIDATION**: System MUST validate every mutation input with zod. This feature is read-only, so no roster mutation input is introduced.
- **FR-INVARIANTS**: System MUST enforce relevant business invariants in server/data-layer logic, not only in the UI.

### Key Entities *(include if feature involves data)*

- **Cohort**: A scheduled offering of a program. Relevant attributes include date range, status, maximum participants, sessions, enrollments, and parent program.
- **Program**: The parent offering that determines coach ownership for the cohort.
- **Coach**: A user who may view roster pages only for cohorts under programs they own.
- **Admin**: A user who may view any cohort roster page in read-only mode.
- **Student**: A user who may appear in the roster when enrolled but may not access the coach/admin roster page.
- **Session**: A scheduled cohort meeting shown with title, date, duration, and order.
- **Enrollment**: A student's participation record in a cohort, used for roster rows and count.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of tested owning-coach requests to their cohort roster render cohort details, sessions, roster count, and enrolled student rows.
- **SC-002**: 100% of tested different-coach direct URL attempts are rejected without roster content.
- **SC-003**: 100% of tested admin requests to any cohort roster render the read-only roster view.
- **SC-004**: 100% of tested student direct URL attempts, including enrolled students, are rejected without roster content.
- **SC-005**: For every tested cohort, the roster count shown on `/coach/cohorts/[id]` equals the database Enrollment row count.
- **SC-006**: For every tested cohort, the roster count shown on `/coach/cohorts/[id]` matches the participant count shown on public program detail and student my-program views.
- **SC-007**: A zero-enrollment cohort shows an explicit empty roster state in 100% of tested cases.

## Assumptions

- Existing authentication roles remain STUDENT, COACH, and ADMIN.
- Existing cohort edit routes remain separate; this page is an operational read-only roster view.
- Admin roster visibility is read-only for this milestone and does not imply future admin mutation permissions.
- "403-style response or redirect" means the roster content is not served; the exact transport may follow the app's existing protected-route pattern.
- Enrollment count consistency should be achieved by reusing shared read/query logic rather than creating a second count definition.
- "Ordered by enrollment time" means `enrolledAt` ascending, earliest enrollment first.
