---
description: "Task list for Milestone 1 — Authentication & User Management"
---

# Tasks: Authentication & User Management

**Input**: Design documents from `specs/001-auth-user-management/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Vitest tests are REQUIRED for authorization rules and business-rule logic. See constitution principle V.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Include exact file paths

## Path Conventions

- **Next.js App Router**: `src/app/`, `src/lib/`, `prisma/`, `tests/`
- **Auth lib**: `src/lib/auth/`
- **Domain lib**: `src/lib/domain/`
- **Validation lib**: `src/lib/validation/`
- **Tests**: `tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install missing dependencies

- [x] T001 Install `next-auth` package (`npm install next-auth`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 [P] Add AuditLog model to `prisma/schema.prisma`
- [x] T003 Run Prisma migration (`npm run prisma:migrate --create-only`) and generate client
- [x] T004 [P] Create NextAuth configuration in `src/lib/auth/nextauth.ts` with Credentials provider, JWT strategy, and callbacks for role-based redirect
- [x] T005 Create NextAuth route handler at `src/app/api/auth/[...nextauth]/route.ts`
- [x] T006 [P] Create `src/lib/auth/audit.ts` with `logAuthEvent` function
- [x] T007 [P] Create route guard middleware in `src/middleware.ts` with role-permission map and matcher config
- [x] T008 Write Vitest authorization tests for route guards, validation schemas, and role enforcement in `tests/authorization.test.ts`

**Checkpoint**: Foundation ready — middleware can block unauthorized access, NextAuth can authenticate users, audit events can be recorded.

---

## Phase 3: User Story 1 — Student Self-Registration and Sign-In (Priority: P1) MVP

**Goal**: A visitor can create a STUDENT account and sign in. Role is hardcoded server-side.

**Independent Test**: Navigate to /signup, submit the form, then sign in at /signin and verify redirect to /programs.

### Tests for User Story 1 (REQUIRED — authorization rules)

- [ ] T009 [P] [US1] Write Vitest test: signup with privileged role still creates STUDENT in `tests/authorization.test.ts`
- [ ] T010 [P] [US1] Write Vitest test: duplicate email is rejected with appropriate error in `tests/authorization.test.ts`
- [ ] T011 [P] [US1] Write Vitest test: short password is rejected with appropriate error in `tests/authorization.test.ts`

### Implementation for User Story 1

- [ ] T012 [P] [US1] Create signup Server Action in `src/app/auth/signup/actions.ts` with zod validation, bcrypt hashing, STUDENT role hardcoding, duplicate email check, and audit log
- [ ] T013 [P] [US1] Create signup form page at `src/app/auth/signup/page.tsx` with email, password, name fields and error display
- [ ] T014 [P] [US1] Create signin form page at `src/app/auth/signin/page.tsx` with email, password fields and generic error display
- [ ] T015 [P] [US1] Update signup zod schema in `src/lib/validation/users.ts` to add input length limits and refine error messages
- [ ] T016 [US1] Implement signin action via NextAuth Credentials provider `authorize` callback in `src/lib/auth/nextauth.ts`

**Checkpoint**: A student can sign up and sign in. Privileged role values sent from client are ignored. Duplicate emails and short passwords are rejected.

---

## Phase 4: User Story 2 — Role-Based Sign-In and Landing Pages (Priority: P1)

**Goal**: After signin, each role is redirected to its correct landing page. Coach and admin have their own home pages.

**Independent Test**: Sign in as each role (seeded accounts) and verify the destination URL after login.

### Tests for User Story 2 (REQUIRED — authorization rules)

- [ ] T017 [P] [US2] Write Vitest test: redirect target matches role in `tests/authorization.test.ts`

### Implementation for User Story 2

- [ ] T018 [US2] Configure NextAuth `signIn` and `redirect` callbacks in `src/lib/auth/nextauth.ts` for role-based post-login redirect
- [ ] T019 [P] [US2] Create student landing page stub at `src/app/programs/page.tsx`
- [ ] T020 [P] [US2] Create coach landing page at `src/app/coach/programs/page.tsx`
- [ ] T021 [P] [US2] Create admin landing page at `src/app/admin/page.tsx`

**Checkpoint**: Each role is redirected to the correct page after signin. Coach and admin have their own home pages.

---

## Phase 5: User Story 3 — Admin Creates Coach Accounts (Priority: P2)

**Goal**: An admin can create coach accounts via /admin/coaches/new. The same form optionally creates admin accounts via checkbox. Non-admin users cannot access any /admin/* route.

**Independent Test**: Sign in as admin, create a coach, sign out and sign in as the new coach.

### Tests for User Story 3 (REQUIRED — authorization rules)

- [ ] T022 [P] [US3] Write Vitest test: admin can create COACH account in `tests/authorization.test.ts`
- [ ] T023 [P] [US3] Write Vitest test: non-admin cannot create privileged account in `tests/authorization.test.ts`
- [ ] T024 [P] [US3] Write Vitest test: admin can create ADMIN account via checkbox in `tests/authorization.test.ts`

### Implementation for User Story 3

- [ ] T025 [P] [US3] Create admin layout with role gate at `src/app/admin/layout.tsx`
- [ ] T026 [P] [US3] Create admin create user Server Action in `src/app/admin/coaches/new/actions.ts` with zod validation, `requireAdmin()` check, role assignment (COACH or ADMIN based on isAdmin flag), and audit log
- [ ] T027 [P] [US3] Create admin create user form page at `src/app/admin/coaches/new/page.tsx` with email, password, name, and "create as Admin" checkbox (admin-visible only)
- [ ] T028 [P] [US3] Create admin coach list page at `src/app/admin/coaches/page.tsx` showing all coach accounts
- [ ] T029 [P] [US3] Add `adminCreateUserSchema` to `src/lib/validation/users.ts` with email, password, name, and optional `createAsAdmin` boolean

**Checkpoint**: Admin can create coach (and optionally admin) accounts. Non-admin users are blocked from /admin/* routes.

---

## Phase 6: User Story 4 — Route Access Enforcement by Role (Priority: P1)

**Goal**: Any attempt to access a role-restricted route by unauthenticated or wrong-role user is rejected.

**Independent Test**: Access /coach/* and /admin/* routes as unauthenticated, student, and wrong role.

### Note
The middleware infrastructure is built in Phase 2 (T007). This phase verifies and hardens the enforcement.

- [ ] T030 [US4] Verify and harden middleware route guard in `src/middleware.ts`: confirm all route patterns are covered, add proper redirect targets for each role mismatch case
- [ ] T031 [US4] Add middleware matcher config to exclude NextAuth API routes, static files, and `_next/*` from middleware processing

**Checkpoint**: All role-gated routes reject unauthorized access. No protected content is rendered silently.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, audit logging integration, and cleanup

- [ ] T032 [P] Wire `logAuthEvent` calls into signup action (US1), NextAuth signin callback (US2), and admin create action (US3)
- [ ] T033 Update seed script in `prisma/seed.ts` if needed to ensure seed admin credentials are well-documented and match quickstart.md
- [ ] T034 Run full test suite (`npm test`) and fix any failures
- [ ] T035 Run `npm run build` to verify production build succeeds
- [ ] T036 Validate all scenarios in `specs/001-auth-user-management/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational — no dependencies on other stories
- **US2 (Phase 4)**: Depends on Foundational — no dependencies on US1 (uses seeded accounts for testing)
- **US3 (Phase 5)**: Depends on Foundational + US2 (needs admin page and signin) — can start after US2
- **US4 (Phase 6)**: Depends on Foundational (middleware already built in T007) — verification tasks
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — fully independent
- **US2 (P1)**: Can start after Phase 2 — independent of US1
- **US3 (P2)**: Can start after Phase 2 + needs admin signin (US2)
- **US4 (P1)**: Can start after Phase 2 — verification of existing middleware

### Within Each User Story

- Required authorization tests MUST be written and FAIL before implementation
- UI pages before Server Actions (or both in parallel since they are different files)
- Server Action validation before persistence

### Parallel Opportunities

- All Phase 2 [P] tasks can run in parallel
- All test tasks marked [P] within a story can run in parallel
- US1 and US2 can be implemented in parallel (independent stories)
- Different stories can be worked on by different team members

---

## Parallel Example: User Story 1

```bash
# Launch tests first:
npx vitest run tests/authorization.test.ts

# Launch independent implementation tasks:
# Task: Create signup Server Action at src/app/auth/signup/actions.ts
# Task: Create signup page at src/app/auth/signup/page.tsx
# Task: Create signin page at src/app/auth/signin/page.tsx
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup (install next-auth)
2. Complete Phase 2: Foundational (schema, NextAuth config, middleware)
3. Complete Phase 3: US1 (student signup + signin)
4. **STOP and VALIDATE**: Test student signup/signin independently
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational -> Foundation ready
2. Add US1 (student auth) -> Test independently -> Deploy/Demo (MVP)
3. Add US2 (role-based landing pages) -> Test independently -> Deploy/Demo
4. Add US4 (route guard hardening) -> Test independently
5. Add US3 (admin creates coaches) -> Test independently -> Deploy/Demo
6. Polish (audit logging, quickstart validation) -> Final

### Parallel Team Strategy

With multiple developers:
1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: US1 (signup + signin pages and actions)
   - Developer B: US2 (landing pages + redirect config)
   - Developer C: US3 (admin coach creation)
3. Stories integrate and are verified independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Each user story should be independently completable and testable
- Verify required tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
