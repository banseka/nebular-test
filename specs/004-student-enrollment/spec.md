# Feature Specification: Student Browse & Enroll

**Feature Branch**: `004-student-enrollment`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description: "Milestone 4 — Student: Browse & Enroll. Students and other authenticated users can browse published programs, students can enroll in open cohorts, and enrollment invariants must hold under duplicate, full-capacity, and edge conditions."

## Clarifications

### Session 2026-06-29

- Q: Should `/programs/[id]` allow an owning coach to view their unpublished program, or remain published-only for everyone? -> A: `/programs/[id]` shows only PUBLISHED programs for everyone; owning coaches use `/coach/programs/[id]` for drafts/archived programs.
- Q: What exact user-facing message should duplicate same-cohort enrollment return? -> A: `Already enrolled in this cohort`.
- Q: How should `/programs` combine title, domain, and coach filters when multiple filters are present? -> A: A program must match all active filters: title AND domain AND coach name.
- Q: Which roles can access `/my-programs`? -> A: `/my-programs` is accessible only to STUDENT users; COACH and ADMIN are blocked or redirected.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse Published Programs (Priority: P1)

An authenticated user views available job-immersion programs and narrows the list by title, domain, or coach name so they can find a relevant published opportunity.

**Why this priority**: Students cannot enroll if they cannot discover available programs. The published-only rule also protects draft and archived program content from accidental exposure.

**Independent Test**: Can be fully tested by signing in as any authenticated role, opening the programs list, applying each filter, and verifying only published programs appear.

**Acceptance Scenarios**:

1. **Given** an authenticated user is on `/programs`, **When** the page loads without filters, **Then** the user sees all and only published programs.
2. **Given** an authenticated user is on `/programs`, **When** they search by a partial title match, **Then** only published programs with matching titles remain visible.
3. **Given** an authenticated user is on `/programs`, **When** they filter by an exact domain value, **Then** only published programs in that domain remain visible.
4. **Given** an authenticated user is on `/programs`, **When** they search by a partial coach name match, **Then** only published programs whose coach names match remain visible.
5. **Given** an authenticated user applies title, domain, and coach filters together, **When** `/programs` renders results, **Then** every visible program matches all active filters.
6. **Given** a program is draft or archived, **When** any authenticated user views `/programs`, **Then** that program is absent regardless of the user's role.

---

### User Story 2 - View Program Details and Cohorts (Priority: P2)

An authenticated user opens a published program detail page to understand the program, coach, learning outcomes, and available cohorts before deciding whether to enroll.

**Why this priority**: Students need enough context to choose the right cohort, and the system must prevent direct URL guessing from exposing unpublished programs.

**Independent Test**: Can be tested by opening a published program detail route and a draft or archived program detail route as a student, then verifying the published detail renders and unpublished detail does not.

**Acceptance Scenarios**:

1. **Given** an authenticated user opens `/programs/[id]` for a published program, **When** the page loads, **Then** it shows title, description, domain, target audience, difficulty, learning outcomes, coach name, and cohorts.
2. **Given** a published program has cohorts, **When** an authenticated user views its detail page, **Then** each cohort shows status, date range, current enrollment count, and maximum participant count.
3. **Given** a student guesses the id of a draft or archived program, **When** they open `/programs/[id]`, **Then** the program detail is not shown.
4. **Given** any authenticated user, including an owning coach or admin, guesses the id of a draft or archived program, **When** they open `/programs/[id]`, **Then** the public program detail is not shown.
5. **Given** the owning coach opens their own unpublished program through coach-owned routes, **When** they view the program, **Then** existing coach management behavior is not changed by this feature.

---

### User Story 3 - Student Enrolls in an Open Cohort (Priority: P3)

A logged-in student enrolls in an open cohort from a published program and can later see that enrollment, including the full session schedule, in their own programs page.

**Why this priority**: Enrollment is the business action that turns browsing into participation. The data must stay correct under duplicate, full, and concurrent attempts.

