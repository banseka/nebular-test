# Tasks: Visual Design System Implementation

**Input**: Design documents from `/specs/010-visual-design-system/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: No new authorization or business-rule code is introduced. Validation tasks focus on styling pipeline proof, rendered visual QA, SessionRail import reuse, lint, build, Prisma validation, and existing Vitest regression coverage.

**Organization**: Tasks are grouped by user story so each slice can be implemented and verified independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel after blocking prerequisites because it touches different files or is an independent verification task
- **[Story]**: Which user story this task belongs to
- Include exact file paths in descriptions

---

## Phase 1: Setup (Design-System Inventory)

**Purpose**: Gather current styling, route, component, and visual-system facts before implementation.

- [X] T001 Review Milestone 10 requirements in specs/010-visual-design-system/spec.md, specs/010-visual-design-system/plan.md, specs/010-visual-design-system/contracts/ui-contract.md, and DESIGN_SYSTEM.md
- [X] T002 [P] Inventory Tailwind and PostCSS setup in tailwind.config.ts, postcss.config.mjs, src/app/globals.css, and src/app/layout.tsx
- [X] T003 [P] Inventory authenticated shell and navigation behavior in src/app/layout.tsx and src/components/nav/NavBar.tsx
- [X] T004 [P] Inventory existing route surfaces under src/app/auth, src/app/programs, src/app/my-programs, src/app/coach, and src/app/admin
- [X] T005 [P] Inventory current schedule/session data usage in src/app/programs/[id]/page.tsx, src/app/my-programs/page.tsx, src/app/coach/cohorts/[id]/edit/page.tsx, src/lib/domain/programs.ts, and src/lib/domain/cohorts.ts
- [X] T006 [P] Inventory reusable UI components in src/components/ui and src/components/admin for token, focus, loading, empty, table, and dashboard styling reuse

---

## Phase 2: Foundational (Blocking Design Infrastructure)

**Purpose**: Establish shared styling primitives that all visual user stories depend on.

**CRITICAL**: Complete this phase before page-specific styling work begins.

- [X] T007 Define Nebula color tokens and font families in tailwind.config.ts using only ink, paper, signal, slate, moss, and rust from DESIGN_SYSTEM.md
- [X] T008 Update src/app/globals.css with paper page background, body font defaults, focus-visible treatment, restrained type helpers, and removal of incompatible global dark color-scheme behavior
- [X] T009 Update src/app/layout.tsx to load the selected display, body, and mono font variables and keep src/app/globals.css imported at the root
- [X] T010 [P] Create shared visual primitives for buttons, inputs, labels, panels, badges, tables, and metadata in src/components/ui/design-system.tsx
- [X] T011 [P] Update src/components/ui/EmptyState.tsx, src/components/ui/InlineError.tsx, and src/components/ui/LoadingSkeleton.tsx to use Nebula tokens and visible focus/error styling
- [X] T012 Create or update a route-mismatch note location in specs/010-visual-design-system/quickstart.md for absent requested paths such as coach cohort or exploration surfaces
- [X] T013 Run npm run build and record the initial Tailwind/PostCSS diagnostic result in specs/010-visual-design-system/quickstart.md

**Checkpoint**: Shared token, font, focus, and primitive styling infrastructure is ready.

---

## Phase 3: User Story 1 - Styling Pipeline Is Proven Before Redesign (Priority: P1) MVP

**Goal**: Confirm whether the root cause is styling pipeline/configuration or unstyled markup before broad page redesign.

**Independent Test**: Verify Tailwind content paths, globals directives, root import, production build output, and one rendered styled surface.

### Implementation for User Story 1

- [X] T014 [US1] Confirm tailwind.config.ts content paths cover real src/**/*.ts and src/**/*.tsx files and update the path list if rendered utility classes are missing
- [X] T015 [US1] Confirm src/app/globals.css contains @tailwind base, @tailwind components, and @tailwind utilities directives and repair them if missing
- [X] T016 [US1] Confirm src/app/layout.tsx imports src/app/globals.css and repair the import if missing
- [X] T017 [US1] Create a temporary or existing simple rendered proof surface using token-backed utility classes in src/app/page.tsx without introducing a new route
- [X] T018 [US1] Run npm run build and document any Tailwind/PostCSS warnings or absence of warnings in specs/010-visual-design-system/quickstart.md
- [X] T019 [US1] Render the proof surface locally and document whether utility styles visibly apply in specs/010-visual-design-system/quickstart.md
- [X] T020 [US1] If utility classes are present but visually ineffective, fix the pipeline in tailwind.config.ts, postcss.config.mjs, src/app/globals.css, or src/app/layout.tsx before continuing
- [X] T021 [US1] Remove any temporary proof-only markup from src/app/page.tsx after the pipeline result is recorded

**Checkpoint**: Styling root cause is known and recorded before page redesign.

---

## Phase 4: User Story 2 - Auth Pages Feel Designed (Priority: P1)

**Goal**: Make `/auth/signin` and `/auth/signup` visibly match the Nebula design system.

**Independent Test**: Visit both auth pages on desktop/mobile and tab through every input, link, and button.

### Implementation for User Story 2

- [X] T022 [P] [US2] Restyle src/app/auth/signin/page.tsx with paper background, Fraunces heading, tokenized form controls, tokenized primary action, inline errors, and visible focus states
- [X] T023 [P] [US2] Restyle src/app/auth/signup/page.tsx with paper background, Fraunces heading, tokenized form controls, tokenized primary action, inline errors, and visible focus states
- [X] T024 [US2] Replace any undefined or ad-hoc utility classes in src/app/auth/signin/page.tsx and src/app/auth/signup/page.tsx with token-backed utilities or shared primitives from src/components/ui/design-system.tsx
- [X] T025 [US2] Verify `/auth/signin` and `/auth/signup` render as intentionally styled pages on desktop and mobile and record the result in specs/010-visual-design-system/quickstart.md
- [X] T026 [US2] Verify keyboard focus visibility for all interactive auth controls and record the result in specs/010-visual-design-system/quickstart.md

**Checkpoint**: Auth pages are no longer bare or compressed.

---

## Phase 5: User Story 3 - Authenticated Pages Share a Role-Aware Shell (Priority: P1)

**Goal**: Provide a consistent left-navigation shell for student, coach, and admin authenticated pages.

**Independent Test**: Sign in as each seeded role and verify role-aware links, active state, focus state, and mobile collapse behavior.

### Implementation for User Story 3

- [X] T027 [US3] Refactor src/components/nav/NavBar.tsx into an ink left navigation shell with role-aware links, active states, sign-out action, visible focus states, and mobile collapse behavior
- [X] T028 [US3] Update src/app/layout.tsx so authenticated pages are wrapped with the role-aware shell and unauthenticated pages remain outside the shell
- [X] T029 [P] [US3] Style student shared pages in src/app/programs/page.tsx and src/app/programs/[id]/page.tsx to sit correctly inside the authenticated shell
- [X] T030 [P] [US3] Style the student enrollment page in src/app/my-programs/page.tsx to sit correctly inside the authenticated shell
- [X] T031 [P] [US3] Style coach program pages in src/app/coach/programs/page.tsx, src/app/coach/programs/new/page.tsx, and src/app/coach/programs/[id]/page.tsx to sit correctly inside the authenticated shell
- [X] T032 [P] [US3] Style the existing coach cohort surface in src/app/coach/cohorts/[id]/edit/page.tsx and src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx to sit correctly inside the authenticated shell
- [X] T033 [P] [US3] Style admin pages in src/app/admin/page.tsx, src/app/admin/coaches/page.tsx, and src/app/admin/coaches/new/page.tsx to sit correctly inside the authenticated shell
- [X] T034 [P] [US3] Style loading states in src/app/programs/loading.tsx, src/app/programs/[id]/loading.tsx, src/app/my-programs/loading.tsx, src/app/coach/programs/loading.tsx, src/app/admin/loading.tsx, and src/app/admin/coaches/loading.tsx
- [X] T035 [US3] Verify role-aware navigation for seeded STUDENT, COACH, and ADMIN accounts and record the desktop/mobile results in specs/010-visual-design-system/quickstart.md

**Checkpoint**: Authenticated pages share one coherent role-aware shell.

---

## Phase 6: User Story 4 - Session Schedules Use One Signature Rail (Priority: P1)

**Goal**: Use one shared SessionRail component and one shared normalized schedule shape wherever cohort schedules appear.

**Independent Test**: Confirm `/programs/[id]`, `/my-programs`, and the existing coach cohort surface import the same component and render the same schedule model.

### Implementation for User Story 4

- [X] T036 [US4] Create shared schedule normalization helpers in src/lib/domain/schedule-rail.ts for cohort date range, session ordering, proportional position, and past/current/future state
- [X] T037 [US4] Create shared SessionRail component in src/components/schedule/SessionRail.tsx with desktop proportional horizontal layout and mobile vertical stacked layout
- [X] T038 [US4] Update src/lib/domain/programs.ts or a shared domain helper so published program detail includes sessions needed by SessionRail without duplicating route-level schedule logic
- [X] T039 [US4] Update src/app/programs/[id]/page.tsx to import and render src/components/schedule/SessionRail.tsx using the shared schedule shape
- [X] T040 [US4] Update src/app/my-programs/page.tsx to import and render src/components/schedule/SessionRail.tsx using the shared schedule shape
- [X] T041 [US4] Update src/app/coach/cohorts/[id]/edit/page.tsx or its child components to import and render src/components/schedule/SessionRail.tsx using the shared schedule shape
- [X] T042 [US4] Verify SessionRail handles 2-session, 3-session, and 4-session cohorts using seeded or prepared data and record the result in specs/010-visual-design-system/quickstart.md
- [X] T043 [US4] Inspect imports in src/app/programs/[id]/page.tsx, src/app/my-programs/page.tsx, and src/app/coach/cohorts/[id]/edit/page.tsx to confirm they use one shared SessionRail component and record the result in specs/010-visual-design-system/quickstart.md

**Checkpoint**: Session schedules use one signature component instead of route-specific rails.

---

## Phase 7: User Story 5 - Existing Pages Reflect the Design System Without Scope Creep (Priority: P2)

**Goal**: Apply the design system to every existing Milestone 1-9 surface without adding routes or changing business behavior.

**Independent Test**: Compare route inventory to rendered pages, verify token/type/focus usage, and document any route mismatch.

### Implementation for User Story 5

- [X] T044 [P] [US5] Style public and global surfaces in src/app/page.tsx, src/app/not-found.tsx, and src/app/error.tsx with Nebula tokens and focus-safe actions
- [X] T045 [P] [US5] Style form components in src/app/coach/programs/[id]/CreateCohortForm.tsx, src/app/coach/programs/[id]/EditProgramForm.tsx, and src/app/coach/programs/new/page.tsx using shared primitives
- [X] T046 [P] [US5] Style admin dashboard components in src/components/admin/DashboardCounts.tsx, src/components/admin/LatestEnrollments.tsx, and src/components/admin/UpcomingSessions.tsx using tokenized dense table/card patterns
- [X] T047 [P] [US5] Style Exploration support surfaces in src/app/coach/explorations/loading.tsx and document that no full /coach/explorations page exists if confirmed by route inventory
- [X] T048 [US5] Search src/app and src/components for ad-hoc hex values or undefined generic color utilities and replace them with token-backed utilities
- [X] T049 [US5] Verify empty, loading, error, validation, table, roster, form, dashboard, and filter states visually match DESIGN_SYSTEM.md and record results in specs/010-visual-design-system/quickstart.md
- [X] T050 [US5] Verify no new routes were created for missing requested paths and document route mismatches in specs/010-visual-design-system/quickstart.md

**Checkpoint**: Existing page inventory reflects the design system without scope expansion.

---

## Phase 8: Polish & Cross-Cutting Validation

**Purpose**: Confirm the visual milestone is complete and did not regress the app.

- [X] T051 Run npm test and confirm existing Vitest suite passes
- [X] T052 Run npm run lint and confirm no ESLint warnings or errors
- [X] T053 Run npm run build and confirm production build succeeds with no Tailwind/PostCSS warnings
- [X] T054 Run npm run prisma:validate and confirm Prisma schema remains valid
- [X] T055 Inspect src/app/programs/[id]/page.tsx, src/app/my-programs/page.tsx, and src/app/coach/cohorts/[id]/edit/page.tsx for a single shared SessionRail import and no divergent rail implementations
- [X] T056 Inspect tailwind.config.ts, src/app/globals.css, src/app/layout.tsx, and src/components/ui/design-system.tsx to confirm color and typography tokens are defined once and reused consistently
- [X] T057 Perform rendered desktop visual QA for /auth/signin, /auth/signup, /programs, /programs/[id], /my-programs, /coach/programs, /coach/programs/new, /coach/programs/[id], existing coach cohort surface, /admin, and /admin/coaches routes
- [X] T058 Perform rendered mobile visual QA for auth pages, authenticated navigation collapse, and SessionRail vertical layout
- [X] T059 Update specs/010-visual-design-system/quickstart.md with final validation notes, screenshots or screenshot paths if captured, route mismatch findings, and pass/fail status

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup; blocks all page-specific user stories
- **US1 Pipeline Diagnostic (Phase 3)**: Depends on Foundational and must complete before US2-US5 broad styling
- **US2 Auth Pages (Phase 4)**: Depends on US1
- **US3 Authenticated Shell (Phase 5)**: Depends on US1
- **US4 SessionRail (Phase 6)**: Depends on US1 and shared primitives from Foundational
- **US5 Existing Page Rollout (Phase 7)**: Depends on US2-US4 for shared shell, auth styling pattern, and SessionRail
- **Polish (Phase 8)**: Depends on all selected user stories

### User Story Dependencies

- **US1**: MVP; must be completed first because it determines whether styling work is blocked by pipeline failure.
- **US2**: Can start after US1; independent of authenticated shell.
- **US3**: Can start after US1; provides shared shell for authenticated pages.
- **US4**: Can start after US1; integrates with pages from US3 but is independently import-verifiable.
- **US5**: Depends on US2-US4 because it completes whole-page consistency and route mismatch documentation.

### Parallel Opportunities

- T002-T006 can run in parallel during inventory.
- T010-T011 can run in parallel after token decisions.
- T022-T023 can run in parallel because signin/signup are separate files.
- T029-T034 can run in parallel after the shell component is stable.
- T044-T047 can run in parallel because they touch distinct surfaces.
- T051-T054 can run in parallel after implementation if the local environment supports concurrent commands.

---

## Parallel Example: Auth Pages and Shell Rollout

```bash
# After US1 confirms the styling pipeline works:
Task: "T022 [P] [US2] Restyle src/app/auth/signin/page.tsx"
Task: "T023 [P] [US2] Restyle src/app/auth/signup/page.tsx"

