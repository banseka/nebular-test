# Tasks: Cohort & Session Scheduling

**Input**: Design documents from `/specs/003-cohort-session-scheduling/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md, constitution.md

**Tests**: Vitest tests are required for authorization rules and business-rule logic touched by this feature.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Each task includes an exact file path

## Path Conventions

- **App routes**: `src/app/`
- **Domain logic**: `src/lib/domain/`
- **Validation**: `src/lib/validation/`
- **Database**: `prisma/`
- **Tests**: `tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the existing stack and local environment are ready for cohort/session scheduling work.

- [X] T001 Verify PostgreSQL connection and current Prisma schema with `npm.cmd exec prisma validate` using `.env`
- [X] T002 [P] Review existing program ownership patterns in `src/lib/domain/programs.ts`
- [X] T003 [P] Review existing coach route guards in `src/middleware.ts`
- [X] T004 [P] Review existing authorization test patterns in `tests/authorization.test.ts`
- [X] T005 [P] Review existing business-rule test patterns in `tests/business-rules.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared schema, validation, and domain primitives required by every user story.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 Update `prisma/schema.prisma` to ensure `CohortStatus` includes `FULL`, `Cohort` has `createdAt` and `updatedAt`, `Cohort` has indexes on `programId` and `status`, and `Session` has `durationMinutes`, `order`, and `@@unique([cohortId, order])`
- [X] T007 Generate a Prisma migration for cohort/session schema changes in `prisma/migrations/`
- [X] T008 [P] Add cohort create/update and session update zod schemas in `src/lib/validation/cohorts.ts`
- [X] T009 [P] Add pure invariant helpers for date range, session count, sequential order, and auto-schedule proposals in `src/lib/domain/cohorts.ts`
- [X] T010 Add `requireCohortOwner` in `src/lib/domain/cohorts.ts` to resolve parent program ownership for all cohort/session reads and mutations
- [X] T011 Add audit enum values for cohort/session create/update actions in `prisma/schema.prisma`
- [X] T012 Run `npm.cmd exec prisma generate` after schema updates

**Checkpoint**: Foundation ready - user story implementation can now begin.

---

## Phase 3: User Story 1 - Coach Creates a Cohort with Sessions (Priority: P1) MVP

**Goal**: A coach can create a cohort on their own PUBLISHED program and the system creates the correct number of ordered sessions.

**Independent Test**: Sign in as a COACH, navigate to a PUBLISHED program, create a valid cohort, and verify the cohort appears with OPEN status and N generated sessions where N equals `Program.sessionsCount`.

### Tests for User Story 1

- [X] T013 [P] [US1] Add Vitest authorization tests for coach-only and owner-only cohort creation in `tests/authorization.test.ts`
- [X] T014 [P] [US1] Add Vitest business-rule tests for PUBLISHED-only cohort creation, endDate > startDate, maxParticipants 1..20, and generated session count in `tests/business-rules.test.ts`
- [X] T015 [P] [US1] Add Vitest business-rule tests for generated session order values and session dates within cohort range in `tests/business-rules.test.ts`

### Implementation for User Story 1

- [X] T016 [US1] Implement `createCohort` and `getProgramCohorts` in `src/lib/domain/cohorts.ts`
- [X] T017 [US1] Implement `createCohortAction` in `src/app/coach/programs/[id]/cohorts/actions.ts`
- [X] T018 [US1] Update `src/app/coach/programs/[id]/page.tsx` to show program details, cohort list, and a create-cohort form for PUBLISHED programs
- [X] T019 [P] [US1] Add create-cohort form component in `src/app/coach/programs/[id]/CreateCohortForm.tsx`
- [X] T020 [US1] Ensure `createCohortAction` derives `programId` from route/form context and `coachId` from `session.user.id` in `src/app/coach/programs/[id]/cohorts/actions.ts`
- [X] T021 [US1] Add success redirect from cohort creation to `/coach/cohorts/[id]/edit` in `src/app/coach/programs/[id]/cohorts/actions.ts`
- [X] T022 [US1] Run the quickstart create-cohort validation scenario from `specs/003-cohort-session-scheduling/quickstart.md`

**Checkpoint**: User Story 1 should be fully functional and testable independently.

---

## Phase 4: User Story 2 - Coach Edits Cohort & Sessions (Priority: P2)

**Goal**: A coach can edit cohort status and session fields while date/order invariants and ownership are enforced server-side.

**Independent Test**: Sign in as COACH-A, edit an existing cohort's session title/date and status, reload to verify persistence, then sign in as COACH-B and verify direct URL/action access is blocked.

### Tests for User Story 2

- [X] T023 [P] [US2] Add Vitest authorization tests for `requireCohortOwner` and cross-coach session update rejection in `tests/authorization.test.ts`
- [X] T024 [P] [US2] Add Vitest business-rule tests for session date within cohort bounds in `tests/business-rules.test.ts`
- [X] T025 [P] [US2] Add Vitest business-rule tests for duplicate and non-sequential session order rejection in `tests/business-rules.test.ts`
- [X] T026 [P] [US2] Add Vitest business-rule tests for OPEN/CLOSED cohort status updates preserving sessions in `tests/business-rules.test.ts`

### Implementation for User Story 2

- [X] T027 [US2] Implement `getCohortById`, `updateCohort`, and `updateSessions` in `src/lib/domain/cohorts.ts`
- [X] T028 [US2] Implement cohort status Server Action in `src/app/coach/cohorts/[id]/actions.ts`
- [X] T029 [US2] Implement batch session edit Server Action in `src/app/coach/cohorts/[id]/edit/actions.ts`
- [X] T030 [US2] Create cohort edit page in `src/app/coach/cohorts/[id]/edit/page.tsx`
- [X] T031 [P] [US2] Create cohort/session edit form component in `src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx`
- [X] T032 [US2] Ensure edit page and actions call `requireCohortOwner` before rendering or mutating data in `src/app/coach/cohorts/[id]/edit/page.tsx` and `src/app/coach/cohorts/[id]/edit/actions.ts`
- [X] T033 [US2] Add links from program cohort list to `/coach/cohorts/[id]/edit` in `src/app/coach/programs/[id]/page.tsx`
- [X] T034 [US2] Run the quickstart session editing, status transition, and ownership scenarios from `specs/003-cohort-session-scheduling/quickstart.md`

**Checkpoint**: User Stories 1 and 2 should both work independently.

---

## Phase 5: User Story 3 - Auto-Schedule Sessions (Priority: P3)

**Goal**: A coach can generate evenly distributed proposed session dates and still override them before saving.

**Independent Test**: Create a cohort with a date range and 4 sessions, trigger auto-schedule, verify proposed dates are evenly distributed within range, modify a proposal, save, and verify validation still rejects out-of-range custom dates.

### Tests for User Story 3

- [X] T035 [P] [US3] Add Vitest business-rule tests for evenly distributed auto-schedule proposals in `tests/business-rules.test.ts`
- [X] T036 [P] [US3] Add Vitest authorization tests for owner-only auto-schedule access in `tests/authorization.test.ts`
- [X] T037 [P] [US3] Add Vitest business-rule tests proving auto-schedule proposals do not bypass session date validation in `tests/business-rules.test.ts`

### Implementation for User Story 3

- [X] T038 [US3] Implement `autoScheduleSessions` pure function in `src/lib/domain/cohorts.ts`
- [X] T039 [US3] Implement `autoScheduleAction` in `src/app/coach/cohorts/[id]/edit/actions.ts`
- [X] T040 [US3] Add auto-schedule controls and proposal application behavior to `src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx`
- [X] T041 [US3] Ensure auto-schedule action uses `requireCohortOwner` and returns `{ ok: true, proposals: [{ order, dateTime }] }` in `src/app/coach/cohorts/[id]/edit/actions.ts`
- [X] T042 [US3] Run the quickstart auto-schedule validation scenario from `specs/003-cohort-session-scheduling/quickstart.md`

**Checkpoint**: All user stories should now be independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, documentation, and cleanup across all stories.

- [X] T043 [P] Update `specs/003-cohort-session-scheduling/quickstart.md` if implemented routes or validation messages differ from the planned flow
- [X] T044 [P] Add or update QA notes for cohort/session scheduling in `.gstack/qa-reports/`
- [X] T045 Run `npm.cmd exec prisma validate` and record the result
- [X] T046 Run `npm.cmd test` and ensure all authorization and business-rule tests pass
- [X] T047 Run `npm.cmd run lint` and fix any reported issues
- [X] T048 Perform manual browser verification for P1, P2, and P3 at `http://localhost:3000/coach/programs`
- [X] T049 Review `src/lib/domain/cohorts.ts` and `src/app/coach/cohorts/[id]/edit/actions.ts` for any client-trusted ownership, role, or invariant fields

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - blocks all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - MVP cohort creation
- **User Story 2 (Phase 4)**: Depends on Foundational and benefits from US1-created cohorts, but can be tested with seeded or fixture cohorts
- **User Story 3 (Phase 5)**: Depends on Foundational and the US2 edit surface
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Required MVP; no dependency on US2 or US3
- **User Story 2 (P2)**: Can start after Foundational, but manual UX validation is easiest after US1
- **User Story 3 (P3)**: Requires cohort edit page/actions from US2

