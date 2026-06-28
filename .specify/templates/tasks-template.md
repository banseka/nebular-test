---

description: "Task list template for feature implementation"
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. For this project, Vitest tests
are REQUIRED for authorization rules and business-rule logic touched by the
feature. Other tests are OPTIONAL unless explicitly requested in the feature
specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single Next.js app**: `src/app/`, `src/components/`, `src/lib/`, `prisma/`, `tests/`
- **Tests**: `tests/` or colocated `*.test.ts` files as selected in plan.md
- Paths shown below are examples - adjust based on plan.md structure

<!--
  ============================================================================
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.

  The /speckit-tasks command MUST replace these with actual tasks based on:
  - User stories from spec.md (with their priorities P1, P2, P3...)
  - Feature requirements from plan.md
  - Entities from data-model.md
  - Endpoints from contracts/
  - Constitution requirements for stack, authorization, zod validation,
    data-layer business rules, and Vitest coverage

  Tasks MUST be organized by user story so each story can be:
  - Implemented independently
  - Tested independently
  - Delivered as an MVP increment

  DO NOT keep these sample tasks in the generated tasks.md file.
  ============================================================================
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize Next.js App Router TypeScript project with Tailwind CSS
- [ ] T003 [P] Configure Prisma ORM and PostgreSQL environment variables
- [ ] T004 [P] Configure linting, formatting, and TypeScript strictness
- [ ] T005 [P] Configure Vitest for server/domain authorization and business-rule tests

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

Examples of foundational tasks (adjust based on your project):

- [ ] T006 Setup database schema and migrations framework in prisma/
- [ ] T007 [P] Implement credential-based session authentication
- [ ] T008 [P] Implement server-side role authorization helpers for STUDENT, COACH, and ADMIN
- [ ] T009 Create shared zod validation patterns for mutation inputs
- [ ] T010 Create server/domain functions for protected mutations
- [ ] T011 Create business-rule helpers for cohort capacity, sessions, and enrollment invariants
- [ ] T012 Configure error handling and environment configuration management

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) MVP

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 1 (REQUIRED when authorization or business rules are touched)

> **NOTE: Write required tests FIRST, ensure they FAIL before implementation**

- [ ] T013 [P] [US1] Vitest authorization test for [protected action] in tests/[area]/[name].test.ts
- [ ] T014 [P] [US1] Vitest business-rule test for [invariant] in tests/[area]/[name].test.ts

### Implementation for User Story 1

- [ ] T015 [P] [US1] Create or update Prisma model for [Entity1] in prisma/schema.prisma
- [ ] T016 [P] [US1] Create [component/page] in src/[location]/[file].tsx
- [ ] T017 [US1] Implement domain logic in src/lib/[area]/[service].ts
- [ ] T018 [US1] Implement Server Action or justified API route in src/[location]/[file].ts
- [ ] T019 [US1] Add zod validation and server-side authorization
- [ ] T020 [US1] Add data-layer business-rule enforcement

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - [Title] (Priority: P2)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 2 (REQUIRED when authorization or business rules are touched)

- [ ] T021 [P] [US2] Vitest authorization test for [protected action] in tests/[area]/[name].test.ts
- [ ] T022 [P] [US2] Vitest business-rule test for [invariant] in tests/[area]/[name].test.ts

### Implementation for User Story 2

- [ ] T023 [P] [US2] Create or update Prisma model for [Entity] in prisma/schema.prisma
- [ ] T024 [US2] Implement domain logic in src/lib/[area]/[service].ts
- [ ] T025 [US2] Implement Server Action or justified API route in src/[location]/[file].ts
- [ ] T026 [US2] Add zod validation, server-side authorization, and invariant enforcement

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - [Title] (Priority: P3)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 3 (REQUIRED when authorization or business rules are touched)

- [ ] T027 [P] [US3] Vitest authorization test for [protected action] in tests/[area]/[name].test.ts
- [ ] T028 [P] [US3] Vitest business-rule test for [invariant] in tests/[area]/[name].test.ts

### Implementation for User Story 3

- [ ] T029 [P] [US3] Create or update Prisma model for [Entity] in prisma/schema.prisma
- [ ] T030 [US3] Implement domain logic in src/lib/[area]/[service].ts
- [ ] T031 [US3] Implement Server Action or justified API route in src/[location]/[file].ts
- [ ] T032 [US3] Add zod validation, server-side authorization, and invariant enforcement

**Checkpoint**: All user stories should now be independently functional

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] TXXX [P] Documentation updates in docs/
- [ ] TXXX Code cleanup and refactoring
- [ ] TXXX [P] Additional Vitest coverage for authorization and business rules
- [ ] TXXX Security hardening
- [ ] TXXX Run quickstart.md validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 -> P2 -> P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Required authorization and business-rule tests MUST be written and FAIL before implementation
- Prisma schema before domain services
- Domain services before Server Actions or API routes
- zod validation and server-side authorization before persistence
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models/components within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch required tests for User Story 1 together:
Task: "Vitest authorization test for [protected action] in tests/[area]/[name].test.ts"
Task: "Vitest business-rule test for [invariant] in tests/[area]/[name].test.ts"

# Launch independent implementation tasks:
Task: "Create or update Prisma model for [Entity1] in prisma/schema.prisma"
Task: "Create [component/page] in src/[location]/[file].tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational -> Foundation ready
2. Add User Story 1 -> Test independently -> Deploy/Demo (MVP)
3. Add User Story 2 -> Test independently -> Deploy/Demo
4. Add User Story 3 -> Test independently -> Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify required tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
