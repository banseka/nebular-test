# Tasks: Project Data Model

**Input**: Design documents from `/specs/001-project-data-model/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Vitest tests are required for authorization rules, business-rule logic, and seed integrity touched by this milestone.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested independently after the shared foundation is complete.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other marked tasks because it touches different files and has no dependency on incomplete work
- **[Story]**: User story label for story phases only
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the single Next.js App Router TypeScript app and shared tooling.

- [X] T001 Scaffold Next.js App Router TypeScript project structure in package.json, src/app/layout.tsx, and src/app/page.tsx
- [X] T002 Configure Tailwind CSS entrypoints in tailwind.config.ts, postcss.config.mjs, and src/app/globals.css
- [X] T003 [P] Configure TypeScript strictness and path aliases in tsconfig.json
- [X] T004 [P] Configure lint script and baseline Next.js lint settings in package.json and .eslintrc.json
- [X] T005 [P] Configure Vitest test environment and npm test script in vitest.config.ts and package.json
- [X] T006 [P] Add environment variable template for PostgreSQL in .env.example
- [X] T007 Install and declare runtime/dev dependencies for Next.js, Prisma, PostgreSQL, zod, bcrypt-compatible hashing, and Vitest in package.json

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create shared database, auth, validation, and domain foundations required before user-story implementation.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T008 Initialize Prisma configuration in prisma/schema.prisma
- [X] T009 [P] Implement reusable Prisma client singleton in src/lib/db/prisma.ts
- [X] T010 [P] Implement role constants and authorization helpers for STUDENT, COACH, and ADMIN in src/lib/auth/roles.ts
- [X] T011 [P] Implement shared password hashing helpers for development credentials in src/lib/auth/passwords.ts
- [X] T012 [P] Create shared validation primitives for positive integers, date ranges, and ids in src/lib/validation/common.ts
- [X] T013 Create shared domain error types for validation, authorization, and invariant failures in src/lib/domain/errors.ts

**Checkpoint**: Foundation ready; user story phases can begin.

---

## Phase 3: User Story 1 - Initialize Development Foundation (Priority: P1) MVP

**Goal**: Provide the complete domain schema and invariant checks needed for future Job Immersion Program features.

**Independent Test**: From an empty database, schema validation and domain tests prove required entities, relationships, uniqueness rules, enum values, capacity limits, session counts, and date rules exist.

### Tests for User Story 1

- [X] T014 [P] [US1] Write authorization tests for public student signup and admin-only privileged account creation in tests/authorization.test.ts
- [X] T015 [P] [US1] Write program and cohort capacity/session-count tests in tests/business-rules.test.ts
- [X] T016 [P] [US1] Write session date-range and session-order tests in tests/business-rules.test.ts
- [X] T017 [P] [US1] Write Prisma schema expectation tests for required enums and unique constraints in tests/schema.test.ts

### Implementation for User Story 1

- [X] T018 [US1] Define Role, Difficulty, ProgramStatus, and CohortStatus enums in prisma/schema.prisma
- [X] T019 [US1] Define User model with unique email, passwordHash, role, and createdAt fields in prisma/schema.prisma
- [X] T020 [US1] Define Program model with coach relation, sessionsCount, cohort-size fields, learningOutcomes, and status in prisma/schema.prisma
- [X] T021 [US1] Define Cohort and Session models with relations, defaults, and cohort/order uniqueness in prisma/schema.prisma
- [X] T022 [US1] Define Enrollment, Exploration, and ExplorationSubmission models with relations and unique enrollment pair in prisma/schema.prisma
- [X] T023 [US1] Implement user validation schemas for signup and privileged account creation in src/lib/validation/users.ts
- [X] T024 [US1] Implement program validation schemas for difficulty, status, sessionsCount, and cohort sizes in src/lib/validation/programs.ts
- [X] T025 [US1] Implement cohort validation schemas for date ranges and participant limits in src/lib/validation/cohorts.ts
- [X] T026 [US1] Implement session validation schemas for dateTime, durationMinutes, and order in src/lib/validation/sessions.ts
- [X] T027 [US1] Implement enrollment validation schemas in src/lib/validation/enrollments.ts
- [X] T028 [US1] Implement exploration validation schemas in src/lib/validation/explorations.ts
- [X] T029 [US1] Implement account role creation rules in src/lib/domain/users.ts
- [X] T030 [US1] Implement program invariant helpers in src/lib/domain/programs.ts
- [X] T031 [US1] Implement cohort and session invariant helpers in src/lib/domain/cohorts.ts and src/lib/domain/sessions.ts
- [X] T032 [US1] Add initial Prisma migration for the full schema in prisma/migrations/
- [X] T033 [US1] Run schema validation and update generated Prisma client configuration through package.json scripts

**Checkpoint**: User Story 1 is complete when schema and domain-rule tests pass independently.

---

## Phase 4: User Story 2 - Populate Useful Demo Data (Priority: P2)

**Goal**: Provide deterministic development seed data for admin, coach, student, program, cohort, session, exploration, and enrollment inspection.

**Independent Test**: Reset a local development database, run the seed process once, and verify the expected accounts, programs, cohorts, sessions, explorations, and relationships exist.

### Tests for User Story 2

- [X] T034 [P] [US2] Write seed user count and role distribution tests in tests/seed-data.test.ts
- [X] T035 [P] [US2] Write seed program distribution and status tests in tests/seed-data.test.ts
- [X] T036 [P] [US2] Write seed cohort/session validity tests in tests/seed-data.test.ts

### Implementation for User Story 2

- [X] T037 [US2] Configure Prisma seed command in package.json
- [X] T038 [US2] Implement deterministic seeded users with one ADMIN, two COACH, and three STUDENT records in prisma/seed.ts
- [X] T039 [US2] Implement shared known development password hashing for seeded users in prisma/seed.ts
- [X] T040 [US2] Implement seeded programs across both coaches with DRAFT and PUBLISHED statuses in prisma/seed.ts
- [X] T041 [US2] Implement seeded cohorts with valid participant limits and date ranges in prisma/seed.ts
- [X] T042 [US2] Implement seeded sessions matching each program sessionsCount within cohort date ranges in prisma/seed.ts
- [X] T043 [US2] Implement seeded explorations linked to programs or sessions in prisma/seed.ts
- [X] T044 [US2] Make prisma/seed.ts idempotent by upserting stable development records

**Checkpoint**: User Story 2 is complete when seed tests pass and quickstart seed expectations are satisfied.

---

## Phase 5: User Story 3 - Verify Enrollment Baseline (Priority: P3)

**Goal**: Provide sample enrollments that respect student roles, uniqueness, open cohort status, and capacity limits.

**Independent Test**: Inspect seeded enrollments and run business-rule tests that reject duplicate and over-capacity enrollment attempts.

### Tests for User Story 3

- [X] T045 [P] [US3] Write enrollment duplicate and student-role rejection tests in tests/business-rules.test.ts
- [X] T046 [P] [US3] Write full-cohort and closed-cohort enrollment rejection tests in tests/business-rules.test.ts
- [X] T047 [P] [US3] Write seeded enrollment count and no-over-capacity tests in tests/seed-data.test.ts

### Implementation for User Story 3

- [X] T048 [US3] Implement enrollment invariant helpers for duplicate, role, status, and capacity checks in src/lib/domain/enrollments.ts
- [X] T049 [US3] Implement cohort status transition helper for OPEN to FULL in src/lib/domain/cohorts.ts
- [X] T050 [US3] Add two to three valid seeded enrollments with no duplicate student/cohort pair in prisma/seed.ts
- [X] T051 [US3] Ensure seeded enrollment counts never exceed cohort maxParticipants in prisma/seed.ts

**Checkpoint**: User Story 3 is complete when enrollment tests pass and seeded enrollment data is valid independently.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validate the milestone end-to-end and tighten documentation before implementation is considered complete.

- [X] T052 [P] Add concise project setup instructions referencing specs/001-project-data-model/quickstart.md in README.md
- [X] T053 [P] Add a development database reset note and DATABASE_URL guidance in README.md
- [X] T054 Run npm test and record any required script fixes in package.json
- [X] T055 Run npx prisma validate and fix schema issues in prisma/schema.prisma
- [X] T056 Run npx prisma migrate dev and confirm migration succeeds against PostgreSQL
- [X] T057 Run npx prisma db seed and confirm seeded data satisfies specs/001-project-data-model/contracts/seed-data.md
- [X] T058 Verify quickstart commands and expected outcomes in specs/001-project-data-model/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational completion; establishes MVP schema and core invariants.
- **User Story 2 (Phase 4)**: Depends on User Story 1 schema and validation helpers.
- **User Story 3 (Phase 5)**: Depends on User Story 1 schema and User Story 2 seed baseline.
- **Polish (Phase 6)**: Depends on desired user stories being complete.

### User Story Dependencies

- **US1 Initialize Development Foundation**: Required first; no other story can run without the schema and core domain helpers.
- **US2 Populate Useful Demo Data**: Requires US1; can be tested independently once schema exists.
- **US3 Verify Enrollment Baseline**: Requires US1 and the seed users/cohorts from US2.

### Within Each User Story

- Write required Vitest tests before implementation and verify they fail.
- Prisma schema comes before migration and seed data.
- zod validation comes before domain persistence helpers.
- Domain helpers come before seed logic that depends on those invariants.
- Seed data comes before final quickstart validation.

## Parallel Opportunities

- Setup tasks T003-T006 can run in parallel after T001.
- Foundational tasks T009-T012 can run in parallel after T008.
- US1 tests T014-T017 can run in parallel before US1 implementation.
- US1 validation files T023-T028 can run in parallel after schema model work is drafted.
- US2 tests T034-T036 can run in parallel before seed implementation.
- US3 tests T045-T047 can run in parallel before enrollment implementation.
- Polish documentation tasks T052-T053 can run in parallel with final validation tasks after implementation.

## Parallel Example: User Story 1

```bash
Task: "T014 [P] [US1] Write authorization tests for public student signup and admin-only privileged account creation in tests/authorization.test.ts"
Task: "T015 [P] [US1] Write program and cohort capacity/session-count tests in tests/business-rules.test.ts"
Task: "T016 [P] [US1] Write session date-range and session-order tests in tests/business-rules.test.ts"
Task: "T017 [P] [US1] Write Prisma schema expectation tests for required enums and unique constraints in tests/schema.test.ts"
```

## Parallel Example: User Story 2

```bash
Task: "T034 [P] [US2] Write seed user count and role distribution tests in tests/seed-data.test.ts"
Task: "T035 [P] [US2] Write seed program distribution and status tests in tests/seed-data.test.ts"
Task: "T036 [P] [US2] Write seed cohort/session validity tests in tests/seed-data.test.ts"
```

## Parallel Example: User Story 3

```bash
Task: "T045 [P] [US3] Write enrollment duplicate and student-role rejection tests in tests/business-rules.test.ts"
Task: "T046 [P] [US3] Write full-cohort and closed-cohort enrollment rejection tests in tests/business-rules.test.ts"
Task: "T047 [P] [US3] Write seeded enrollment count and no-over-capacity tests in tests/seed-data.test.ts"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 setup.
2. Complete Phase 2 foundational helpers.
3. Complete Phase 3 User Story 1.
4. Stop and validate schema plus core authorization/business-rule tests.

### Incremental Delivery

1. US1 delivers the full schema and invariant foundation.
2. US2 adds deterministic demo data for role and program inspection.
3. US3 adds enrollment baseline data and enrollment rule verification.
4. Polish validates migration, seed, tests, and quickstart end-to-end.

## Notes

- [P] tasks touch different files or independent test sections and can be worked in parallel.
- All story tasks include [US1], [US2], or [US3] traceability.
- ExplorationSubmission schema is included in US1, but seeded submission records are not required.
- No user-facing Server Actions or API routes are required for Milestone 0; domain helpers are prepared for future mutation surfaces.
