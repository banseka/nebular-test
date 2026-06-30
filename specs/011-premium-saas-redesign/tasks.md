# Tasks: Premium SaaS Redesign

**Input**: Design documents from `/specs/011-premium-saas-redesign/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: No new authorization or business-rule code is introduced. Validation tasks focus on styling pipeline proof, rendered visual QA, SessionRail import reuse, lint, build, Prisma validation, and existing Vitest regression coverage.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Design-System Update)

**Purpose**: Review design requirements and inventory codebase elements.

- [ ] T001 Review v2 design system requirements in DESIGN_SYSTEM.md, specs/011-premium-saas-redesign/spec.md, specs/011-premium-saas-redesign/plan.md, and specs/011-premium-saas-redesign/contracts/ui-contract.md
- [ ] T002 [P] Inventory existing typography and color class usage across src/app/ and src/components/ to prepare for token conversion

---

## Phase 2: Foundational (Token & Global Styling Configuration)

**Purpose**: Core styling and configuration foundations for the v2 token set

**CRITICAL**: Complete this phase before page-specific styling work begins.

- [ ] T003 Define v2 color tokens (canvas, surface, ink, graphite, accent, success, danger) and configure a single display/sans font family (Geist or General Sans) in tailwind.config.ts, keeping IBM Plex Mono for mono
- [ ] T004 Update src/app/globals.css with canvas background, body font defaults, accent focus outline styles, clean custom utility components, and clean up v1 variables and fonts
- [ ] T005 Update src/app/layout.tsx to load the selected Geist/General Sans display and body fonts, maintaining IBM Plex Mono and referencing the CSS globals import
- [ ] T006 Run npm run build and check for compile-time PostCSS/Tailwind warnings to verify styling pipeline integrity

**Checkpoint**: Foundation ready - v2 design tokens and globals are in place.

---

## Phase 3: User Story 1 - Experience the Premium Navigation Shell (Priority: P1) MVP

**Goal**: Convert the role-aware left-sidebar shell into a horizontal v2 top navigation shell.

**Independent Test**: Sign in as STUDENT, COACH, and ADMIN, verify top navigation contains right-aligned role links, logo left, hamburger toggles on mobile, and no left sidebar remains.

- [ ] T007 [US1] Refactor src/app/layout.tsx to remove the left-nav grid wrapper and wrap pages in a top-nav container shell
- [ ] T008 [US1] Refactor src/components/nav/NavBar.tsx to render a horizontal top nav bar with the brand logo on the left and right-aligned role links
- [ ] T009 [US1] Implement mobile navigation drawer/hamburger panel in src/components/nav/NavBar.tsx with a minimum 44x44px touch target size
- [ ] T010 [US1] Verify that all primary routes load correctly within the horizontal shell on both desktop and mobile layouts

**Checkpoint**: User Story 1 complete - navigation shell is fully converted to v2.

---

## Phase 4: User Story 2 - See a Cohesive Premium Visual System (Priority: P1)

**Goal**: Apply the v2 canvas, surface, ink, graphite, accent, success, and danger tokens across all scoped routes and pages.

**Independent Test**: Visually check every scoped page; ensure it renders Geist/General Sans for text, IBM Plex Mono for sequence/date values, and correct color roles with zero old hex codes.

- [ ] T011 [P] [US2] Restyle shared UI primitives in src/components/ui/design-system.tsx (Button, ButtonLink, TextInput, Select, TextArea, PageHeader, Panel, Field, Badge) to use v2 tokens and custom outline focus rings
- [ ] T012 [P] [US2] Update shared support states in src/components/ui/EmptyState.tsx, src/components/ui/InlineError.tsx, and src/components/ui/LoadingSkeleton.tsx to use v2 colors and shimmer animations
- [ ] T013 [P] [US2] Restyle public auth views in src/app/auth/signin/page.tsx and src/app/auth/signup/page.tsx to use centered cards with a white surface, canvas backgrounds, and v2 inputs/buttons
- [ ] T014 [P] [US2] Restyle student program dashboard and detail layouts in src/app/programs/page.tsx and src/app/programs/[id]/page.tsx
- [ ] T015 [P] [US2] Restyle student enrolled dashboard in src/app/my-programs/page.tsx
- [ ] T016 [P] [US2] Restyle coach programs list and creation forms in src/app/coach/programs/page.tsx, src/app/coach/programs/new/page.tsx, and src/app/coach/programs/[id]/page.tsx
- [ ] T017 [P] [US2] Restyle coach cohort/session edit forms in src/app/coach/cohorts/[id]/edit/page.tsx, src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx, src/app/coach/programs/[id]/CreateCohortForm.tsx, and src/app/coach/programs/[id]/EditProgramForm.tsx
- [ ] T018 [P] [US2] Restyle admin dashboard and coach tables in src/app/admin/page.tsx, src/app/admin/coaches/page.tsx, src/app/admin/coaches/new/page.tsx, and components in src/components/admin/
- [ ] T019 [P] [US2] Restyle coach explorations and load screens in src/app/coach/explorations/loading.tsx and related exploration components
- [ ] T020 [P] [US2] Restyle fallback and error templates in src/app/page.tsx, src/app/error.tsx, and src/app/not-found.tsx

**Checkpoint**: User Story 2 complete - all scoped pages fully restyled with v2 visual system.

---

## Phase 5: User Story 3 - Track Sessions with the v2 Session Rail (Priority: P2)

**Goal**: Redesign the shared schedule rail component per the v2 node and connecting line visual guidelines.

**Independent Test**: Visit program detail, student dashboard, and coach cohort page and verify that all three use the same restyled component with success filled, accent filled, and graphite outline node states.

- [ ] T021 [US3] Verify correct order, dates, and session calculations in src/lib/domain/schedule-rail.ts to fit the v2 data mapping
- [ ] T022 [US3] Restyle the SessionRail component in src/components/schedule/SessionRail.tsx to use a thin 1px graphite connector, 20-24px diameter nodes (completed = success fill, next-upcoming = accent fill, future = hollow graphite outline), and correct mobile vertical stacking
- [ ] T023 [US3] Confirm that no parallel session rails are introduced and that src/app/programs/[id]/page.tsx, src/app/my-programs/page.tsx, and src/app/coach/cohorts/[id]/edit/page.tsx reuse this component

**Checkpoint**: User Story 3 complete - SessionRail is redesigned and verified shared.

---

## Phase 6: User Story 4 - Preserve Existing Product Flows During the Redesign (Priority: P2)

**Goal**: Ensure all business-rule logic, role permissions, and navigation flows remain unaffected by visual redesign.

**Independent Test**: Complete regression test suite and execute key user path smoke tests.

- [ ] T024 [US4] Run automated Vitest regression tests to verify that authorization and persistence rules remain intact
- [ ] T025 [US4] Perform manual role-based traversal of student, coach, and admin flows to ensure all page interactions are correct

**Checkpoint**: User Story 4 complete - no business regressions detected.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Code cleanup, accessibility checks, and final build validation.

- [ ] T026 Run a grep search for the old v1 hex values (#14213D, #FAF8F4, #E8A33D, #5B6472, #4F7A5B, #B3492F) and verify zero code matches remain in src/ or tailwind.config.ts
- [ ] T027 Verify keyboard outline visibility (#0D9488 focus rings) across auth, student, coach, and admin surfaces
- [ ] T028 Audit responsive layouts down to mobile sizes (top navigation wrapping, SessionRail vertical stack)
- [ ] T029 [P] Run npm run lint and confirm zero warnings or errors
- [ ] T030 [P] Run npx tsc --noEmit to verify complete type safety
- [ ] T031 Run npm run build to verify production compilation succeeds with no warnings
- [ ] T032 Validate local execution scenarios documented in specs/011-premium-saas-redesign/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can run immediately.
- **Foundational (Phase 2)**: Depends on Setup; must be complete before any user story pages are touched.
- **User Story 1 & 2 (Phase 3 & 4)**: Depend on Foundation; can run in parallel.
- **User Story 3 (Phase 5)**: Depends on Foundation and US2 UI primitives.
- **User Story 4 (Phase 6)**: Runs after page redesign to ensure no regressions.
- **Polish (Phase 7)**: Requires all user stories to be complete.

### Parallel Opportunities

- All Phase 4 [P] page-restyling tasks (T011 to T020) can run concurrently after tokens are established.
- Lint and type check tasks (T029 and T030) can run concurrently in parallel.