**Independent Test**: Can be tested by signing in as a student, enrolling in an open cohort, then opening `/my-programs` and verifying the enrollment, session schedule, and participant counts.

**Acceptance Scenarios**:

1. **Given** a student views a published program with an open cohort, **When** they enroll in that cohort, **Then** an enrollment is created and the cohort appears in `/my-programs`.
2. **Given** a student is enrolled in a cohort, **When** they open `/my-programs`, **Then** they see the program title, coach name, cohort date range, full ordered session schedule, and current participant count.
3. **Given** a student is already enrolled in one cohort under a program, **When** they enroll in a different cohort under the same program, **Then** the second enrollment is allowed.
4. **Given** a non-student authenticated user attempts to enroll, **When** the enrollment action is submitted, **Then** the action is rejected server-side.
5. **Given** a coach or admin directly opens `/my-programs`, **When** the request is authorized server-side, **Then** access is blocked or redirected because the page is student-only.

---

### User Story 4 - Enrollment Integrity Under Edge Conditions (Priority: P4)

The system rejects invalid enrollment attempts and keeps cohort capacity status correct even when attempts happen at the edge of capacity or under duplicate submissions.

**Why this priority**: Enrollment mistakes create real student-facing confusion and break cohort capacity guarantees. These rules must hold even when users retry or requests arrive close together.

**Independent Test**: Can be tested through direct action invocation under duplicate and full-capacity conditions, verifying database state after each attempt.

**Acceptance Scenarios**:

1. **Given** a cohort is full, **When** a student attempts to enroll, **Then** the student sees `Cohort is full` and no enrollment is created.
2. **Given** a student is already enrolled in a cohort, **When** they attempt to enroll in the same cohort again, **Then** the duplicate is rejected and no second enrollment exists.
3. **Given** a cohort has one remaining seat, **When** an enrollment fills that last seat, **Then** the enrollment is created and the cohort status becomes FULL as one indivisible outcome.
4. **Given** duplicate enrollment attempts occur close together, **When** the system processes them, **Then** only one enrollment exists for that student and cohort.

### Edge Cases

- A full cohort rejects new enrollment with the exact clear error `Cohort is full`.
- A duplicate enrollment attempt rejects with the exact clear error `Already enrolled in this cohort` and creates no duplicate row even if two attempts happen close together.
- A student may enroll in multiple different cohorts under the same program; the duplicate rule is scoped to the same student and same cohort only.
- A cohort that reaches exactly its maximum participant count flips to FULL in the same outcome as the enrollment.
- A CLOSED or FULL cohort rejects enrollment even if it appears through an old page load.
- A draft or archived program is unreachable through public `/programs` and `/programs/[id]` routes for every authenticated role; owning coaches must use coach management routes for unpublished programs.
- A non-student authenticated user can browse published programs but cannot perform enrollment actions.
- A non-student authenticated user cannot access `/my-programs` even by direct navigation.
- Search and filters never widen results beyond published programs.
- Multiple active `/programs` filters narrow results using AND semantics.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST show only published programs on `/programs`.
- **FR-002**: System MUST support filtering published programs by partial title match.
- **FR-003**: System MUST support filtering published programs by exact domain value.
- **FR-004**: System MUST support filtering published programs by partial coach name match.
- **FR-005**: System MUST combine multiple active `/programs` filters with AND semantics, so a visible program matches every provided title, domain, and coach filter.
- **FR-006**: System MUST reuse the existing published-only program filtering behavior rather than creating a second independent definition of published visibility.
- **FR-007**: System MUST allow any authenticated role to view `/programs`.
- **FR-008**: System MUST allow any authenticated role to view public `/programs/[id]` only when the program is published, except that existing owning-coach management access remains governed by coach routes.
- **FR-009**: System MUST prevent every authenticated role from viewing draft or archived program detail pages through direct public `/programs/[id]` access.
- **FR-010**: Program detail MUST show title, description, domain, target audience, difficulty, learning outcomes, coach name, and cohorts.
- **FR-011**: Program detail MUST show each cohort's status, date range, current enrollment count, and maximum participant count.
- **FR-012**: `/my-programs` MUST show only the logged-in student's enrollments.
- **FR-013**: System MUST allow only STUDENT users to access `/my-programs`; COACH and ADMIN users MUST be blocked or redirected server-side.
- **FR-014**: Each item on `/my-programs` MUST show program title, coach name, cohort date range, full ordered session schedule, session title, session date, session duration, session order, and current participant count.
- **FR-015**: System MUST allow only users with the STUDENT role to enroll in cohorts.
- **FR-016**: System MUST allow enrollment only into cohorts with OPEN status.
- **FR-017**: System MUST reject enrollment into a full cohort with the exact clear error `Cohort is full`.
- **FR-018**: System MUST create no Enrollment row when enrollment is rejected because the cohort is full.
- **FR-019**: System MUST reject duplicate enrollment for the same student and same cohort.
- **FR-020**: System MUST rely on the enrollment uniqueness guarantee as the source of truth for duplicate prevention, so close-together duplicate attempts cannot create two enrollments.
- **FR-021**: System MUST reject duplicate enrollment with the exact clear error `Already enrolled in this cohort` and create no duplicate Enrollment row.
- **FR-022**: System MUST update a cohort's status to FULL when an enrollment brings the participant count exactly to maximum capacity.
- **FR-023**: The enrollment creation and the status change to FULL MUST succeed or fail together as one indivisible outcome.
- **FR-024**: System MUST allow the same student to enroll in different cohorts under the same program.
- **FR-025**: System MUST verify full-cohort, duplicate-enrollment, and status-to-FULL behavior through direct edge-condition invocation, not only through one happy-path click.
- **FR-AUTH**: System MUST authorize every role-gated operation server-side.
- **FR-VALIDATION**: System MUST validate every mutation input before applying enrollment or visibility changes.
- **FR-INVARIANTS**: System MUST enforce relevant business invariants in server/data-layer logic, not only in the UI.

