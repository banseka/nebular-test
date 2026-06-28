# Feature Specification: Coach Program CRUD

**Feature Branch**: `002-coach-program-crud`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description: "Milestone 2 — Coach Program CRUD"

## Clarifications

### Session 2026-06-28

- Q: What is the program status state machine? → A: DRAFT ↔ PUBLISHED (bidirectional), PUBLISHED → ARCHIVED (one-way). Coaches can pull a PUBLISHED program back to DRAFT to edit.
- Q: Can a DRAFT be saved with partial data? → A: No, all fields are required even for DRAFT creation. The same full set of required fields applies at all statuses.

## User Scenarios & Testing

### User Story 1 - Coach Creates a Program (Priority: P1)

A logged-in coach navigates to /coach/programs, sees an empty state with a
"Create Program" button, fills out the form, and submits. The program is saved
as DRAFT and appears in their program list.

**Why this priority**: Creating programs is the foundational action that all
subsequent coach flows (editing, publishing, cohort management) depend on.

**Independent Test**: Can be tested by authenticating as a COACH user, filling
the create form with valid data, and verifying the program appears on the coach's
program list with status DRAFT.

**Acceptance Scenarios**:

1. **Given** a coach is authenticated and has no programs, **When** they visit
   /coach/programs, **Then** they see an empty state with a "Create Program"
   button.
2. **Given** a coach is on the create form, **When** they submit with all valid
   fields, **Then** the program is saved as DRAFT and they are redirected to
   /coach/programs where their new program appears.
3. **Given** a coach submits the form with an empty title, **When** validation
   runs, **Then** an inline error message is shown and the program is not saved.
4. **Given** a coach submits the form with sessionsCount of 1 or 5, **When**
   validation runs, **Then** an inline error is shown (must be 2-4).

---

### User Story 2 - Coach Views and Edits a Program (Priority: P1)

A coach navigates to /coach/programs, clicks a program, sees its details, edits
fields, and saves changes. Only the owning coach can access the edit page.

**Why this priority**: Coaches need to update program content and configuration
after creation. Ownership enforcement is a critical security boundary.

**Independent Test**: Can be tested by authenticating as COACH-A, creating a
program, verifying COACH-A can view/edit, then authenticating as COACH-B and
verifying 403/redirect on the same URL.

**Acceptance Scenarios**:

1. **Given** a coach owns a program, **When** they visit /coach/programs/[id],
   **Then** they see the program details with editable fields.
2. **Given** a coach does not own the program, **When** they visit
   /coach/programs/[id], **Then** they are redirected or receive a 403.
3. **Given** a coach edits a program's description and saves, **When** they
   reload the page, **Then** the updated description is shown.
4. **Given** a coach sets maxCohortSize to 10 but recommendedCohortSize is 15,
   **When** validation runs, **Then** an inline error is shown (max must be >=
   recommended).

---

### User Story 3 - Coach Publishes a Program (Priority: P2)

A coach changes a DRAFT program's status to PUBLISHED. The system validates that
all required fields are complete before allowing the publish action.

**Why this priority**: Published programs are the boundary between coach
authoring and student-facing discovery. The validation gate prevents incomplete
programs from reaching students.

**Independent Test**: Can be tested by creating a DRAFT with all fields
complete, publishing it, and verifying the "published only" server-side query
returns it. Then creating an incomplete DRAFT and verifying publish is blocked.

**Acceptance Scenarios**:

1. **Given** a DRAFT program with all required fields complete, **When** the
   coach sets status to PUBLISHED and saves, **Then** the status changes to
   PUBLISHED.
2. **Given** a DRAFT program with a missing required field, **When** the coach
   tries to publish, **Then** an error message is shown and status stays DRAFT.
3. **Given** a coach publishes a program, **When** a student-facing query
   requests "only published programs", **Then** this program is included.

---

### User Story 4 - Student-Facing Published-Only Query (Priority: P3)

A server-side query function exists that returns only PUBLISHED programs.
Even though the student-facing page is built later, the filter is enforced at
the data layer now.

**Why this priority**: Prevents accidental data leakage from day one. When the
student page is built later, it cannot accidentally expose drafts if it uses
this query.

**Independent Test**: Can be tested by creating programs in DRAFT, PUBLISHED,
and ARCHIVED status, then calling the query and verifying only the PUBLISHED
program is returned.

**Acceptance Scenarios**:

1. **Given** programs in DRAFT, PUBLISHED, and ARCHIVED status, **When** the
   published-only query runs, **Then** only the PUBLISHED program is returned.
2. **Given** zero published programs, **When** the query runs, **Then** an empty
   result set is returned.

---

### Edge Cases

- **Coach tries to access another coach's program**: System returns 403 or
  redirects; ownership is enforced server-side, not just hidden in UI.
- **sessionsCount change after cohorts exist**: The program can still be
  updated, but a clear warning is displayed. Existing cohorts keep their
  original session count; only new cohorts match the new sessionsCount.
  Documented as a known limitation, not silently ignored.
