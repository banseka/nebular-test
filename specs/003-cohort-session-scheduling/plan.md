# Implementation Plan: Cohort & Session Scheduling

**Branch**: `003-cohort-session-scheduling` | **Date**: 2026-06-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/003-cohort-session-scheduling/spec.md`

## Summary

Add cohort creation on PUBLISHED programs (auto-generating N sessions matching
sessionsCount), session editing with date/order validation, ownership enforcement,
and an auto-schedule convenience action that proposes evenly distributed session
dates. Three user stories delivered incrementally: create cohort → edit sessions →
auto-schedule bonus.

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Next.js 14.2.x

**Primary Dependencies**: next-auth (credentials/JWT), Prisma ORM, zod

**Storage**: PostgreSQL via Prisma ORM (existing Cohort + Session models extended)

**Testing**: Vitest for authorization and business-rule tests

**Target Platform**: Web (server-rendered Next.js App Router)

**Project Type**: Full-stack web application

**Performance Goals**: Cohort creation and session edits submit and redirect
within 2 seconds; inline validation errors appear within 1 second.

**Constraints**: Coach must own the parent program to create/edit cohorts;
server-side validation for all business invariants; session dates within cohort
range; sequential order enforcement.

**Scale/Scope**: <50 cohorts per program, <10 sessions per cohort for this
milestone; no pagination needed.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM +
  PostgreSQL; deviations are documented in Complexity Tracking.
- Mutations use Server Actions unless an API route is explicitly justified.
- Credential-based sessions cover exactly STUDENT, COACH, and ADMIN roles.
- Public signup creates only STUDENT accounts; COACH and ADMIN creation is
  ADMIN-only, and role input from clients is never trusted.
- Every protected action has server-side authorization, not only UI gating.
- zod validation is planned for every mutation entry point.
- Data/server-layer logic enforces cohort capacity 1-20, session count matching
  sessionsCount, session dates within cohort bounds, duplicate enrollment
  prevention, and full-cohort enrollment rejection where relevant.
- Vitest coverage is planned for authorization and business-rule logic touched
  by the feature.
- The design keeps the codebase small and coherent, avoiding speculative
  abstractions.

## Project Structure

### Documentation (this feature)

```text
specs/003-cohort-session-scheduling/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── coach/
│   │   ├── programs/[id]/
│   │   │   └── page.tsx                # US1: program detail + cohort list + create cohort form
│   │   └── cohorts/
│   │       └── [id]/
│   │           ├── edit/
│   │           │   ├── actions.ts       # US2: update cohort/session + status transitions
│   │           │   └── page.tsx         # US2: edit cohort + sessions form
│   │           └── actions.ts           # US1: createCohort Server Action
├── lib/
│   ├── domain/
│   │   └── cohorts.ts                  # createCohort, getProgramCohorts, getCohortById,
│   │                                   # updateCohort, updateSession, autoScheduleSessions
│   ├── validation/
│   │   └── cohorts.ts                  # createCohortSchema, updateSessionSchema
├── middleware.ts                        # already covers /coach/cohorts via /coach/:path*
prisma/
├── schema.prisma                       # +CohortStatus.FULL, +Session order/durationMinutes
tests/
├── authorization.test.ts               # +cohort + session ownership tests
├── business-rules.test.ts              # +cohort + session invariant tests
```

**Structure Decision**: Standard Next.js App Router monolith. New domain logic in
`src/lib/domain/cohorts.ts`, validation in `src/lib/validation/cohorts.ts`. Pages
follow existing coach route group pattern. Middleware already covers `/coach/:path*`.

## Complexity Tracking

No constitution violations. All patterns follow Milestone 1 and 2.
