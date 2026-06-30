# Tasks: Explorations

**Input**: Design documents from `/specs/007-explorations/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Vitest tests REQUIRED for authorization rules and business-rule logic per constitution. Tests written FIRST, verified FAILING before implementation.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prisma schema update for audit logging, validation updates

- [x] T001 Add EXPLORATION_CREATED, EXPLORATION_SUBMITTED, FEEDBACK_ADDED to AuthAction enum in prisma/schema.prisma and run prisma migrate dev
- [x] T002 [P] Update explorationSchema in src/lib/validation/explorations.ts: add "not both" superRefine check, dueDate >= now refinement, responseText max 5000, feedback max 2000

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core domain functions that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create src/lib/domain/explorations.ts with requireExplorationOwner function: loads exploration with program (or session → cohort → program), verifies program.coachId === userId, throws AuthorizationError if not owner
- [x] T004 [P] Create src/lib/domain/explorations.ts with requireExplorationForStudent function: loads exploration, checks enrollment in relevant cohort (program-linked: cohort.programId === exploration.programId; session-linked: cohort.id === session.cohortId), throws AuthorizationError if not enrolled
- [x] T005 [P] Create src/lib/domain/explorations.ts with assertExplorationExactlyOneFk invariant: rejects when both programId and sessionId are set

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Coach Creates Exploration (Priority: P1) MVP

**Goal**: Coach can create an Exploration linked to own program or session

**Independent Test**: Sign in as COACH, create Exploration with own programId. Verify it exists. Attempt with another coach's program — verify 403. Attempt with both FKs — verify validation error.

### Tests for User Story 1 (REQUIRED)

> Write tests FIRST, verify they FAIL before implementation

- [x] T006 [P] [US1] Vitest authorization test: coach cannot create Exploration for another coach's program/session in tests/explorations.test.ts
- [x] T007 [P] [US1] Vitest business-rule test: explorationSchema rejects both programId+sessionId, rejects neither, rejects past dueDate in tests/explorations.test.ts

### Implementation for User Story 1

- [x] T008 [P] [US1] Create src/app/coach/explorations/actions.ts with createExploration Server Action: validates with explorationSchema, verifies coach ownership via requireProgramOwner, creates exploration in DB, logs EXPLORATION_CREATED
- [x] T009 [US1] Wire createExploration to src/components/explorations/CreateExplorationForm.tsx (optional UI — Server Action is the contract)

**Checkpoint**: User Story 1 fully functional and testable independently

---

## Phase 4: User Story 2 — Coach Views Submissions and Adds Feedback (Priority: P1)

**Goal**: Coach can view all submissions for own Exploration and add/update feedback

**Independent Test**: Sign in as COACH, view submissions for own Exploration. Add feedback. Verify it appears. Sign in as different coach — verify 403.

### Tests for User Story 2 (REQUIRED)

> Write tests FIRST, verify they FAIL before implementation

- [x] T010 [P] [US2] Vitest authorization test: coach cannot view submissions or add feedback for another coach's Exploration in tests/explorations.test.ts
- [x] T011 [P] [US2] Vitest business-rule test: addFeedback overwrites existing feedback, feedback max 2000 chars enforced in tests/explorations.test.ts

### Implementation for User Story 2

- [x] T012 [P] [US2] Add getExplorationSubmissions domain function to src/lib/domain/explorations.ts: loads exploration with ownership check, returns submissions with student name, ordered by submittedAt desc
- [x] T013 [P] [US2] Add addFeedback domain function to src/lib/domain/explorations.ts: loads submission with ownership check, validates feedback max 2000 chars, updates feedback field, logs FEEDBACK_ADDED
- [x] T014 [US2] Add getExplorationSubmissions and addFeedback Server Actions to src/app/coach/explorations/actions.ts

**Checkpoint**: User Stories 1 AND 2 both work independently

---

## Phase 5: User Story 3 — Student Views and Submits to Explorations (Priority: P1)

**Goal**: Student can view Explorations for enrolled programs/sessions, submit responses (upsert), view own submission and feedback

**Independent Test**: Sign in as STUDENT enrolled in cohort, view program explorations. Submit response. Resubmit — verify upsert. Sign in as unenrolled student — verify 404.

### Tests for User Story 3 (REQUIRED)

> Write tests FIRST, verify they FAIL before implementation

- [x] T015 [P] [US3] Vitest authorization test: unenrolled student cannot view Exploration details (404 behavior) in tests/explorations.test.ts
- [x] T016 [P] [US3] Vitest business-rule test: resubmission updates existing submission (no duplicate) via unique constraint in tests/explorations.test.ts
- [x] T017 [P] [US3] Vitest business-rule test: submitExploration rejects responseText > 5000 chars in tests/explorations.test.ts

### Implementation for User Story 3

- [x] T018 [P] [US3] Add getStudentExplorations domain function to src/lib/domain/explorations.ts: returns explorations filtered by enrollment (program-linked: enrolled in any cohort under program; session-linked: enrolled in session's cohort), ordered by createdAt desc
- [x] T019 [P] [US3] Add submitExploration domain function to src/lib/domain/explorations.ts: validates enrollment via requireExplorationForStudent, upserts submission (explorationId_studentId unique constraint), logs EXPLORATION_SUBMITTED
- [x] T020 [P] [US3] Add getStudentSubmission domain function to src/lib/domain/explorations.ts: returns student's own submission for an exploration, null if none
- [x] T021 [US3] Add getStudentExplorations, submitExploration, getStudentSubmission Server Actions to src/app/coach/explorations/actions.ts (or new student actions file)

**Checkpoint**: All user stories independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Tests run, quickstart validation, code cleanup

- [x] T022 Run full test suite: npx vitest run tests/explorations.test.ts — verify all authorization and business-rule tests pass
- [x] T023 Run quickstart.md validation scenarios 1-14 — verify expected outcomes
- [x] T024 [P] Run TypeScript type check: npx tsc --noEmit — verify no type errors
- [x] T025 [P] Run linter: npm run lint — verify no lint errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (validation updates needed) — BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Phase 2 completion
  - US1, US2, US3 can proceed in parallel after Phase 2
  - Or sequentially: US1 → US2 → US3
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (Coach Creates)**: No dependencies on other stories
- **US2 (Coach Views/Feedback)**: Depends on US1 (needs explorations to exist)
- **US3 (Student Views/Submits)**: Depends on US1 (needs explorations to exist)

### Within Each User Story

- Tests written FIRST and verified FAILING before implementation
- Domain functions before Server Actions
- zod validation before persistence
- Story complete before moving to next priority

### Parallel Opportunities

- Phase 1: T001 and T002 can run in parallel
- Phase 2: T003, T004, T005 can run in parallel
- Phase 3: T006 and T007 can run in parallel; T008 and T009 can run in parallel
- Phase 4: T010 and T011 can run in parallel; T012 and T013 can run in parallel
- Phase 5: T015, T016, T017 can run in parallel; T018, T019, T020 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch required tests together:
Task: "Vitest authorization test: coach cannot create Exploration for another coach's program/session in tests/explorations.test.ts"
Task: "Vitest business-rule test: explorationSchema rejects both programId+sessionId, rejects neither, rejects past dueDate in tests/explorations.test.ts"

# Launch independent implementation tasks:
Task: "Create src/app/coach/explorations/actions.ts with createExploration Server Action"
Task: "Create src/components/explorations/CreateExplorationForm.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (AuthAction enum + validation updates)
2. Complete Phase 2: Foundational (domain functions)
3. Complete Phase 3: User Story 1 (create exploration)
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 → Test independently → Deploy/Demo (MVP)
3. Add US2 → Test independently → Deploy/Demo
4. Add US3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify required tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- List pages (coach and student exploration lists) are OUT OF SCOPE for this milestone
