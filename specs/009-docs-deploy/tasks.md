# Tasks: Docs & Deploy

**Input**: Design documents from `/specs/009-docs-deploy/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/documentation-contract.md, quickstart.md

**Tests**: No new authorization or business-rule code is introduced. Validation tasks run the existing test/build/coverage commands and verify the seed script/documentation contract.

**Organization**: Tasks are grouped by user story to enable independent implementation and validation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: Which user story this task belongs to
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Documentation Inventory)

**Purpose**: Gather factual source-of-truth context before writing handoff docs.

- [X] T001 Review Milestone 9 requirements in specs/009-docs-deploy/spec.md, specs/009-docs-deploy/plan.md, specs/009-docs-deploy/contracts/documentation-contract.md, and specs/009-docs-deploy/quickstart.md
- [X] T002 [P] Inventory actual package scripts and required environment variables in package.json and .env.example
- [X] T003 [P] Inventory actual implemented routes from src/app and record visitor, student, coach, admin, and shared authenticated route groups for README.md
- [X] T004 [P] Inventory current seed dataset and idempotency behavior from prisma/seed.ts and tests/seed-data.test.ts
- [X] T005 [P] Inventory QA evidence relevant to AI_USAGE.md and PRODUCT_NOTES.md from .gstack/qa-reports/qa-report-localhost-2026-06-28.md and focused Milestone 3/4 QA report scripts under .gstack/qa-reports/

---

## Phase 2: Foundational (Shared Documentation Facts)

**Purpose**: Establish shared facts used by all documentation artifacts.

**CRITICAL**: Complete before writing final docs so README.md, AI_USAGE.md, and PRODUCT_NOTES.md do not contradict each other.

- [X] T006 Create a concise source-of-truth route matrix draft for README.md from src/app route inventory
- [X] T007 Create a concise seed dataset summary for README.md and PRODUCT_NOTES.md from prisma/seed.ts
- [X] T008 Confirm the documented seed command should remain npm run prisma:seed by checking package.json and Prisma seed configuration
- [X] T009 Confirm deployment status for README.md and PRODUCT_NOTES.md, marking production deployment as not verified unless a real deployed URL and production checks are available

**Checkpoint**: Shared factual inventory is ready for documentation writing.

---

## Phase 3: User Story 1 - New Developer Can Run Locally (Priority: P1) MVP

**Goal**: A new developer can follow README.md exactly and run a seeded local instance.

**Independent Test**: Follow README.md setup instructions from dependency install through dev server startup and seeded sign-in.

### Implementation for User Story 1

- [X] T010 [US1] Rewrite README.md project overview and tech stack sections using actual project details from specs/009-docs-deploy/plan.md and package.json
- [X] T011 [US1] Add README.md prerequisites covering Node.js 20.x recommendation and PostgreSQL/Docker setup expectations
- [X] T012 [US1] Add README.md local setup steps covering clone, npm install, .env creation, npm run prisma:migrate, npm run prisma:seed, and npm run dev
- [X] T013 [US1] Add README.md required environment variable table for DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, and DEV_SEED_PASSWORD using .env.example
- [X] T014 [US1] Add README.md command reference for npm test, npm run lint, npm run build, npm run prisma:validate, npm exec vitest run -- --coverage, and npm run prisma:seed
- [X] T015 [US1] Add README.md seeded accounts and dataset section matching prisma/seed.ts and tests/seed-data.test.ts
- [X] T016 [US1] Add README.md implemented route summary by visitor/auth, student, coach, admin, and shared authenticated role groups based on src/app
- [X] T017 [US1] Add README.md deployment status section that states production deployment is not verified unless real deployment evidence is available

**Checkpoint**: README.md independently satisfies local setup and route handoff requirements.

---

## Phase 4: User Story 2 - AI Build History Is Transparent (Priority: P1)

**Goal**: AI_USAGE.md honestly explains AI tool use, acceleration, risks, and validation.

**Independent Test**: Read AI_USAGE.md and verify it names the required tools and concrete project-specific examples.

### Implementation for User Story 2

- [X] T018 [US2] Create AI_USAGE.md with a tool-use section naming Claude, speckit, and gstack QA and what each was used for
- [X] T019 [US2] Add AI_USAGE.md concrete acceleration example covering speckit-driven milestone scaffolding or auto-schedule logic
- [X] T020 [US2] Add AI_USAGE.md concrete caught-risk example documenting the Milestone 3 session-validation ambiguity and targeted follow-up QA resolution
- [X] T021 [US2] Add AI_USAGE.md validation section describing milestone-by-milestone QA, automated tests, lint, build, Prisma validation, and coverage
- [X] T022 [US2] Add AI_USAGE.md careful-review section emphasizing ownership/authorization boundaries and concurrent enrollment race behavior

**Checkpoint**: AI_USAGE.md independently satisfies the AI provenance contract.

---

## Phase 5: User Story 3 - Product Decisions Are Explicit (Priority: P1)

**Goal**: PRODUCT_NOTES.md captures product priorities, omissions, next steps, metrics, Nebula value, and architecture decisions.

**Independent Test**: Read PRODUCT_NOTES.md and verify every requested product question is answered with project-specific details.

### Implementation for User Story 3

- [X] T023 [US3] Create PRODUCT_NOTES.md priority section explaining auth, ownership, and data integrity before higher-level features
- [X] T024 [US3] Add PRODUCT_NOTES.md intentionally-not-built section covering real-time notifications, payment/billing, and scope beyond explicit milestones
- [X] T025 [US3] Add PRODUCT_NOTES.md one-more-week section with realistic improvements for polish, QA, deployment hardening, and student/coach workflows
- [X] T026 [US3] Add PRODUCT_NOTES.md launch metrics section including program-view-to-enrollment conversion, cohort fill rate, and coach time-to-first-published-program
- [X] T027 [US3] Add PRODUCT_NOTES.md Nebula value section for students and coaches
- [X] T028 [US3] Add PRODUCT_NOTES.md architecture decisions for server-generated sessions with update-time invariants and multiple same-program cohort enrollments

**Checkpoint**: PRODUCT_NOTES.md independently satisfies the product notes contract.

---

## Phase 6: User Story 4 - Seed Command Matches Documentation (Priority: P1)

**Goal**: The documented seed command remains a single command and produces the representative dataset README.md claims.

**Independent Test**: Run the documented seed command after migration and verify seeded data counts and idempotency.

### Validation for User Story 4

- [X] T029 [US4] Run npm run prisma:seed and confirm it succeeds with the configured DATABASE_URL
- [X] T030 [US4] Run npm test -- tests/seed-data.test.ts or equivalent focused seed test and confirm seed dataset expectations still pass
- [X] T031 [US4] Compare README.md seed dataset section against prisma/seed.ts and tests/seed-data.test.ts for exact role/program/cohort/session/exploration/enrollment claims
- [X] T032 [US4] Re-run npm run prisma:seed or inspect upsert behavior in prisma/seed.ts to confirm repeated seed runs remain idempotent

**Checkpoint**: Seed command and documentation agree.

---

## Phase 7: User Story 5 - Optional Production Deployment Is Verified (Priority: P2)

**Goal**: If Vercel deployment is performed, production env vars/database/auth/enrollment are verified; otherwise docs clearly say production was not verified.

**Independent Test**: Verify deployed URL auth and enrollment flow against production, or confirm docs explicitly mark deployment as not verified.

### Validation for User Story 5

- [X] T033 [US5] If a Vercel URL is available, record it in README.md and deployment notes; otherwise confirm README.md says production deployment was not verified
- [X] T034 [US5] If deploying, verify production DATABASE_URL, NEXTAUTH_SECRET, and NEXTAUTH_URL are set; otherwise leave deployment verification marked not verified in README.md
- [X] T035 [US5] If deploying, verify production database migrations and seed/test account status; otherwise leave production database verification marked not verified in README.md
- [X] T036 [US5] If deploying, verify deployed sign-in and enrollment flow end-to-end; otherwise leave deployed flow verification marked not verified in README.md

**Checkpoint**: Deployment status is explicit and not assumed.

---

## Phase 8: Polish & Cross-Cutting Validation

**Purpose**: Validate docs, commands, and Spec Kit artifacts.

- [X] T037 Validate README.md, AI_USAGE.md, and PRODUCT_NOTES.md against specs/009-docs-deploy/contracts/documentation-contract.md
- [X] T038 Run npm test and confirm the existing Vitest suite passes
- [X] T039 Run npm run lint and confirm no warnings or errors
- [X] T040 Run npm run build and confirm production build succeeds
- [X] T041 Run npm run prisma:validate and confirm Prisma schema is valid
- [X] T042 Run npm exec vitest run -- --coverage and confirm coverage command works or README.md documents any prerequisite
- [X] T043 Update specs/009-docs-deploy/quickstart.md with implementation validation notes and any deployment verification result

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup; blocks final documentation writing
- **US1 README (Phase 3)**: Depends on Foundational
- **US2 AI_USAGE (Phase 4)**: Depends on Foundational QA inventory
- **US3 PRODUCT_NOTES (Phase 5)**: Depends on Foundational seed/QA/product inventory
- **US4 Seed Validation (Phase 6)**: Depends on README seed documentation
- **US5 Deployment Verification (Phase 7)**: Can run after README deployment section exists; optional verification path
- **Polish (Phase 8)**: Depends on all selected user stories

### User Story Dependencies

- **US1**: MVP; can be delivered after shared inventory.
- **US2**: Independent after QA/source inventory.
- **US3**: Independent after QA/source inventory.
- **US4**: Depends on US1 seed documentation and existing seed script.
- **US5**: Optional; depends on whether real deployment information exists.

### Parallel Opportunities

- T002-T005 can run in parallel because they inspect different source areas.
- T018-T022 can run in parallel with T023-T028 after the shared inventory is complete because they write different files.
- T033-T036 can be checked in parallel if deployment credentials/URL are available.
- T038-T042 can run independently after docs are written.

---

## Parallel Example: User Stories 2 and 3

```bash
# These documentation files are independent once shared facts are gathered:
Task: "Create AI_USAGE.md with tool-use, acceleration, risk, and validation sections"
Task: "Create PRODUCT_NOTES.md with priorities, omissions, metrics, and architecture decisions"
```

---

## Implementation Strategy

### MVP First (README + Seed Truth)

1. Complete Phase 1 and Phase 2 inventories.
2. Complete US1 README.md.
3. Complete US4 seed validation.
4. Validate that a new developer can follow setup instructions.

### Incremental Delivery

1. Add README.md and seed verification.
2. Add AI_USAGE.md provenance.
3. Add PRODUCT_NOTES.md product reasoning.
4. Record deployment as verified only if real production checks are performed.
5. Run full validation commands and quickstart checks.

### Notes

- This milestone should not introduce schema or product behavior changes.
- Documentation must prefer current source files over older specs when there is a conflict.
- Production deployment must not be implied if no deployed URL was actually tested.
