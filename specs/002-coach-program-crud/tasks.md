---

description: "Task list for Coach Program CRUD feature implementation"

---

# Tasks: Coach Program CRUD

**Input**: Design documents from `specs/002-coach-program-crud/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Vitest tests are REQUIRED for authorization rules and business-rule logic touched by the feature.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Single Next.js app**: `src/app/`, `src/lib/`, `prisma/`, `tests/`
- Paths shown reflect the project structure from plan.md

---

## Phase 1: Setup

**Purpose**: Project initialization — no setup tasks needed. Milestone 1 already installed next-auth, Prisma, zod, etc.

Nothing to do for this phase.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Prisma schema changes, validation schemas, and domain functions that MUST be complete before any user story can be implemented.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T001 [P] Add Program model, enums (ProgramStatus, Domain, Difficulty), and AuthAction extensions to prisma/schema.prisma
- [X] T002 [P] Add `programs Program[]` relation to the User model in prisma/schema.prisma
- [X] T003 [P] Create zod validation schemas (createProgramSchema, updateProgramSchema) in src/lib/validation/programs.ts
- [X] T004 Create domain functions (getCoachPrograms, getProgramById, requireProgramOwner, getPublishedPrograms) in src/lib/domain/programs.ts
- [X] T005 [P] Write Vitest authorization tests for program ownership and coach role enforcement in tests/authorization.test.ts
- [X] T006 [P] Write Vitest business-rule tests for program field validation (sessionsCount range, maxCohortSize >= recommendedCohortSize, learningOutcomes min 1, cross-field rules) in tests/business-rules.test.ts

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Coach Creates a Program (Priority: P1) MVP

**Goal**: A logged-in coach can create a new program with all required fields via /coach/programs/new. The program is saved as DRAFT and appears on the coach's program list.

**Independent Test**: Authenticate as a COACH, fill the create form with valid data, submit, and verify the program appears on /coach/programs with status DRAFT.

### Implementation for User Story 1

- [X] T007 [P] [US1] Create createProgram Server Action in src/app/coach/programs/new/actions.ts
- [X] T008 [P] [US1] Create create program form page at src/app/coach/programs/new/page.tsx
- [X] T009 [US1] Update /coach/programs list page at src/app/coach/programs/page.tsx to show coach's programs (title, domain, status, cohort count) with empty state
- [X] T010 [US1] Update middleware matcher in src/middleware.ts to include /coach/programs routes

**Checkpoint**: At this point, a coach can create a DRAFT program and see it listed.

---

## Phase 4: User Story 2 - Coach Views and Edits a Program (Priority: P1)

**Goal**: A coach can view and edit their own program at /coach/programs/[id]. Non-owners get 403/redirect. The edit form allows modifying all fields including status.

**Independent Test**: Authenticate as COACH-A, edit a program's description, save, reload — changes persist. Then sign in as COACH-B and verify 403/redirect on the same URL.

### Implementation for User Story 2

- [X] T011 [P] [US2] Create view/edit program page at src/app/coach/programs/[id]/page.tsx
- [X] T012 [US2] Create updateProgram Server Action in src/app/coach/programs/[id]/actions.ts
- [X] T013 [US2] Add ownership enforcement to getProgramById and updateProgram using requireProgramOwner

**Checkpoint**: Coaches can edit their own programs; cross-coach access is blocked.

---

## Phase 5: User Story 3 - Coach Publishes a Program (Priority: P2)

**Goal**: A coach can change a DRAFT program to PUBLISHED (all fields must be complete), change a PUBLISHED program back to DRAFT, or archive a PUBLISHED program. Status changes are explicit actions.

**Independent Test**: Create a DRAFT with all fields complete, publish it, verify status is PUBLISHED. Then unpublish it back to DRAFT, verify. Create an incomplete DRAFT, try to publish — verify error and status stays DRAFT.

### Implementation for User Story 3

- [X] T014 [P] [US3] Add publishProgram, unpublishProgram, and archiveProgram Server Actions in src/app/coach/programs/[id]/actions.ts
- [X] T015 [US3] Add status transition controls to the edit page at src/app/coach/programs/[id]/page.tsx (explicit Publish/Unpublish/Archive buttons)
- [X] T016 [US3] Add publish validation gate in updateProgram — reject PUBLISHED status if any required field is empty or invalid

**Checkpoint**: Coaches can publish, unpublish, and archive programs with proper validation.

---

## Phase 6: User Story 4 - Published-Only Query (Priority: P3)

**Goal**: A server-side function exists that returns only PUBLISHED programs. This is the only permitted query for future student-facing pages.

**Independent Test**: Create programs in DRAFT, PUBLISHED, and ARCHIVED status. Call getPublishedPrograms() and verify only the PUBLISHED program is returned.

### Implementation for User Story 4

- [X] T017 [US4] Implement getPublishedPrograms() in src/lib/domain/programs.ts with status filter
- [X] T018 [US4] Add audit logging for PROGRAM_CREATED, PROGRAM_UPDATED, PROGRAM_PUBLISHED, PROGRAM_ARCHIVED to all Server Actions

**Checkpoint**: Published-only data-layer filter exists and is tested.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edge case handling, sessionsCount warning, and final validation.

- [X] T019 Implement cohorts-exist warning when sessionsCount changes (display warning in UI, existing cohorts keep their session count)
- [X] T020 [P] Run full test suite and verify all 30+ tests pass
- [X] T021 Validate quickstart.md scenarios (code paths confirmed; end-to-end requires running PostgreSQL)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Complete (Milestone 1)
- **Foundational (Phase 2)**: BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2
- **US2 (Phase 4)**: Depends on Phase 2 (can be parallel with US1)
- **US3 (Phase 5)**: Depends on Phase 2 (can be parallel with US1/US2)
- **US4 (Phase 6)**: Depends on Phase 2 (can be parallel with US1-3)
- **Polish (Phase 7)**: Depends on all user stories

### Parallel Opportunities

- T001, T002, T003, T005, T006 can run in parallel (Phase 2)
- T007, T008 can run in parallel (Phase 3)
- All user story phases (3-6) can proceed in parallel after Phase 2 completes
- T014, T018 parallel (Phase 5/6)

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 2: Foundational (Prisma, validation, domain functions, tests)
2. Complete Phase 3: US1 (create program)
3. **STOP and VALIDATE**: Test US1 independently
4. Demo if ready

### Incremental Delivery

1. Phase 2 complete → Foundation ready
2. Add US1 (create) → MVP: coach can create programs
3. Add US2 (edit) → coach can manage programs
4. Add US3 (publish) → coach can publish programs
5. Add US4 (published query) → student data ready

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Each user story is independently completable and testable
- Write required tests FIRST (T005, T006) and verify they fail before implementing
