---

description: "Task list for Cohort & Session Scheduling feature implementation"

---

# Tasks: Cohort & Session Scheduling

**Input**: Design documents from `specs/003-cohort-session-scheduling/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Vitest tests are REQUIRED for authorization rules and business-rule logic touched by the feature.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single Next.js app**: `src/app/`, `src/lib/`, `prisma/`, `tests/`
- Paths shown reflect the project structure from plan.md

---

## Phase 1: Setup

**Purpose**: Project initialization — no setup tasks needed. Milestones 1 and 2 already installed all dependencies and configured the project.

Nothing to do for this phase.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Validation schemas, domain functions, and tests that MUST be complete before any user story can be implemented.

**CRITICAL**: No user story work can begin until this phase is complete.

**Schema note**: The Prisma schema already has CohortStatus (OPEN/FULL/CLOSED), Cohort model, Session model (with durationMinutes @default(45) and @@unique([cohortId, order])), Program.cohorts relation, and AuthAction (COHORT_CREATED, COHORT_UPDATED, SESSION_UPDATED). No schema changes needed.

- [X] T001 Create zod validation schemas (createCohortSchema, updateCohortSchema, updateSessionSchema) in src/lib/validation/cohorts.ts
- [X] T002 Create domain functions (createCohort, getProgramCohorts, getCohortById, requireCohortOwner, updateCohortStatus, updateSessions, autoScheduleSessions) in src/lib/domain/cohorts.ts
- [X] T003 [P] Write Vitest authorization tests for cohort/session ownership in tests/authorization.test.ts
- [X] T004 [P] Write Vitest business-rule tests for cohort/session invariants (endDate > startDate, maxParticipants 1-20, session count match, session dates in range, sequential order) in tests/business-rules.test.ts

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Coach Creates a Cohort with Sessions (Priority: P1) MVP

**Goal**: A coach with a PUBLISHED program can create a cohort, and the system auto-generates N sessions matching the program's sessionsCount.

**Independent Test**: Sign in as a COACH, navigate to a PUBLISHED program's detail page, fill cohort fields, create — verify N sessions exist with sequential orders and dates within range. Attempt creation on DRAFT/ARCHIVED program — verify rejection. Attempt creation as another coach — verify rejection.

### Implementation for User Story 1

- [X] T005 [P] [US1] Create createCohort Server Action in src/app/coach/programs/[id]/cohorts/actions.ts
- [X] T006 [US1] Update program detail page at src/app/coach/programs/[id]/page.tsx to show cohort list with "Create Cohort" form
- [X] T007 [US1] Add audit logging for COHORT_CREATED to createCohort domain function

**Checkpoint**: A coach can create a cohort with sessions and see it on the program detail page.

---

## Phase 4: User Story 2 - Coach Edits Cohort & Sessions (Priority: P2)

**Goal**: A coach can edit a cohort's sessions, update status (OPEN ↔ CLOSED), and manage session details. Cross-coach access is blocked.

**Independent Test**: Sign in as COACH-A, edit a session's title/date, save — changes persist. Set cohort to CLOSED — verify. Sign in as COACH-B, access same cohort URL — verify redirect/forbidden.

### Implementation for User Story 2

- [X] T008 [P] [US2] Create cohort edit page at src/app/coach/cohorts/[id]/edit/page.tsx
- [X] T009 [US2] Create updateCohortStatus and updateSessions Server Actions in src/app/coach/cohorts/[id]/edit/actions.ts and src/app/coach/cohorts/[id]/actions.ts
- [X] T010 [US2] Add audit logging for COHORT_UPDATED and SESSION_UPDATED to domain functions

**Checkpoint**: Coaches can edit sessions and change cohort status; cross-coach access is blocked.

---

## Phase 5: User Story 3 - Auto-Schedule (Priority: P3)

**Goal**: A coach can trigger an auto-schedule action that proposes evenly distributed session dates.

**Independent Test**: Create a cohort, trigger auto-schedule, verify proposed dates are evenly distributed within the cohort date range. Override a proposal — verify accepted. Override with out-of-range date — verify rejection.

### Implementation for User Story 3

- [X] T011 [US3] Implement autoSchedule domain function, Server Action, and UI trigger button on cohort edit page

**Checkpoint**: Auto-schedule proposes valid dates; coach retains full control.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and hardening.

- [X] T012 Run full test suite and verify existing + new tests pass
- [X] T013 Run quickstart.md validation scenarios end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Complete (Milestones 1 & 2)
- **Foundational (Phase 2)**: BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2
- **US2 (Phase 4)**: Depends on Phase 2 (can be parallel with US1)
- **US3 (Phase 5)**: Depends on Phase 2 and US2 (needs cohort edit page)
- **Polish (Phase 6)**: Depends on all user stories

### Parallel Opportunities

- T003, T004 can run in parallel (Phase 2)
- T005, T008 can run in parallel (US1/US2 share Phase 2 dependency)
- No [P] within US1-3 — each story is sequential within itself

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 2: Foundational (validation, domain functions, tests)
2. Complete Phase 3: US1 (create cohort)
3. **STOP and VALIDATE**: Test US1 independently
4. Demo if ready

### Incremental Delivery

1. Phase 2 complete → Foundation ready
2. Add US1 (create cohort) → MVP: coach can create cohorts with sessions
3. Add US2 (edit cohort/sessions) → coach can manage scheduling
4. Add US3 (auto-schedule) → coach convenience

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Each user story is independently completable and testable
- Write required tests FIRST (T003, T004) and verify they fail before implementing
- Prisma schema already complete — no migrations needed for this milestone
