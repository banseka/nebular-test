# Feature Specification: Cohort & Session Scheduling

**Feature Branch**: `003-cohort-session-scheduling`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description of Milestone 3 — Coach: Cohort + Session Scheduling.

## User Scenarios & Testing

### User Story 1 - Coach Creates a Cohort with Sessions (Priority: P1)

A coach with a PUBLISHED program can create a cohort for it. During creation,
the coach sets the date range and capacity, and the system auto-generates the
correct number of sessions based on the program's sessionsCount. The coach can
then adjust individual session dates, titles, and descriptions.

**Why this priority**: Without cohorts, programs cannot run. This is the
foundation for enrollment and the core value of the coaching workflow.

**Independent Test**: Sign in as a COACH, navigate to a PUBLISHED program,
create a cohort with valid parameters, and verify that N sessions are created
with sequential order values and dates within the cohort range. The cohort
appears on the program detail page with OPEN status.

**Acceptance Scenarios**:

1. **Given** a PUBLISHED program with sessionsCount=3, **When** a coach creates
   a cohort with startDate=July 6 and endDate=July 20, **Then** 3 sessions are
   created with order=1,2,3 and dates within July 6-20.
2. **Given** a DRAFT program, **When** a coach attempts to create a cohort,
   **Then** the action is rejected with a clear error.
3. **Given** an ARCHIVED program, **When** a coach attempts to create a cohort,
   **Then** the action is rejected with a clear error.
4. **Given** a PUBLISHED program owned by COACH-A, **When** COACH-B attempts to
   create a cohort for it, **Then** the action is rejected with an authorization
   error.
5. **Given** a create-cohort request with endDate before startDate, **When**
   submitted, **Then** the action is rejected with a clear error.
6. **Given** a create-cohort request with maxParticipants=0 or maxParticipants=21,
   **When** submitted, **Then** the action is rejected with a clear error.

---

### User Story 2 - Coach Edits Cohort & Sessions (Priority: P2)

A coach can view and edit an existing cohort's sessions, update session details
(title, description, dateTime, durationMinutes), and change the cohort status
to CLOSED.

**Why this priority**: Coaches need to adjust session timing and content after
creation. Status management is essential for operational control.

**Independent Test**: Sign in as COACH-A, navigate to an existing cohort,
edit a session's title and date, save, and verify changes persist. Sign in as
COACH-B, attempt to access the same cohort URL — verify redirect/forbidden.

**Acceptance Scenarios**:

1. **Given** a cohort with 3 sessions, **When** a coach updates session-1's
   title and dateTime, **Then** the changes are persisted and visible on reload.
2. **Given** a cohort session update with dateTime outside the cohort's
   [startDate, endDate], **When** submitted, **Then** the action is rejected
   with a clear error.
3. **Given** a cohort session update with duplicate order values within the
   cohort, **When** submitted, **Then** the action is rejected with a clear
   error.
4. **Given** a cohort session update with non-sequential gaps in order values,
   **When** submitted, **Then** the action is rejected with a clear error.
5. **Given** a cohort owned by COACH-A, **When** COACH-B attempts to update
   its sessions, **Then** the action is rejected with an authorization error.
6. **Given** an OPEN cohort, **When** a coach sets the status to CLOSED,
   **Then** the status is updated and sessions are preserved.

---

### User Story 3 - Auto-Schedule Sessions (Priority: P3)

After setting a cohort's date range, a coach can trigger an "auto-schedule"
action that proposes evenly distributed session dates. The coach can accept
the proposal as a starting point and still edit individual dates afterward.

**Why this priority**: Reduces manual scheduling effort and produces sensible
default spacing. The coach remains in full control.

**Independent Test**: Create a cohort with startDate=July 6, endDate=July 20,
and sessionsCount=4. Trigger auto-schedule and verify proposed dates are roughly
evenly spaced (e.g., days 0, ~5, ~9, ~14). Reject the schedule and set custom
dates — verify custom dates are accepted.

**Acceptance Scenarios**:

1. **Given** a cohort with startDate, endDate, and sessionsCount, **When** a
   coach triggers auto-schedule, **Then** the system returns proposed session
   dates evenly distributed across the date range.
2. **Given** auto-schedule proposals, **When** a coach modifies any proposed
   date, **Then** the modification is accepted and persisted.
3. **Given** auto-schedule proposals, **When** a coach rejects and sets custom
   dates outside the cohort range, **Then** the action is rejected with a clear
   error (the auto-schedule proposal does not bypass validation).

---

### Edge Cases