- **ARCHIVED programs**: Coaches can archive their own PUBLISHED programs.
  ARCHIVED is terminal; archived programs cannot be restored to PUBLISHED
  or DRAFT. Archived programs are excluded from the published-only query.
  A coach can still view their own archived programs on /coach/programs.
- **Return to DRAFT**: A coach can change a PUBLISHED program back to DRAFT to
  make edits before republishing. This is a deliberate action, not automatic.
- **Concurrent edit**: No locking for MVP. Last save wins. Acceptable for v1.
- **Email notification on publish**: Out of scope for this milestone.

## Requirements

### Functional Requirements

- **FR-001**: COACH users MUST be able to create a new program with all
  required fields via /coach/programs/new.
- **FR-002**: The system MUST set coachId from the authenticated session,
  never from client input, when creating a program.
- **FR-003**: The system MUST default new programs to DRAFT status.
- **FR-004**: COACH users MUST be able to view a list of their programs at
  /coach/programs showing title, domain, status, and cohort count.
- **FR-005**: COACH users MUST be able to view and edit their own programs at
  /coach/programs/[id].
- **FR-006**: The system MUST deny access (403/redirect) when a coach tries to
  view or edit a program they do not own.
- **FR-007**: The state-changing action for status MUST be explicit. Changing
  from DRAFT to PUBLISHED, PUBLISHED to DRAFT, or PUBLISHED to ARCHIVED
  requires a deliberate save action; status does not change on field edits alone.
- **FR-008**: The system MUST validate all fields server-side with zod before
  saving or updating a program.
- **FR-009**: The system MUST reject PUBLISHED status if any required field is
  empty or invalid.
- **FR-010**: learningOutcomes MUST contain at least one item.
- **FR-011**: sessionsCount MUST be an integer between 2 and 4 inclusive.
- **FR-012**: maxCohortSize MUST be an integer between 1 and 20 inclusive.
- **FR-013**: recommendedCohortSize MUST default to 3 and MUST be less than or
  equal to maxCohortSize.
- **FR-014**: The system MUST display a clear empty state on /coach/programs
  when the coach has no programs.
- **FR-015**: A server-side query function MUST exist that returns only
  PUBLISHED programs, usable by future student-facing features.
- **FR-016**: The system MUST display inline validation error messages on the
  create and edit forms.
- **FR-017**: When a coach edits sessionsCount and the program already has
  cohorts with sessions, the system MUST display a warning that existing cohorts
  keep their current session count.
- **FR-018**: A coach MUST be able to archive their own published program
  (status changes to ARCHIVED).
- **FR-AUTH**: Every program mutation MUST verify server-side that the
  authenticated user has the COACH role and owns the program.
- **FR-VALIDATION**: Every mutation input MUST be validated with zod.
- **FR-INVARIANTS**: session count, cohort size, and ownership invariants MUST
  be enforced in server/data-layer logic, not only in the UI.

### Key Entities

- **Program**: Represents a job-immersion program created by a coach. Contains
  title, description, domain, targetAudience, difficulty, sessionsCount,
  recommendedCohortSize, maxCohortSize, learningOutcomes, and status. Owned by
  exactly one coach (User with role COACH). A program has zero or more cohorts.
- **Coach (User)**: The authenticated user with role COACH who owns a set of
  programs. Ownership is established at creation time via the server session and
  enforced on every subsequent read or mutation.
- **Domain**: An enum of career categories (Finance, Consulting, Data, Product,
  Software Engineering, Marketing, Entrepreneurship) that classifies a program.
- **Difficulty**: An enum (BEGINNER, INTERMEDIATE, ADVANCED) indicating program
  level.
- **ProgramStatus**: An enum (DRAFT, PUBLISHED, ARCHIVED) representing the
  program's lifecycle state.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A coach can create a program with all required fields in under 3
  minutes on first attempt.
- **SC-002**: A coach attempting to access another coach's program receives a
  403 or redirect in every case (verified by automated test).
- **SC-003**: The published-only query returns exactly the set of PUBLISHED
  programs and nothing else, regardless of how many DRAFT or ARCHIVED programs
  exist (verified by test).
- **SC-004**: Inline validation errors appear within 1 second of form
  submission for any invalid field combination.
- **SC-005**: A coach can complete the create-publish flow without
  encountering a server error.

## Assumptions

- The existing authentication and authorization system (NextAuth, JWT sessions,
  role-based guards) is reused. COACH role is already assigned to seed users
  via the existing seed script.
- The Prisma data model will be extended with a Program model and related
  enums. The existing AuditLog model will be used to log program mutations.
- Tailwind CSS is used for UI styling (consistent with constitution).
- The form UI uses Server Actions for mutations (consistent with constitution).
- No pagination is needed for the coach's program list in this milestone (most
  coaches will have fewer than 50 programs).
- Email notification on publish is explicitly out of scope for this milestone.
- Mobile-responsive layout is expected for all new pages.
- Program titles are unique per coach (no duplicate titles for the same coach).