### Within Each User Story

- Required authorization and business-rule tests should be written before implementation
- Validation schemas before Server Actions
- Domain services before Server Actions
- Server Actions before UI forms
- Browser/quickstart validation after implementation

### Parallel Opportunities

- T002-T005 can run in parallel during Setup
- T008 and T009 can run in parallel after schema review
- US1 tests T013-T015 can run in parallel
- US2 tests T023-T026 can run in parallel
- US3 tests T035-T037 can run in parallel
- UI component tasks can run in parallel with domain/action tasks when they touch different files

---

## Parallel Example: User Story 1

```bash
# Launch required tests for User Story 1 together:
Task: "T013 [P] [US1] Add Vitest authorization tests for coach-only and owner-only cohort creation in tests/authorization.test.ts"
Task: "T014 [P] [US1] Add Vitest business-rule tests for PUBLISHED-only cohort creation, endDate > startDate, maxParticipants 1..20, and generated session count in tests/business-rules.test.ts"
Task: "T015 [P] [US1] Add Vitest business-rule tests for generated session order values and session dates within cohort range in tests/business-rules.test.ts"

# Launch independent implementation work:
Task: "T016 [US1] Implement createCohort and getProgramCohorts in src/lib/domain/cohorts.ts"
Task: "T019 [P] [US1] Add create-cohort form component in src/app/coach/programs/[id]/CreateCohortForm.tsx"
```

