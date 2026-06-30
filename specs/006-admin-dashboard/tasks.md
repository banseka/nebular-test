# Tasks: Admin Dashboard

**Input**: Design documents from `/specs/006-admin-dashboard/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Vitest tests for the domain function (aggregate query correctness). No authorization or business-rule tests needed — this feature has no mutations, no new entities, no new auth logic. The constitution requires tests for features that "create, update, delete, enroll, schedule, or administer" — this feature only reads.

**Organization**: Tasks grouped by user story. US1 and US2 are combined (both P1, same page). US3 confirms existing guard.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup

**Purpose**: No setup needed — project already exists with Next.js App Router, TypeScript, Tailwind, Prisma, PostgreSQL. Admin layout guard already in place.

(No tasks — skip to Phase 2)

---

## Phase 2: Foundational (Domain Function)

**Purpose**: Create the domain function that runs all 8 aggregate queries. This blocks all UI work.

- [x] T001 Create `src/lib/domain/dashboard.ts` with `getAdminDashboardData()` function that executes 8 parallel queries via `Promise.all`: totalPrograms (`prisma.program.count()`), publishedPrograms (`prisma.program.count({ where: buildPublishedProgramWhere({}) })`), activeCohorts (`prisma.cohort.count({ where: { status: { in: [CohortStatus.OPEN, CohortStatus.FULL] } } })`), totalEnrollments (`prisma.enrollment.count()`), totalStudents (`prisma.user.count({ where: { role: Role.STUDENT } })`), totalCoaches (`prisma.user.count({ where: { role: Role.COACH } })`), upcomingSessions (`prisma.session.findMany` with `dateTime >= now`, `orderBy: asc`, `take: 10`, includes cohort.program), latestEnrollments (`prisma.enrollment.findMany` with `orderBy: enrolledAt desc`, `take: 10`, includes student, cohort.program). Return type: `AdminDashboardData` with `counts` object and two arrays. Import `buildPublishedProgramWhere` from `src/lib/domain/programs.ts`.
- [x] T002 [P] Create `tests/dashboard.test.ts` with Vitest tests for `getAdminDashboardData()`: test that all 6 counts return numbers, test that upcomingSessions is ordered ascending by dateTime and limited to 10, test that latestEnrollments is ordered descending by enrolledAt and limited to 10, test that publishedPrograms count uses `buildPublishedProgramWhere` filter (mock or verify).

**Checkpoint**: Domain function exists and passes tests. UI work can begin.

---

## Phase 3: User Story 1 — Aggregate Counts (Priority: P1) MVP

**Goal**: Admin sees 6 count cards on the dashboard.

**Independent Test**: Sign in as ADMIN, navigate to /admin, verify 6 count cards display correct numbers matching database seed data.

### Implementation for User Story 1

- [x] T003 [P] [US1] Create `src/components/admin/DashboardCounts.tsx` — presentational component rendering 6 cards (Total Programs, Published Programs, Active Cohorts, Total Enrollments, Total Students, Total Coaches). Accept `counts: AdminDashboardData["counts"]` prop. Use Tailwind for layout.
- [x] T004 [US1] Update `src/app/admin/page.tsx` to call `getAdminDashboardData()` and render `<DashboardCounts counts={data.counts} />`. Keep existing welcome message and nav links below the counts.

**Checkpoint**: Admin sees 6 aggregate counts. US1 complete.

---

## Phase 4: User Story 2 — Upcoming Sessions & Latest Enrollments (Priority: P1)

**Goal**: Admin sees upcoming sessions list and latest enrollments list with empty states.

**Independent Test**: Sign in as admin, verify lists render with correct fields. Verify empty states appear when no data.

### Implementation for User Story 2

- [x] T005 [P] [US2] Create `src/components/admin/UpcomingSessions.tsx` — presentational component rendering a list of up to 10 sessions. Each row: session title, program title, cohort date range (startDate – endDate), session dateTime. Empty state: "No upcoming sessions" when array is empty. Accept `sessions: AdminDashboardData["upcomingSessions"]` prop. Use Tailwind.
- [x] T006 [P] [US2] Create `src/components/admin/LatestEnrollments.tsx` — presentational component rendering a list of up to 10 enrollments. Each row: student name, program title, cohort date range, enrolledAt date. Empty state: "No recent enrollments" when array is empty. Accept `enrollments: AdminDashboardData["latestEnrollments"]` prop. Use Tailwind.
- [x] T007 [US2] Update `src/app/admin/page.tsx` to render `<UpcomingSessions sessions={data.upcomingSessions} />` and `<LatestEnrollments enrollments={data.latestEnrollments} />` below the counts section.

**Checkpoint**: US1 and US2 complete. Dashboard fully functional.

---

## Phase 5: User Story 3 — Non-Admin Access Blocked (Priority: P1)

**Goal**: Confirm existing layout guard blocks non-admin access.

**Independent Test**: Sign in as COACH, navigate to /admin via URL, verify redirect. Sign in as STUDENT, verify redirect.

### Implementation for User Story 3

- [x] T008 [US3] Verify `src/app/admin/layout.tsx` ADMIN role guard is in place and functional. No code changes needed — just confirmation. Add a comment or note in the spec if guard was already working.

**Checkpoint**: All user stories complete. Guard confirmed.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification and cleanup.

- [x] T009 Run `npx vitest run` to verify all tests pass (existing + new dashboard tests).
- [x] T010 Run quickstart.md validation scenarios V1–V6 manually or via automated checks.
- [x] T011 Verify TypeScript compiles cleanly (`npx tsc --noEmit`).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No tasks — project exists
- **Phase 2 (Foundational)**: No dependencies — can start immediately
- **Phase 3 (US1)**: Depends on Phase 2 (domain function)
- **Phase 4 (US2)**: Depends on Phase 2 (domain function). Can run in parallel with Phase 3.
- **Phase 5 (US3)**: No dependencies — can run anytime (verifies existing guard)
- **Phase 6 (Polish)**: Depends on Phases 3, 4, 5 being complete

### Within Each Phase

- Phase 2: T001 (domain function) before T002 (tests)
- Phase 3: T003 (component) and T004 (page update) — T003 first, then T004
- Phase 4: T005 and T006 (components) can run in parallel, then T007 (page update)

### Parallel Opportunities

- T002 [P] tests can run alongside T001 implementation (if TDD approach)
- T003 [P] DashboardCounts component can be built independently
- T005 [P] UpcomingSessions component can be built independently
- T006 [P] LatestEnrollments component can be built independently
- T003, T005, T006 can all run in parallel (different files)

---

## Parallel Example: User Story 1 + 2

```bash
# Launch parallel component tasks:
Task: "Create src/components/admin/DashboardCounts.tsx"
Task: "Create src/components/admin/UpcomingSessions.tsx"
Task: "Create src/components/admin/LatestEnrollments.tsx"

# Then update page once all components are ready:
Task: "Update src/app/admin/page.tsx to render all sections"
```

---

## Implementation Strategy

### MVP First (US1 + US2 Combined)

1. Complete Phase 2: Domain function
2. Complete Phase 3 + 4: All UI components and page update
3. **STOP and VALIDATE**: Test dashboard with seed data
4. Deploy/demo if ready

### Incremental Delivery

1. Domain function → tests pass
2. Components + page → dashboard renders
3. Verify guard → security confirmed
4. Polish → clean build

---

## Notes

- No mutations in this feature — no zod validation, no Server Actions, no new auth logic
- Constitution requires tests only for features that "create, update, delete, enroll, schedule, or administer" — this feature only reads
- Domain function tests verify aggregate query correctness, not authorization
- Existing layout guard at `src/app/admin/layout.tsx` handles authorization — no changes needed
