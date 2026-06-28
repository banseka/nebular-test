# Implementation Plan: Coach Program CRUD

**Branch**: `002-coach-program-crud` | **Date**: 2026-06-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-coach-program-crud/spec.md`

## Summary

Add a Program model to the data layer and four COACH-gated pages: program list,
create, edit, and the published-only query used by future student pages. Programs
are owned by their creating coach, default to DRAFT, and follow a
DRAFT ↔ PUBLISHED → ARCHIVED state machine. All fields are required at all
statuses. Ownership and role authorization are enforced server-side on every
mutation.

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Next.js 14.2.x

**Primary Dependencies**: next-auth (credentials/JWT), Prisma ORM, zod, bcrypt

**Storage**: PostgreSQL via Prisma ORM (new Program model, Domain/Difficulty/ProgramStatus enums)

**Testing**: Vitest for authorization and business-rule tests

**Target Platform**: Web (server-rendered Next.js App Router)

**Project Type**: Full-stack web application

**Performance Goals**: Forms submit and redirect within 2 seconds; inline
validation errors appear within 1 second of submission.

**Constraints**: Coach must own the program to view/edit; all fields required
even for DRAFT; access denied (403/redirect) for non-owners.

**Scale/Scope**: <50 programs per coach for this milestone; no pagination needed.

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
specs/002-coach-program-crud/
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
│   │   └── programs/
│   │       ├── page.tsx                # US1: program list (update existing stub)
│   │       ├── new/
│   │       │   ├── actions.ts          # US1: create program Server Action
│   │       │   └── page.tsx            # US1: create program form
│   │       └── [id]/
│   │           ├── actions.ts          # US2: update/publish/archive actions
│   │           └── page.tsx            # US2: view/edit program form
├── lib/
│   ├── domain/
│   │   └── programs.ts                 # createProgram, updateProgram, getCoachPrograms,
│   │                                   # getPublishedPrograms, requireProgramOwner
│   ├── validation/
│   │   └── programs.ts                 # createProgramSchema, updateProgramSchema
├── middleware.ts                       # update matcher for /coach/programs
prisma/
├── schema.prisma                       # +Program model, +ProgramStatus/Domain/Difficulty enums
tests/
├── authorization.test.ts               # +program ownership + coach role tests
├── business-rules.test.ts              # +program field validation tests
```

**Structure Decision**: Standard Next.js App Router monolith (single `src/`). New
domain logic in `src/lib/domain/programs.ts`, validation in
`src/lib/validation/programs.ts`. Pages follow existing coach route group pattern.

## Complexity Tracking

No constitution violations. The plan follows all existing patterns from
Milestone 1.
