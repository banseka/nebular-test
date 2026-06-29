# Tasks: Milestone 4 - Student Browse & Enroll

**Input**: Design documents from `specs/004-student-enrollment/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Vitest tests are required for authorization rules, published visibility, enrollment invariants, duplicate prevention, and last-seat transaction behavior.

**Organization**: Tasks are grouped by user story so each story can be implemented and verified independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches different files or does not depend on incomplete tasks.
- **[Story]**: Maps to a user story from [spec.md](./spec.md).
- Every task includes exact file paths.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the Milestone 4 documentation and existing stack are ready for implementation.

- [X] T001 Verify Milestone 4 plan, spec, contracts, and quickstart references in specs/004-student-enrollment/plan.md
- [X] T002 [P] Verify current Prisma schema already contains Program, Cohort, Session, and Enrollment models in prisma/schema.prisma
- [X] T003 [P] Verify package scripts for `test`, `lint`, `prisma:validate`, and `prisma:seed` in package.json
- [X] T004 [P] Review existing seed coverage for published programs, cohorts, sessions, and student users in prisma/seed.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared domain, validation, and authorization foundations that all stories depend on.

**CRITICAL**: No user story implementation should begin until this phase is complete.

- [X] T005 Update enrollment validation to accept only session-derived public action input `{ cohortId }` in src/lib/validation/enrollments.ts
- [X] T006 Add shared published-program filter input types for title, domain, and coach name in src/lib/domain/programs.ts
- [X] T007 Add exact enrollment error constants `Cohort is full` and `Already enrolled in this cohort` in src/lib/domain/enrollments.ts
- [X] T008 Add STUDENT-only helper or reuse `requireRole` consistently for enrollment and `/my-programs` access in src/lib/auth/roles.ts
- [X] T009 [P] Add Vitest fixtures/builders for published programs, cohorts, sessions, and enrollments in tests/business-rules.test.ts

**Checkpoint**: Published visibility and enrollment work can now be implemented per story.

---

## Phase 3: User Story 1 - Browse Published Programs (Priority: P1) MVP

**Goal**: Any authenticated role can view `/programs`, see all and only published programs, and narrow results by title, domain, and coach name using AND semantics.

**Independent Test**: Sign in as any role, open `/programs`, verify DRAFT/ARCHIVED programs are absent, and verify each filter plus combined filters only returns published matching programs.

### Tests for User Story 1

- [X] T010 [P] [US1] Add Vitest coverage for published-only list filtering in tests/business-rules.test.ts
- [X] T011 [P] [US1] Add Vitest coverage for AND-combined title, domain, and coach filters in tests/business-rules.test.ts

### Implementation for User Story 1

- [X] T012 [US1] Expand `getPublishedPrograms` or add adjacent published-list helper with title/domain/coach filters in src/lib/domain/programs.ts
- [X] T013 [US1] Include coach name in published program list query results in src/lib/domain/programs.ts
- [X] T014 [US1] Update `/programs` server page to allow all authenticated roles and render published program cards in src/app/programs/page.tsx
- [X] T015 [US1] Add search and filter form controls wired to query params in src/app/programs/page.tsx
- [X] T016 [US1] Ensure `/programs` redirects only logged-out users to signin in src/app/programs/page.tsx

**Checkpoint**: User Story 1 is independently functional and testable as the MVP.

---

## Phase 4: User Story 2 - View Program Details and Cohorts (Priority: P2)

**Goal**: Any authenticated role can open public details for published programs only, with coach information and cohort capacity details.

**Independent Test**: Open `/programs/[id]` for a PUBLISHED program and verify detail/cohort content; open a DRAFT or ARCHIVED id directly and verify the public detail does not render for any role.

### Tests for User Story 2

- [X] T017 [P] [US2] Add Vitest coverage for public detail lookup returning only PUBLISHED programs in tests/business-rules.test.ts
- [X] T018 [P] [US2] Add Vitest coverage for cohort current enrollment count projection in tests/business-rules.test.ts

### Implementation for User Story 2

- [X] T019 [US2] Add published program detail query with coach, cohorts, sessions count, and enrollment counts in src/lib/domain/programs.ts
- [X] T020 [US2] Create public program detail route that returns notFound or redirect for unpublished programs in src/app/programs/[id]/page.tsx
- [X] T021 [US2] Render program title, description, domain, target audience, difficulty, learning outcomes, and coach name in src/app/programs/[id]/page.tsx
- [X] T022 [US2] Render cohort status, date range, current enrollment count, and max participants in src/app/programs/[id]/page.tsx
- [X] T023 [US2] Link each `/programs` list item to `/programs/[id]` in src/app/programs/page.tsx

**Checkpoint**: User Stories 1 and 2 work independently for authenticated browse/detail flows.

---

## Phase 5: User Story 3 - Student Enrolls in an Open Cohort (Priority: P3)

**Goal**: A STUDENT can enroll in an OPEN cohort from a published program and see the enrollment with full schedule on `/my-programs`; non-students cannot enroll or access `/my-programs`.

**Independent Test**: Sign in as a student, enroll in an OPEN cohort, open `/my-programs`, and verify program, coach, cohort, participant count, and ordered session schedule. Directly test COACH/ADMIN are blocked from enrollment and `/my-programs`.

### Tests for User Story 3

- [X] T024 [P] [US3] Add Vitest authorization tests for STUDENT-only enrollment and non-student rejection in tests/authorization.test.ts
- [X] T025 [P] [US3] Add Vitest authorization tests for STUDENT-only `/my-programs` access behavior in tests/authorization.test.ts
- [X] T026 [P] [US3] Add Vitest domain test for successful OPEN cohort enrollment in tests/business-rules.test.ts
- [X] T027 [P] [US3] Add Vitest domain test allowing same student enrollment in two different cohorts under the same program in tests/business-rules.test.ts

### Implementation for User Story 3

- [X] T028 [US3] Implement transactional `enrollStudentInCohort` happy path for STUDENT actors in src/lib/domain/enrollments.ts
- [X] T029 [US3] Create `enrollInCohort` Server Action that validates `cohortId` and derives actor id from session in src/app/programs/[id]/actions.ts
- [X] T030 [US3] Add enrollment controls on OPEN cohorts for STUDENT users in src/app/programs/[id]/page.tsx
- [X] T031 [US3] Add student enrollment list query with program, coach, cohort, enrollment counts, and ordered sessions in src/lib/domain/enrollments.ts
- [X] T032 [US3] Create STUDENT-only `/my-programs` page with enrolled cohort cards and ordered session schedules in src/app/my-programs/page.tsx
- [X] T033 [US3] Add empty state linking students back to `/programs` in src/app/my-programs/page.tsx

**Checkpoint**: User Story 3 delivers student enrollment and the student-owned enrolled-programs page.

---

## Phase 6: User Story 4 - Enrollment Integrity Under Edge Conditions (Priority: P4)

**Goal**: Invalid and edge enrollment attempts preserve database integrity under full, duplicate, and last-seat conditions.

**Independent Test**: Directly invoke the enrollment domain/action path for full cohorts, duplicate same-cohort attempts, close-together duplicate attempts, and one-seat-remaining cohorts; verify exact messages and database state.

### Tests for User Story 4

- [X] T034 [P] [US4] Add Vitest test that full cohort enrollment returns exact `Cohort is full` and creates no row in tests/business-rules.test.ts
- [X] T035 [P] [US4] Add Vitest test that duplicate same-cohort enrollment returns exact `Already enrolled in this cohort` and leaves one row in tests/business-rules.test.ts
- [X] T036 [P] [US4] Add Vitest test that close-together duplicate enrollment attempts rely on the unique constraint and leave one row in tests/business-rules.test.ts
- [X] T037 [P] [US4] Add Vitest test that last-seat enrollment creates the Enrollment and updates cohort status to FULL in one transaction in tests/business-rules.test.ts
- [X] T038 [P] [US4] Add Vitest test that rejected enrollment into CLOSED or FULL cohorts creates no row in tests/business-rules.test.ts

### Implementation for User Story 4

- [X] T039 [US4] Map Prisma unique-constraint failures to exact duplicate enrollment error in src/lib/domain/enrollments.ts
- [X] T040 [US4] Enforce OPEN-only and full-capacity rejection before enrollment persistence in src/lib/domain/enrollments.ts
- [X] T041 [US4] Update cohort status to FULL within the same Prisma transaction as the enrollment write in src/lib/domain/enrollments.ts
- [X] T042 [US4] Ensure `enrollInCohort` surfaces exact full and duplicate messages to the program detail page in src/app/programs/[id]/actions.ts
- [X] T043 [US4] Render enrollment error/success feedback without claiming success on rejected submissions in src/app/programs/[id]/page.tsx

**Checkpoint**: User Story 4 proves enrollment invariants hold under direct edge-condition checks.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, UX cleanup, and documentation alignment across all stories.

- [X] T044 [P] Update quickstart validation notes with final route and test commands in specs/004-student-enrollment/quickstart.md
- [X] T045 [P] Ensure `/programs` UI text and empty state are consistent with existing app styling in src/app/programs/page.tsx
- [X] T046 [P] Ensure `/programs/[id]` detail and enrollment controls are responsive and consistent with existing app styling in src/app/programs/[id]/page.tsx
- [X] T047 [P] Ensure `/my-programs` schedule display is responsive and consistent with existing app styling in src/app/my-programs/page.tsx
- [X] T048 Run `npm.cmd exec prisma validate` from the repository root
- [X] T049 Run `npm.cmd test` from the repository root
- [X] T050 Run `npm.cmd run lint` from the repository root

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: No dependencies.
- **Phase 2 Foundational**: Depends on Phase 1 and blocks all user stories.
- **Phase 3 US1**: Depends on Phase 2 and is the MVP.
- **Phase 4 US2**: Depends on Phase 2; integrates naturally after US1 because list links lead to detail.
- **Phase 5 US3**: Depends on Phase 2 and benefits from US2 for enrollment UI placement.
- **Phase 6 US4**: Depends on US3 enrollment domain/action path.
- **Phase 7 Polish**: Depends on all desired stories being complete.

### User Story Dependencies

- **US1 Browse Published Programs**: Can start after Phase 2; no dependency on other stories.
- **US2 Program Details**: Can start after Phase 2, but final link integration depends on US1.
- **US3 Student Enrollment**: Can start after Phase 2 for domain work, but final UI depends on US2 detail route.
- **US4 Enrollment Integrity**: Depends on US3 enrollment implementation and hardens it.

### Within Each User Story

- Write required tests before implementation and confirm they fail.
- Domain/query helpers before pages or Server Actions.
- Validation and server-side authorization before persistence.
- Story checkpoint must pass before moving to the next priority in a sequential implementation.

### Parallel Opportunities

- T002, T003, and T004 can run in parallel during setup.
- T009 can run while T005-T008 are being implemented if fixtures do not depend on final helper names.
- US1 tests T010-T011 can run in parallel.
- US2 tests T017-T018 can run in parallel.
- US3 tests T024-T027 can run in parallel.
- US4 tests T034-T038 can run in parallel.
- Polish UI tasks T045-T047 can run in parallel after their routes exist.

---

## Parallel Example: User Story 1

```text
Task: "T010 [P] [US1] Add Vitest coverage for published-only list filtering in tests/business-rules.test.ts"
Task: "T011 [P] [US1] Add Vitest coverage for AND-combined title, domain, and coach filters in tests/business-rules.test.ts"
```

```text
Task: "T012 [US1] Expand `getPublishedPrograms` or add adjacent published-list helper with title/domain/coach filters in src/lib/domain/programs.ts"
Task: "T014 [US1] Update `/programs` server page to allow all authenticated roles and render published program cards in src/app/programs/page.tsx"
```

## Parallel Example: User Story 3

```text
Task: "T024 [P] [US3] Add Vitest authorization tests for STUDENT-only enrollment and non-student rejection in tests/authorization.test.ts"
Task: "T026 [P] [US3] Add Vitest domain test for successful OPEN cohort enrollment in tests/business-rules.test.ts"
Task: "T027 [P] [US3] Add Vitest domain test allowing same student enrollment in two different cohorts under the same program in tests/business-rules.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 setup checks.
2. Complete Phase 2 foundations.
3. Complete Phase 3 US1 published program browsing and filters.
4. Validate `/programs` independently with Vitest and browser QA.

### Incremental Delivery

1. Ship US1 browse/filter visibility.
2. Add US2 public detail with cohort counts.
3. Add US3 student enrollment and `/my-programs`.
4. Add US4 direct edge-condition hardening and transaction tests.
5. Complete polish and run quickstart validation.

### Parallel Team Strategy

1. One developer handles published program read helpers and browse UI.
2. One developer handles detail/cohort projection.
3. One developer handles enrollment transaction/domain tests.
4. Integrate through the shared domain functions before final QA.

---

## Notes

- [P] tasks touch different files or can be completed independently.
- [US1]-[US4] labels map directly to the four user stories in spec.md.
- The duplicate same-cohort error must be exactly `Already enrolled in this cohort`.
- The full cohort error must be exactly `Cohort is full`.
- Public `/programs/[id]` must remain PUBLISHED-only for every role.
- `/my-programs` must remain STUDENT-only server-side.