### Key Entities *(include if feature involves data)*

- **Program**: A job-immersion offering. Relevant attributes include title, description, domain, target audience, difficulty, learning outcomes, publication status, and assigned coach.
- **Coach**: The user who owns a program and appears by name on published program browsing and detail views.
- **Cohort**: A scheduled offering of a program. Relevant attributes include status, start date, end date, maximum participants, current participant count, and sessions.
- **Session**: A scheduled meeting within a cohort. Relevant attributes include title, date, duration, and order.
- **Enrollment**: A student's participation record for a cohort. The uniqueness boundary is one student and one cohort.
- **Student**: A user with permission to enroll in open cohorts and view their own enrolled programs.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of draft and archived programs are absent from `/programs` and unreachable through direct detail URLs for student users in QA scenarios.
- **SC-002**: Users can find a published program by title, domain, or coach name within 30 seconds when matching programs exist.
- **SC-003**: 100% of rejected full-cohort enrollment attempts produce the message `Cohort is full` and create no enrollment.
- **SC-004**: 100% of duplicate same-cohort enrollment attempts return `Already enrolled in this cohort` and leave exactly one enrollment for the student and cohort.
- **SC-005**: 100% of enrollments that fill the final available seat leave the cohort marked FULL immediately after the enrollment outcome.
- **SC-006**: A student enrolled in a cohort can view the program, coach, cohort date range, participant count, and full ordered session schedule from `/my-programs`.
- **SC-007**: Direct edge-condition verification covers full cohort rejection, duplicate enrollment rejection, and last-seat status transition before the milestone is accepted.

## Assumptions

- Existing authentication roles remain STUDENT, COACH, and ADMIN.
- Browsing published programs is available to all authenticated roles, but enrollment actions are STUDENT-only.
- `/my-programs` is a student-owned enrollment page, not a general authenticated dashboard.
- Existing coach-owned management routes remain the place where owning coaches can view or edit their own unpublished programs.
- "Different cohort under the same program" enrollment is intentionally allowed and should be treated as product behavior, not an accidental loophole.
- The public published-program visibility definition already exists and should remain the source of truth for list/detail browsing.
