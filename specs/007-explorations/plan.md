# Implementation Plan: Explorations

**Branch**: `007-explorations` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/007-explorations/spec.md`

## Summary

Implement coach-owned Explorations: create (linked to program or session), student submissions (upsert on resubmit), and coach feedback. All mutations use Server Actions with zod validation, server-side authorization, and data-layer invariants. No schema changes required — Prisma models already exist.

## Technical Context

**Language/Version**: TypeScript 5.x (Next.js App Router)

**Primary Dependencies**: Next.js, Prisma ORM, Tailwind CSS, zod

**Storage**: PostgreSQL (existing schema, no migrations needed)

**Testing**: Vitest

**Target Platform**: Web application

**Project Type**: Web application (Next.js App Router)

**Performance Goals**: No specific latency targets for this milestone

**Constraints**: <200ms p95 for mutations (existing pattern)

**Scale/Scope**: Small — 2 entities, 3 user stories, ~10 domain functions

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM +
  PostgreSQL; deviations are documented in Complexity Tracking.
  **PASS** — No deviations.
- Mutations use Server Actions unless an API route is explicitly justified.
  **PASS** — All mutations (create exploration, submit, add feedback) use Server Actions.
- Credential-based sessions cover exactly STUDENT, COACH, and ADMIN roles.
  **PASS** — Only COACH and STUDENT roles used in this feature.
- Public signup creates only STUDENT accounts; COACH and ADMIN creation is
  ADMIN-only, and role input from clients is never trusted.
  **PASS** — No new user creation in this feature.
- Every protected action has server-side authorization, not only UI gating.
  **PASS** — Coach ownership verified via program/session relationship; student enrollment verified via cohort membership.
- zod validation is planned for every mutation entry point.
  **PASS** — explorationSchema and explorationSubmissionSchema in src/lib/validation/explorations.ts.
- Data/server-layer logic enforces cohort capacity 1-20, session count matching
  sessionsCount, session dates within cohort bounds, duplicate enrollment
  prevention, and full-cohort enrollment rejection where relevant.
  **PASS** — Not relevant to this feature (no cohort/session creation).
- Vitest coverage is planned for authorization and business-rule logic touched
  by the feature.
  **PASS** — tests/explorations.test.ts planned.
- The design keeps the codebase small and coherent, avoiding speculative
  abstractions.
  **PASS** — Single domain file, reuse existing patterns.

## Project Structure

### Documentation (this feature)

```text
specs/007-explorations/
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
├── lib/
│   ├── domain/
│   │   └── explorations.ts       # NEW: domain functions
│   ├── validation/
│   │   └── explorations.ts       # UPDATE: add "exactly one FK", max lengths, dueDate >= now
│   └── db/
│       └── prisma.ts             # EXISTING: prisma client
├── app/
│   └── coach/
│       └── explorations/
│           └── actions.ts        # NEW: Server Actions
└── components/
    └── explorations/
        ├── CreateExplorationForm.tsx  # NEW: coach create form
        ├── ExplorationSubmissions.tsx # NEW: coach submissions view
        ├── SubmitExploration.tsx      # NEW: student submit form
        └── ExplorationFeedback.tsx    # NEW: coach feedback form

tests/
└── explorations.test.ts          # NEW: authorization + business rules
```

**Structure Decision**: Follow existing single-project structure. Domain logic in `src/lib/domain/`, validation in `src/lib/validation/`, Server Actions in `src/app/coach/explorations/actions.ts`.

## Complexity Tracking

> No violations — all constitution principles satisfied.