---

## Parallel Example: User Story 2

```bash
# Launch required tests for User Story 2 together:
Task: "T023 [P] [US2] Add Vitest authorization tests for requireCohortOwner and cross-coach session update rejection in tests/authorization.test.ts"
Task: "T024 [P] [US2] Add Vitest business-rule tests for session date within cohort bounds in tests/business-rules.test.ts"
Task: "T025 [P] [US2] Add Vitest business-rule tests for duplicate and non-sequential session order rejection in tests/business-rules.test.ts"

# Launch independent implementation work:
Task: "T027 [US2] Implement getCohortById, updateCohort, and updateSessions in src/lib/domain/cohorts.ts"
Task: "T031 [P] [US2] Create cohort/session edit form component in src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx"
```

---

## Parallel Example: User Story 3

```bash
# Launch required tests for User Story 3 together:
Task: "T035 [P] [US3] Add Vitest business-rule tests for evenly distributed auto-schedule proposals in tests/business-rules.test.ts"
Task: "T036 [P] [US3] Add Vitest authorization tests for owner-only auto-schedule access in tests/authorization.test.ts"

# Launch implementation work:
Task: "T038 [US3] Implement autoScheduleSessions pure function in src/lib/domain/cohorts.ts"
Task: "T040 [US3] Add auto-schedule controls and proposal application behavior to src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate: create a cohort on a PUBLISHED program and verify generated sessions
5. Demo MVP cohort creation before continuing

### Incremental Delivery

1. Setup + Foundational -> schema, validation, ownership helpers ready
2. Add US1 -> create cohort with generated sessions -> validate independently
3. Add US2 -> edit sessions/status -> validate independently
4. Add US3 -> auto-schedule proposals -> validate independently
5. Finish polish and cross-cutting checks

### Parallel Team Strategy

1. Complete schema and shared domain/validation foundation together
2. Split tests and UI/domain work by story:
   - Developer A: US1 cohort creation
   - Developer B: US2 cohort/session editing
   - Developer C: US3 auto-schedule after US2 action shape is agreed
3. Integrate through domain functions and Server Actions with shared Vitest coverage

---

## Notes

- [P] tasks touch different files or are otherwise parallelizable after dependencies are met
- [US1], [US2], and [US3] labels map directly to user stories in `spec.md`
- Every mutation must validate with zod and authorize server-side
- Domain logic must enforce business invariants independent of UI validation
- Avoid trusting `coachId`, `programId` ownership, session count, or status transitions from client input
