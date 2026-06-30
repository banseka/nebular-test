# Implementation Plan: Milestone 5 - Coach Cohort Roster

**Branch**: `005-cohort-roster` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-cohort-roster/spec.md`

## Summary

Add a read-only operational cohort roster page at `/coach/cohorts/[id]`. The page shows cohort details, sessions, roster rows ordered by `enrolledAt` ascending, and a roster count that reuses the same enrollment-count source as student-facing views. Access is allowed to the owning coach and admins, while other coaches and all students are rejected server-side.

## Technical Context

**Language/Version**: TypeScript 5.7, Next.js 14.2 App Router

**Primary Dependencies**: NextAuth.js 4 credentials sessions, Prisma Client 5.22, zod 3.24, React 18, Tailwind CSS

**Storage**: PostgreSQL via Prisma ORM using existing `User`, `Program`, `Cohort`, `Session`, and `Enrollment` models

**Testing**: Vitest 2.x for authorization and domain/read-model behavior; browser QA after implementation

**Target Platform**: Web application rendered through Next.js App Router

**Project Type**: Full-stack web application in a single Next.js project

**Performance Goals**: Cohort roster page query completes within 500ms locally with seeded data and renders a cohort with sessions plus roster in a single page request

**Constraints**: Roster content must never be served to a different coach or student; admin read-only access must bypass coach ownership without granting mutation access; roster count must share the enrollment-count projection used by `/programs/[id]` and `/my-programs`

**Scale/Scope**: Initial milestone scale: local/seeded cohorts and <100 concurrent users; one read-only page, one shared read helper, middleware/auth adjustment, and focused tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Requirement | Status | Notes |
|-------------|--------|-------|
| Next.js App Router + TypeScript + Tailwind + Prisma + PostgreSQL | PASS | Existing stack matches. |
| Mutations use Server Actions by default | PASS | This feature is read-only; no mutation surface is introduced. |
| Credential-based sessions with STUDENT/COACH/ADMIN roles | PASS | Existing session roles remain the authorization source. |
| Public signup creates only STUDENT; privileged creation ADMIN-only | PASS | Not changed by this feature. |
| Server-side authorization on every protected action/read | PASS | Roster read helper and route must enforce owning coach or admin access. |
| zod validation on every mutation | PASS | No mutation input is introduced; route parameter validation is still planned. |
| Data-layer business rules | PASS | Roster count and ownership checks are enforced server-side. |
| Vitest coverage for authorization and business rules | PASS | Tests planned for owning coach, admin, different coach, student, and count consistency. |
| Small/coherent design, no speculative abstractions | PASS | Extend existing cohort/enrollment domain helpers and App Router routes. |

## Project Structure

### Documentation (this feature)

```text
specs/005-cohort-roster/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-route.md
├── checklists/
│   └── requirements.md
└── tasks.md                 # Created by /speckit-tasks, not /speckit-plan
```

### Source Code (repository root)

```text
src/
├── app/
│   └── coach/
│       └── cohorts/
│           └── [id]/
│               ├── page.tsx          # NEW - read-only roster view
│               ├── actions.ts        # EXISTING - keep mutation behavior unchanged
│               └── edit/             # EXISTING - coach-only edit workflow
├── lib/
│   ├── domain/
│   │   ├── cohorts.ts                # Add roster read/authorization helper
│   │   └── enrollments.ts            # Reuse shared enrollment count projection
│   ├── auth/
│   │   └── roles.ts                  # Reuse Role and requireRole patterns
│   └── validation/
│       └── common.ts                 # Reuse id validation for route params where helpful
├── middleware.ts                     # Allow ADMIN read access to roster route without opening coach mutations
tests/
├── authorization.test.ts             # Add roster access tests
├── business-rules.test.ts            # Add roster count/order read-model tests
└── ...
```

**Structure Decision**: Use the existing single-project Next.js App Router layout. The roster page is a server-rendered read route that delegates authorization and data shaping to server-side domain helpers.

## Phase 0: Research

See [research.md](./research.md). No `NEEDS CLARIFICATION` items remain.

## Phase 1: Design & Contracts

See:

- [data-model.md](./data-model.md)
- [contracts/ui-route.md](./contracts/ui-route.md)
- [quickstart.md](./quickstart.md)

### Post-Design Constitution Check

| Requirement | Status | Notes |
|-------------|--------|-------|
| Required stack preserved | PASS | Design stays in Next.js/TypeScript/Prisma/PostgreSQL. |
| Server Actions for mutations | PASS | No new mutation action is introduced. |
| Server-side authorization | PASS | Owning coach/admin checks live in server/domain logic and route handling. |
| zod validation | PASS | No mutation schema needed; route id validation can reuse existing common schema. |
| Data-layer invariants | PASS | Shared count projection prevents count drift. |
| Focused automated tests | PASS | Authorization and count/order tests are planned. |

## Complexity Tracking

No constitution violations.
