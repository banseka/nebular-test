# Tasks: Polish Pass

**Input**: Design documents from `/specs/008-polish-pass/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: Required for explicit business-rule and authorization coverage listed in User Story 4. UI polish is verified through component/page behavior and quickstart QA.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: Which user story this task belongs to
- Each task includes exact file paths

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm existing app structure and prepare shared polish surfaces.

- [X] T001 Review active feature artifacts in specs/008-polish-pass/spec.md, specs/008-polish-pass/plan.md, specs/008-polish-pass/contracts/ui-contract.md, and specs/008-polish-pass/quickstart.md
- [X] T002 Verify existing Next.js, Tailwind, Prisma, next-auth, and Vitest configuration in package.json, src/app/layout.tsx, prisma/schema.prisma, and tests/
- [X] T003 [P] Verify ignore/config hygiene for generated outputs in .gitignore and eslint.config.mjs

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared components/utilities needed before page-level polish.

**CRITICAL**: No user story work should be considered complete until these shared pieces exist.

- [X] T004 Create shared empty-state component matching ui-contract props in src/components/ui/EmptyState.tsx
- [X] T005 [P] Create shared loading skeleton component matching ui-contract variants in src/components/ui/LoadingSkeleton.tsx
- [X] T006 [P] Create shared inline error component in src/components/ui/InlineError.tsx
- [X] T007 Deduplicate formatEnum into shared utility in src/lib/utils.ts and update imports in src/app/programs/page.tsx, src/app/programs/[id]/page.tsx, src/app/my-programs/page.tsx, src/app/coach/programs/page.tsx, and src/app/coach/programs/[id]/page.tsx
- [X] T008 Replace direct Prisma coach listing access with a domain function in src/lib/domain/users.ts and src/app/admin/coaches/page.tsx

**Checkpoint**: Shared UI primitives and helpers are available for all user stories.

---

## Phase 3: User Story 1 - Consistent Loading, Empty, and Error States (Priority: P1) MVP

**Goal**: Data-fetching pages show purpose-built loading, empty, and error states rather than blank screens or ad-hoc paragraphs.

**Independent Test**: Navigate through list/detail pages and verify loading.tsx skeletons plus context-specific empty states for zero-item lists.

### Implementation for User Story 1

- [X] T009 [P] [US1] Add loading state for programs list in src/app/programs/loading.tsx
- [X] T010 [P] [US1] Add loading state for program detail in src/app/programs/[id]/loading.tsx
- [X] T011 [P] [US1] Add loading state for student enrollments in src/app/my-programs/loading.tsx
- [X] T012 [P] [US1] Add loading state for admin dashboard in src/app/admin/loading.tsx
- [X] T013 [P] [US1] Add loading state for admin coaches list in src/app/admin/coaches/loading.tsx
- [X] T014 [P] [US1] Add loading state for coach programs list in src/app/coach/programs/loading.tsx
- [X] T015 [P] [US1] Add loading state for coach explorations list in src/app/coach/explorations/loading.tsx
- [X] T016 [US1] Replace student empty enrollment copy with EmptyState and Browse programs CTA in src/app/my-programs/page.tsx
- [X] T017 [US1] Replace coach empty program copy with EmptyState and Create a program CTA in src/app/coach/programs/page.tsx
- [X] T018 [US1] Replace admin empty coach copy with EmptyState in src/app/admin/coaches/page.tsx
- [X] T019 [US1] Ensure server-action errors render through InlineError on enrollment/program/cohort/exploration forms in src/app/programs/[id]/actions.ts, src/app/coach/programs/new/page.tsx, src/app/coach/programs/[id]/CreateCohortForm.tsx, and src/app/coach/explorations/actions.ts

**Checkpoint**: User Story 1 is independently testable across the listed pages.

---

## Phase 4: User Story 2 - Styled Authentication Pages (Priority: P1)

**Goal**: Auth pages use centered, styled Tailwind card layouts with readable inline errors.

**Independent Test**: Visit /auth/signin and /auth/signup, submit invalid credentials/duplicate email, and verify styled inline feedback.

### Implementation for User Story 2

- [X] T020 [US2] Restyle sign-in form with centered card layout and InlineError in src/app/auth/signin/page.tsx
- [X] T021 [US2] Restyle sign-up form with centered card layout and InlineError in src/app/auth/signup/page.tsx

**Checkpoint**: Auth pages are visually consistent and functional.

---

## Phase 5: User Story 3 - Role-Based Top-Level Navigation (Priority: P1)

**Goal**: Authenticated users see role-appropriate top-level navigation and a working sign-out action.

**Independent Test**: Log in as STUDENT, COACH, and ADMIN; verify links and sign-out redirect.

### Implementation for User Story 3

- [X] T022 [US3] Implement role-based NavBar client component and sign-out action in src/components/nav/NavBar.tsx
- [X] T023 [US3] Render NavBar for authenticated sessions from root layout in src/app/layout.tsx

**Checkpoint**: Navigation appears consistently on authenticated pages.

---

## Phase 6: User Story 4 - Automated Business Rule Test Coverage (Priority: P2)

**Goal**: Every business rule from Milestones 1-7 has direct, named automated coverage.

**Independent Test**: Run Vitest coverage and verify named tests exist for each listed rule.

### Tests for User Story 4

- [X] T024 [P] [US4] Add explicit signup role-forgery and protected-route role guard tests in tests/authorization.test.ts
- [X] T025 [P] [US4] Add explicit cross-coach ownership tests for programs, cohorts, sessions, and explorations in tests/authorization.test.ts and tests/explorations.test.ts
- [X] T026 [P] [US4] Add explicit cohort capacity, full-cohort, duplicate enrollment, and concurrent enrollment tests in tests/business-rules.test.ts and tests/enrollment-domain.test.ts
- [X] T027 [P] [US4] Add explicit session count/date/order and post-creation edit invariant tests in tests/business-rules.test.ts
- [X] T028 [P] [US4] Add explicit exploration enrollment-gating and submission validation tests in tests/explorations.test.ts
- [X] T029 [US4] Run and review Vitest coverage for business-rule gaps using npm.cmd exec vitest run -- --coverage

**Checkpoint**: Business-rule coverage is explicit and reviewable.

---

## Phase 7: User Story 5 - Form Validation Error UX (Priority: P2)

**Goal**: Every mutation shows visible success/error feedback, with field-level validation near failing fields where applicable.

**Independent Test**: Trigger validation/server errors and successful submissions for program, cohort, session, enrollment, exploration, submission, and feedback flows.

### Implementation for User Story 5

- [X] T030 [US5] Ensure create program validation errors render near fields in src/app/coach/programs/new/page.tsx and src/app/coach/programs/new/actions.ts
- [X] T031 [US5] Ensure create cohort validation errors render near fields in src/app/coach/programs/[id]/CreateCohortForm.tsx and src/app/coach/programs/[id]/cohorts/actions.ts
- [X] T032 [US5] Ensure edit session validation errors render near fields in src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx and src/app/coach/cohorts/[id]/edit/actions.ts
- [X] T033 [US5] Ensure enrollment failures render inline in src/app/programs/[id]/page.tsx and src/app/programs/[id]/actions.ts
- [X] T034 [US5] Ensure exploration create/submit/feedback validation errors render inline in src/app/coach/explorations/actions.ts and student-facing exploration files under src/app/

**Checkpoint**: Mutations do not fail silently.

---

## Phase 8: User Story 6 - Error Boundaries and 404 Page (Priority: P2)

**Goal**: Unexpected errors and unknown routes render clean branded pages.

**Independent Test**: Visit a non-existent URL and trigger an unexpected page error; verify friendly recovery UI.

### Implementation for User Story 6

- [X] T035 [US6] Implement root error boundary with recovery actions in src/app/error.tsx
- [X] T036 [US6] Implement custom 404 page with home link in src/app/not-found.tsx

**Checkpoint**: Raw stack traces and default 404 pages are not exposed.

---

## Phase 9: Polish & Cross-Cutting Validation

**Purpose**: Validate the full polish pass against quickstart and project quality gates.

- [X] T037 Run Prisma validation with npm.cmd exec prisma validate
- [X] T038 Run unit/business tests with npm.cmd test
- [X] T039 Run lint with npm.cmd run lint
- [X] T040 Run production build with npm.cmd run build
- [X] T041 Update specs/008-polish-pass/quickstart.md with any validation notes discovered during implementation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup; blocks all user-story completion
- **User Stories 1-3 (P1)**: Depend on Foundational; can be worked independently by file area
- **User Stories 4-6 (P2)**: Depend on Foundational and may integrate with P1 shared components
- **Polish (Phase 9)**: Depends on all selected stories

### User Story Dependencies

- **US1**: Requires shared EmptyState, LoadingSkeleton, InlineError
- **US2**: Requires InlineError
- **US3**: Requires existing next-auth session data
- **US4**: Requires existing domain functions from Milestones 1-7
- **US5**: Requires InlineError and existing structured server-action results
- **US6**: Independent after setup

### Parallel Opportunities

- T003 can run while docs are reviewed.
- T005 and T006 can run in parallel after T004.
- T009-T015 can run in parallel because they create separate loading files.
- T024-T028 can run in parallel by test file ownership.
- T035 and T036 can run in parallel.

---

## Parallel Example: User Story 1

```bash
# Loading states can be implemented together because they touch distinct files:
Task: "Add loading state for programs list in src/app/programs/loading.tsx"
Task: "Add loading state for my programs in src/app/my-programs/loading.tsx"
Task: "Add loading state for admin dashboard in src/app/admin/loading.tsx"
Task: "Add loading state for coach explorations list in src/app/coach/explorations/loading.tsx"
```

---

## Implementation Strategy

### MVP First (P1 Stories)

1. Complete Phase 1 and Phase 2 shared UI primitives.
2. Complete US1 loading/empty/error states.
3. Complete US2 auth page styling.
4. Complete US3 navigation.
5. Validate the P1 quickstart scenarios.

### Incremental Delivery

1. Ship P1 usability fixes first.
2. Add US4 direct test coverage and coverage report review.
3. Add US5 mutation feedback polish.
4. Add US6 error/404 pages.
5. Run full validation gates.

### Notes

- No schema changes are expected for this feature.
- No new business rules should be introduced.
- Authorization and business-rule tests must remain server/domain focused.
