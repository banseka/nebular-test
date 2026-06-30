# Feature Specification: Explorations

**Feature Branch**: `007-explorations`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description of Milestone 7 — Explorations.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Coach Creates Exploration (Priority: P1)

A coach creates an Exploration linked to one of their own programs OR to a
specific session within one of their own cohorts. The coach provides a title,
description, and optional due date. The system enforces that exactly one of
programId or sessionId is set — not both, not neither. The system verifies
ownership: the coach must own the referenced program (program.coachId matches
session user) or the session must belong to a cohort under a program the coach
owns. A coach cannot create an Exploration linked to another coach's program
or session.

**Why this priority**: Creating explorations is the foundation of the feature.
Without it, no submissions or feedback can exist.

**Independent Test**: Sign in as COACH, create an Exploration linked to own
program. Verify it appears in the program's exploration list. Attempt to
create an Exploration linked to another coach's program — verify 403 error.
Attempt to create with both programId and sessionId set — verify validation
error. Attempt to create with neither set — verify validation error.

**Acceptance Scenarios**:

1. **Given** a coach who owns a program, **When** the coach creates an
   Exploration with programId set to their own program, **Then** the
   Exploration is created and linked to that program.
2. **Given** a coach who owns a program with cohorts and sessions, **When**
   the coach creates an Exploration with sessionId set to a session in one
   of their own cohorts, **Then** the Exploration is created and linked
   to that session.
3. **Given** a coach, **When** the coach creates an Exploration with
   programId set to another coach's program, **Then** the system rejects
   the request with an authorization error.
4. **Given** a coach, **When** the coach creates an Exploration with both
   programId and sessionId set, **Then** the system rejects the request
   with a validation error.
5. **Given** a coach, **When** the coach creates an Exploration with
   neither programId nor sessionId set, **Then** the system rejects the
   request with a validation error.

---

### User Story 2 — Coach Views Submissions and Adds Feedback (Priority: P1)

A coach views all submissions for an Exploration they created. For each
submission, the coach sees the student's name, response text, and submission
date. The coach can add a short feedback comment on any submission. The coach
cannot view or comment on submissions for another coach's Exploration.

**Why this priority**: Coaches need to review and respond to student work.
This is the core coach loop.

**Independent Test**: Sign in as COACH, navigate to an Exploration's
submissions page. Verify all submissions are visible. Add feedback on a
submission. Verify feedback appears. Sign in as a different coach, attempt
to access the same Exploration's submissions — verify 403 error.

**Acceptance Scenarios**:

1. **Given** a coach who created an Exploration with submissions, **When**
   the coach views the Exploration's submissions page, **Then** all
   submissions are listed with student name, response text, and
   submission date.
2. **Given** a coach viewing a submission, **When** the coach adds a
   feedback comment, **Then** the feedback is saved and displayed on
   the submission.
3. **Given** a coach, **When** the coach attempts to view submissions for
   an Exploration created by another coach, **Then** the system rejects
   the request with an authorization error.
4. **Given** a coach, **When** the coach attempts to add feedback on a
   submission for another coach's Exploration, **Then** the system
   rejects the request with an authorization error.

---

### User Story 3 — Student Views and Submits to Explorations (Priority: P1)

A student can view Explorations linked to a program only if they are enrolled
in a cohort under that program. A student can view Explorations linked to a
session only if they are enrolled in the specific cohort the session belongs
to. An unenrolled student cannot see the Exploration at all — not even its
title — via direct ID access.

An enrolled student can submit a text response to an Exploration. Submitting
again updates their existing submission rather than creating a duplicate
(respects the unique constraint on explorationId + studentId). A student can
see their own submission and any feedback from the coach.

**Why this priority**: Students are the primary consumers of explorations.
This completes the core loop.

**Independent Test**: Sign in as STUDENT enrolled in a cohort under a
program with explorations. Verify explorations are visible. Submit a
response. Verify submission appears. Submit again — verify it updates the
existing submission, not a duplicate. Sign in as a STUDENT not enrolled
in any cohort — verify explorations are not visible, even via direct URL.

**Acceptance Scenarios**:

1. **Given** a student enrolled in a cohort under a program, **When** the
   student views the program's explorations, **Then** program-linked
   explorations are visible.
2. **Given** a student enrolled in a cohort, **When** the student views
   explorations linked to sessions in that cohort, **Then** session-linked
   explorations are visible.
3. **Given** a student not enrolled in any cohort under a program, **When**
   the student attempts to view a program-linked exploration via direct ID
   access, **Then** the system returns 404 — the student cannot
   see the exploration title or any details.
4. **Given** a student enrolled in a cohort, **When** the student submits
   a response to an Exploration, **Then** the submission is saved with the
   student's ID, response text, and timestamp.
5. **Given** a student who already submitted to an Exploration, **When**
   the student submits again, **Then** the existing submission is updated
   with the new response text and timestamp — no duplicate is created.
6. **Given** a student with a submission, **When** the student views their
   submission, **Then** the response text and any coach feedback are
   visible.

---

### Edge Cases

- What happens when a coach creates an Exploration with a sessionId that
  belongs to a cohort under a program the coach does NOT own? (Authorization
  error — ownership is derived through session → cohort → program.coachId.)
- What happens when a student tries to submit to an Exploration whose due
  date has passed? (Submission is still allowed — due date is informational,
  not enforced. If enforcement is desired, it should be specified separately.)
