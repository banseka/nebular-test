# Implementation Plan: Milestone 4 - Student Browse & Enroll

**Branch**: `004-student-enrollment` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-student-enrollment/spec.md`

## Summary

Build the student-facing browse, detail, enrollment, and enrolled-program views for published programs. The implementation reuses the existing published-only program visibility rule, adds Server Actions for STUDENT-only enrollment, enforces duplicate/full/last-seat invariants in data-layer transactions, and expands focused Vitest coverage for authorization and enrollment race edges.

## Technical Context

**Language/Version**: TypeScript 5.7, Next.js 14.2 App Router

**Primary Dependencies**: NextAuth.js 4 credentials sessions, Prisma Client 5.22, zod 3.24, React 18, Tailwind CSS

**Storage**: PostgreSQL via Prisma ORM; existing `Program`, `Cohort`, `Session`, `Enrollment`, and `User` models

**Testing**: Vitest 2.x for domain, authorization, validation, and transaction behavior; browser QA after implementation

**Target Platform**: Web application rendered through Next.js App Router

**Project Type**: Full-stack web application in a single Next.js project

**Performance Goals**: Published program list and detail queries complete within 500ms locally with seeded data; enrollment Server Action completes within 1s for normal capacity checks and last-seat transitions

**Constraints**: Public browse/detail routes must never expose DRAFT or ARCHIVED programs; enrollment and FULL status transition must be one transaction; duplicate prevention must rely on the database uniqueness guarantee; `/my-programs` and enrollment mutations are STUDENT-only server-side

**Scale/Scope**: Initial milestone scale: seeded/local cohorts and <100 concurrent users; feature includes 3 pages, 1 enrollment Server Action, read-domain helpers, and focused tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Requirement | Status | Notes |
|-------------|--------|-------|
| Next.js App Router + TypeScript + Tailwind + Prisma + PostgreSQL | PASS | Existing stack matches. |
| Mutations use Server Actions by default | PASS | Enrollment will use a Server Action; reads use server-rendered pages/domain helpers. |
| Credential-based sessions with STUDENT/COACH/ADMIN roles | PASS | Existing NextAuth role sessions remain the auth source. |
| Public signup creates only STUDENT; privileged creation ADMIN-only | PASS | Not changed by this feature. |
| Server-side authorization on every protected action | PASS | Enrollment action and `/my-programs` require STUDENT server-side; browse/detail require authenticated sessions. |
| zod validation on every mutation | PASS | Enrollment action validates `cohortId`; actor/student id comes from session, not client input. |
| Data-layer business rules | PASS | Enrollment duplicate, full cohort, OPEN-only, and FULL transition rules are enforced in domain/data-layer logic. |
| Vitest coverage for authorization and business rules | PASS | Tests planned for visibility, role access, duplicate/full/last-seat transaction behavior. |
| Small/coherent design, no speculative abstractions | PASS | Extend existing `programs.ts`, `enrollments.ts`, validation, and App Router patterns. |

## Project Structure

### Documentation (this feature)

```text
specs/004-student-enrollment/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── server-actions.md
│   └── ui-routes.md
├── checklists/
│   └── requirements.md
└── tasks.md                 # Created by /speckit-tasks, not /speckit-plan
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── programs/
│   │   ├── page.tsx                 # Expand to published list + filters
│   │   └── [id]/
│   │       ├── actions.ts           # NEW - enroll Server Action
│   │       └── page.tsx             # NEW - published detail + cohorts
│   ├── my-programs/
│   │   └── page.tsx                 # NEW/expanded - STUDENT-only enrollment list
│   └── ...
├── lib/
│   ├── domain/
│   │   ├── programs.ts              # Expand published list/detail query helpers
│   │   └── enrollments.ts           # Expand transactional enrollment logic
│   ├── validation/
│   │   └── enrollments.ts           # Validate enrollment action payload
│   └── auth/
│       └── roles.ts                 # Reuse requireRole/Role
tests/
├── authorization.test.ts            # Add route/action role behavior where practical
├── business-rules.test.ts           # Add enrollment invariant/unit coverage
└── schema.test.ts                   # Add Prisma uniqueness/index expectations if needed
```

**Structure Decision**: Use the existing single-project Next.js App Router structure. Server-rendered pages call domain read helpers directly, and mutations use collocated Server Actions that delegate all business rules to `src/lib/domain`.

## Phase 0: Research

See [research.md](./research.md). All implementation questions are resolved without remaining `NEEDS CLARIFICATION` markers.

## Phase 1: Design & Contracts

See:

- [data-model.md](./data-model.md)
- [contracts/server-actions.md](./contracts/server-actions.md)
- [contracts/ui-routes.md](./contracts/ui-routes.md)
- [quickstart.md](./quickstart.md)

### Post-Design Constitution Check

| Requirement | Status | Notes |
|-------------|--------|-------|
| Required stack preserved | PASS | Design stays in Next.js/TypeScript/Prisma/PostgreSQL. |
| Server Actions for mutations | PASS | Only enrollment mutates data, via Server Action. |
| Server-side authorization | PASS | All role-gated reads/actions verify session role server-side. |
| zod validation | PASS | Enrollment input validation planned before domain call. |
| Data-layer invariants | PASS | Enrollment capacity and duplicate rules live in domain transaction. |
| Focused automated tests | PASS | Quickstart and tasks will require direct edge-condition tests. |

## Complexity Tracking

No constitution violations.
