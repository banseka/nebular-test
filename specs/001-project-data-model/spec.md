# Feature Specification: Project Data Model

**Feature Branch**: `001-project-data-model`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description: "Milestone 0 - Project Setup & Data Model"

## Clarifications

### Session 2026-06-28

- Q: Should ExplorationSubmission be part of Milestone 0? -> A: Include the
  schema now; seeded submission records are not required.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Initialize Development Foundation (Priority: P1)

As a developer, I need a clean project foundation with a defined domain model so
future Job Immersion Program features can be built against consistent users,
programs, cohorts, sessions, enrollments, explorations, and submissions.

**Why this priority**: No registration, scheduling, enrollment, coaching, or
admin workflow can be implemented safely until the core entities and constraints
exist.

**Independent Test**: Start from an empty local environment and verify the
project can create the complete domain schema without manual data fixes.

**Acceptance Scenarios**:

1. **Given** an empty development database, **When** the schema setup is run,
   **Then** all required entities, relationships, uniqueness rules, and allowed
   status/value sets are available.
2. **Given** a model definition for programs and cohorts, **When** invalid
   capacity or session-count values are attempted, **Then** the system rejects
   values outside the allowed ranges.

---

### User Story 2 - Populate Useful Demo Data (Priority: P2)

As a developer or reviewer, I need realistic development data so I can sign in
as each role and inspect draft programs, published programs, cohorts, sessions,
and enrollments without hand-entering setup records.

**Why this priority**: A populated development environment makes future
milestones faster to verify and reduces ambiguity about expected relationships.

**Independent Test**: Reset the development data, run the seed process once, and
verify the expected accounts, programs, cohorts, sessions, and enrollments exist.

**Acceptance Scenarios**:

1. **Given** an empty development database, **When** the seed process completes,
   **Then** it creates one admin account, two coach accounts, and three student
   accounts using a known development password stored only in protected form.
2. **Given** seeded coach accounts, **When** seeded programs are inspected,
   **Then** programs exist across different coaches and include both draft and
   published statuses.
3. **Given** seeded cohorts, **When** their sessions are inspected, **Then** each
   cohort has a valid number of sessions for its program and all session dates
   fall within the cohort date range.

---

### User Story 3 - Verify Enrollment Baseline (Priority: P3)

As a developer or reviewer, I need sample enrollments that respect cohort rules
so later student and admin workflows have realistic baseline data.

**Why this priority**: Enrollment behavior is central to the platform, but it can
be validated after the foundational schema and seed accounts are present.

**Independent Test**: Inspect the seeded enrollment records and confirm they are
duplicate-free, linked to student accounts, and do not overfill cohorts.

**Acceptance Scenarios**:

1. **Given** seeded students and open cohorts, **When** enrollments are created,
   **Then** there are two to three enrollments linking students to cohorts.
2. **Given** an existing student/cohort enrollment pair, **When** the same pair
   is attempted again, **Then** the system rejects the duplicate.
3. **Given** a seeded cohort, **When** enrollment totals are compared with its
   participant limit, **Then** the cohort is not over capacity.

### Edge Cases

- Public setup data must never create coach or admin accounts through a student
  signup path.
- User email addresses must be unique across all roles.
- Program session counts must stay within the allowed two-to-four session range.
- Recommended cohort size must have a safe default when not provided.
- Cohort and program maximum sizes must reject values below 1 or above 20.
- Session dates must not fall before the cohort start date or after the cohort
  end date.
- Enrollment records must reject duplicate student/cohort pairs.
- Exploration submission schema is included in this milestone; seeded
  submission records are optional and not required.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST define user records with an identifier, unique email,
  protected password value, name, role, and creation timestamp.
- **FR-002**: System MUST support exactly three user roles: STUDENT, COACH, and
  ADMIN.
- **FR-003**: System MUST define program records with title, description,
  domain, target audience, difficulty, session count, cohort-size guidance,
  learning outcomes, status, and assigned coach.
- **FR-004**: System MUST support exactly three program difficulty levels:
  BEGINNER, INTERMEDIATE, and ADVANCED.
- **FR-005**: System MUST support exactly three program statuses: DRAFT,
  PUBLISHED, and ARCHIVED.
- **FR-006**: System MUST restrict program session counts to 2, 3, or 4.
- **FR-007**: System MUST default recommended cohort size to 3 when no value is
  provided.
- **FR-008**: System MUST restrict maximum cohort size and cohort participant
  limit values to the range 1 through 20.
- **FR-009**: System MUST define cohort records with a program, start date, end
  date, participant limit, and status.
- **FR-010**: System MUST support exactly three cohort statuses: OPEN, FULL, and
  CLOSED.