- What happens when a coach tries to add feedback on a submission that
  already has feedback? (The feedback is overwritten — coaches can update
  their feedback.)
- What happens when an Exploration is linked to a program and a student is
  enrolled in multiple cohorts under that program? (The student sees the
  exploration once — deduplication is not needed since the exploration is
  linked to the program, not a specific cohort.)
- What happens when a session is deleted that has linked explorations?
  (The Exploration is deleted via cascade — `onDelete: Cascade` in schema.)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a coach to create an Exploration with a
  title, description, optional due date, and exactly one of programId or
  sessionId (not both, not neither).
- **FR-002**: System MUST enforce that the coach owns the referenced
  program (program.coachId matches the session user) before allowing
  Exploration creation.
- **FR-003**: System MUST enforce that the coach owns the session's
  parent program (session → cohort → program.coachId) when sessionId
  is provided.
- **FR-004**: System MUST reject Exploration creation with both programId
  and sessionId set (validation error).
- **FR-005**: System MUST reject Exploration creation with neither
  programId nor sessionId set (validation error).
- **FR-006**: System MUST allow a coach to view all submissions for an
  Exploration they created.
- **FR-007**: System MUST allow a coach to add or update feedback (max
  2000 chars) on any submission for an Exploration they created.
- **FR-008**: System MUST reject coach access to submissions or feedback
  for Explorations created by another coach.
- **FR-009**: System MUST allow a student to view Explorations linked to
  a program only if the student is enrolled in a cohort under that program.
- **FR-010**: System MUST allow a student to view Explorations linked to
  a session only if the student is enrolled in the cohort the session
  belongs to.
- **FR-011**: System MUST prevent unenrolled students from seeing
  Exploration details (title, description, etc.) — not even via direct
  ID access. The system MUST return 404 (not 403) to avoid leaking
  resource existence.
- **FR-012**: System MUST allow an enrolled student to submit a text
  response (max 5000 chars) to an Exploration.
- **FR-013**: System MUST update the existing submission when a student
  submits again to the same Exploration (unique constraint on
  explorationId + studentId).
- **FR-014**: System MUST allow a student to view their own submission
  and any coach feedback.
- **FR-015**: System MUST validate Exploration input with zod before
  processing (title, description required; dueDate optional but must be
  >= now if provided; exactly one of programId/sessionId).
- **FR-016**: System MUST enforce all authorization checks server-side,
  not only in the UI. Errors MUST return structured JSON `{ error, code }`
  format consistent with existing DomainError patterns.
- **FR-AUTH**: System MUST verify coach ownership of the referenced
  program or session before allowing Exploration creation, submission
  viewing, or feedback addition.
- **FR-VALIDATION**: System MUST validate Exploration input with zod
  (exactly one FK enforced via superRefine).
- **FR-INVARIANTS**: System MUST enforce the unique constraint on
  (explorationId, studentId) at the data layer — resubmitting updates,
  not duplicating.

### Key Entities

- **Exploration**: A task or assignment linked to exactly one program or
  session. Has title, description, optional due date. Created by a coach
  (ownership derived through program/session relationship).
- **ExplorationSubmission**: A student's response to an Exploration.
  Contains response text, optional coach feedback, and submission timestamp.
  Unique per (exploration, student) pair — resubmitting updates.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A coach can create an Exploration for their own program or
  session in under 30 seconds.
- **SC-002**: A coach cannot create an Exploration for another coach's
  program or session — 100% of unauthorized attempts are rejected.
- **SC-003**: A student sees only Explorations they are enrolled for —
  0% of unenrolled students can view Exploration details.
- **SC-004**: Resubmitting to the same Exploration updates the existing
  submission — 0% of duplicates created.
- **SC-005**: Coach feedback is visible to the student immediately after
  the coach submits it.

## Assumptions

## Clarifications

### Session 2026-06-29

- Q: Should unenrolled students get 403 or 404 when accessing an Exploration via direct ID? → A: Return 404 — prevents leaking resource existence.
- Q: Should the system reject past due dates when creating an Exploration? → A: Yes — dueDate must be >= now at creation time.
- Q: What are the max lengths for response and feedback text? → A: Responses: 5000 chars, Feedback: 2000 chars.
- Q: How should Explorations be ordered when listed? → A: Newest first (descending createdAt).
- Q: Should error responses be structured JSON or plain text? → A: Structured JSON — `{ error, code }` format.

- The existing Prisma schema for `Exploration` and `ExplorationSubmission`
  is correct and does not need migration changes. The schema already has:
  - `Exploration` with `programId?`, `sessionId?`, `dueDate?`
  - `ExplorationSubmission` with unique constraint on `(explorationId, studentId)`
  - `onDelete: Cascade` for both relations
- The existing zod validation in `src/lib/validation/explorations.ts`
  enforces "at least one FK" via `superRefine`. The "exactly one FK"
  rule (not both) will be added as a domain-level invariant.
- Coach ownership is derived through the program/session relationship,
  not through a `coachId` field on Exploration. This means ownership
  checks require a join through program or session → cohort → program.
- Due date is informational — the system does not prevent submissions
  after the due date. If enforcement is needed, it should be specified
  separately.
- Feedback is a single string field — coaches can overwrite their
  feedback, but there is no version history.
- Students cannot delete their submissions — only update by resubmitting.
- The Exploration list pages (coach and student views) are out of scope
  for this milestone — this milestone covers creation, submission, and
  feedback. List pages may be added in a future milestone.