- What happens when a coach tries to create a cohort on a program with
  sessionsCount=0 or sessionsCount < 2? (Rejected by existing program
  validation — sessionsCount must be 2-4 per Milestone 2 rules.)
- How does the system handle a session update when the cohort status is
  CLOSED? (CLOSED is a status label at this milestone; editing sessions on
  a CLOSED cohort is still permitted.)
- What happens when sessionsCount changes on the parent program after
  cohorts exist? (Existing cohorts keep their original session count — only
  new cohorts must match the current sessionsCount.)
- What happens if a session's dateTime is set exactly equal to the cohort's
  startDate or endDate boundary? (Boundary dates are valid — inclusive.)

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow a COACH to create a cohort on a PUBLISHED
  program they own.
- **FR-002**: System MUST reject cohort creation on DRAFT or ARCHIVED programs
  with a clear error message.
- **FR-003**: System MUST require `endDate` to be strictly after `startDate`
  (endDate > startDate) for cohort creation.
- **FR-004**: System MUST enforce `maxParticipants` between 1 and 20 inclusive.
- **FR-005**: When a cohort is created, the system MUST create exactly N
  sessions where N equals the parent program's `sessionsCount` at the time of
  creation.
- **FR-006**: Each session's `dateTime` MUST fall within the cohort's
  [startDate, endDate] range, inclusive on both ends.
- **FR-007**: Session `order` values within a cohort MUST be sequential
  starting at 1 with no gaps or duplicates.
- **FR-008**: When a program's `sessionsCount` changes, existing cohorts MUST
  retain their original session count. Only newly created cohorts match the
  current `sessionsCount`.
- **FR-009**: System MUST enforce ownership: a cohort/session can only be
  created, read, or modified by the coach who owns the parent program.
  `coachId` MUST come from the session, never from client input.
- **FR-010**: System MUST allow a coach to update individual session fields
  (title, description, dateTime, durationMinutes) after cohort creation.
- **FR-011**: System MUST allow a coach to change a cohort's status from OPEN
  to CLOSED. The reverse (CLOSED → OPEN) is allowed at this milestone.
- **FR-012**: System MUST provide an "auto-schedule" action that proposes
  evenly distributed session dates within the cohort date range. The coach
  can accept or override any proposal.
- **FR-013**: Auto-schedule proposals MUST NOT bypass standard validation.
  Custom dates set after auto-schedule are still subject to date range and
  ordering rules.
- **FR-014**: Session `durationMinutes` MUST default to 45 if not specified.
- **FR-AUTH**: System MUST authorize every coach-gated operation server-side.
- **FR-VALIDATION**: System MUST validate every mutation input with zod.
- **FR-INVARIANTS**: System MUST enforce cohort and session invariants in
  server/data-layer logic, not only in the UI.

### Key Entities

- **Cohort**: A specific run of a program with a date range (startDate,
  endDate), a participant capacity (maxParticipants), and a status (OPEN,
  CLOSED). Belongs to exactly one Program. Has many Sessions.
- **Session**: A single scheduled meeting within a cohort with a title,
  description, dateTime, durationMinutes, and order. Belongs to exactly one
  Cohort. Sessions are created in batch when the cohort is created.
- **Program** (existing): The parent entity. Must be PUBLISHED for cohort
  creation. Its sessionsCount determines the number of sessions created with
  each cohort.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A coach can create a cohort with sessions in under 3 minutes on
  first attempt.
- **SC-002**: All cohort and session invariant violations (out-of-range dates,
  mismatched session count, non-sequential order, end-before-start) are
  rejected with clear error messages on every attempt.
- **SC-003**: Cross-coach access attempts are blocked 100% of the time —
  verified by direct invocation of server functions with wrong actor.
- **SC-004**: Auto-schedule produces valid proposed dates 100% of the time
  (all dates within cohort range, correct count, proper sequential order).

## Assumptions

- CLOSED is a status label only; no additional edit restrictions are placed on
  CLOSED cohorts at this milestone. Enrollment blocking (FULL) is handled by a
  later milestone.
- Sessions cannot be individually added or deleted after cohort creation. The
  session count is fixed at cohort creation time.
- Order values can be reassigned by the coach if desired, as long as the new
  values remain sequential starting at 1 with no gaps or duplicates.
- The edit page for a cohort includes all sessions in a single form for batch
  or individual editing.
- Auto-schedule distributes sessions evenly: for N sessions over D days, dates
  are proposed at approximately (D / (N-1)) intervals, rounded to reasonable
  boundaries.
- The existing `Program.sessionsCount` and `Cohort` model from the Prisma
  schema (Milestone 2) will be extended or used as-is where appropriate.