- **FR-011**: System MUST define session records with a cohort, title,
  description, scheduled date and time, duration, and order.
- **FR-012**: System MUST default session duration to 45 minutes when no value is
  provided.
- **FR-013**: System MUST ensure each cohort has the same number of sessions as
  its program's required session count.
- **FR-014**: System MUST ensure every session for a cohort is scheduled within
  that cohort's start and end dates.
- **FR-015**: System MUST define enrollment records with a student, cohort, and
  enrollment timestamp.
- **FR-016**: System MUST prevent duplicate enrollment for the same student and
  cohort.
- **FR-017**: System MUST prevent enrollments that exceed the cohort participant
  limit.
- **FR-018**: System MUST define exploration records with title, description,
  optional due date, and optional links to a program or session.
- **FR-019**: System MUST define exploration submission records with an
  exploration, student, response text, optional feedback, and submission
  timestamp; seeded submission records are not required for Milestone 0.
- **FR-020**: System MUST provide development seed data containing exactly one
  admin account, exactly two coach accounts, and exactly three student accounts.
- **FR-021**: Seeded users MUST use a known development password that is stored
  only in protected password form.
- **FR-022**: Seeded programs MUST include multiple records assigned across both
  coaches and MUST include both draft and published records.
- **FR-023**: Seeded cohorts MUST include valid sessions that satisfy the
  associated program's session-count and cohort date-range rules.
- **FR-024**: Seeded enrollment data MUST include two to three valid enrollments.
- **FR-AUTH**: System MUST authorize every role-gated operation server-side.
- **FR-VALIDATION**: System MUST validate every mutation input with zod.
- **FR-INVARIANTS**: System MUST enforce relevant business invariants in
  server/data-layer logic, not only in the UI.

### Key Entities *(include if feature involves data)*

- **User**: A platform account. Key attributes: id, email, protected password
  value, name, role, createdAt. Relationships: may coach programs when role is
  COACH; may enroll in cohorts and submit explorations when role is STUDENT.
- **Program**: A job immersion offering. Key attributes: id, title,
  description, domain, targetAudience, difficulty, sessionsCount,
  recommendedCohortSize, maxCohortSize, learningOutcomes, status, coachId.
  Relationships: belongs to a coach; has cohorts; may have explorations.
- **Cohort**: A scheduled instance of a program. Key attributes: id, programId,
  startDate, endDate, maxParticipants, status. Relationships: belongs to one
  program; has sessions; has enrollments.
- **Session**: A dated cohort meeting. Key attributes: id, cohortId, title,
  description, dateTime, durationMinutes, order. Relationships: belongs to one
  cohort; may have explorations.
- **Enrollment**: A student's participation in a cohort. Key attributes: id,
  studentId, cohortId, enrolledAt. Relationships: links one student to one
  cohort and must be unique for that pair.
- **Exploration**: An assignment or reflective task. Key attributes: id, title,
  description, optional dueDate, optional programId, optional sessionId.
  Relationships: may belong to a program, a session, or both depending on the
  learning context.
- **ExplorationSubmission**: A student's response to an exploration. Key
  attributes: id, explorationId, studentId, responseText, optional feedback,
  submittedAt. Relationships: belongs to one exploration and one student.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A developer can initialize a fresh development environment and
  produce the complete domain schema in one documented setup flow.
- **SC-002**: The seeded development environment contains 6 users total: 1 admin,
  2 coaches, and 3 students.
- **SC-003**: Seeded program data includes at least 3 programs, includes both
  draft and published programs, and assigns programs to both coaches.
- **SC-004**: Every seeded cohort has a participant limit from 1 through 20 and
  has exactly the number of sessions required by its program.
- **SC-005**: 100% of seeded sessions occur within their cohort's date range.
- **SC-006**: Seeded enrollment data contains 2 to 3 records with no duplicate
  student/cohort pair and no cohort over capacity.
- **SC-007**: Invalid setup attempts for duplicate user email, invalid capacity,
  invalid session count, duplicate enrollment, and over-capacity enrollment are
  rejected.

## Assumptions

- Milestone 0 is limited to project foundation, domain schema, validation
  boundaries, and development seed data; end-user UI flows are handled in later
  milestones.
- Development seed accounts are for local and review environments only and must
  not be treated as production credentials.
- Coaches own programs directly for this milestone; broader coach teams or
  shared ownership are out of scope.
- A session belongs to exactly one cohort, and its order is meaningful within
  that cohort.
- Exploration submission records are included in the Milestone 0 schema, but
  sample submission data may be deferred without blocking the required seed
  dataset.