# After the shell component is stable:
Task: "T029 [P] [US3] Style src/app/programs/page.tsx and src/app/programs/[id]/page.tsx"
Task: "T031 [P] [US3] Style src/app/coach/programs/page.tsx, src/app/coach/programs/new/page.tsx, and src/app/coach/programs/[id]/page.tsx"
Task: "T033 [P] [US3] Style src/app/admin/page.tsx, src/app/admin/coaches/page.tsx, and src/app/admin/coaches/new/page.tsx"
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1 inventory.
2. Complete Phase 2 shared token/focus primitives enough to run the diagnostic.
3. Complete Phase 3 pipeline diagnostic and repair if needed.
4. Stop and verify the root cause is recorded before redesign proceeds.

### Incremental Delivery

1. US1 proves styling pipeline.
2. US2 fixes the previously flagged bare auth pages.
3. US3 introduces the role-aware authenticated shell.
4. US4 introduces shared SessionRail.
5. US5 applies the design system across remaining existing surfaces.
6. Phase 8 validates rendered output and regression commands.

### Notes

- This milestone must not introduce schema changes, new routes, new role permissions, or business-rule changes.
- Missing requested paths must be documented instead of created.
- SessionRail must be one shared component imported by all required consumers.
- Rendered visual QA is required; code review alone is insufficient.
- Keep UI restrained: no decorative gradients, no cosmic imagery, no broad color palette beyond the approved tokens.

