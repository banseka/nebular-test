# Implementation Plan: Project Data Model

**Branch**: `` | **Date**: 2026-06-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-project-data-model/spec.md`

## Summary

Scaffold Nebula's Milestone 0 foundation as a single Next.js App Router
TypeScript application with Tailwind CSS, Prisma ORM, and PostgreSQL. Define the
core Job Immersion Program data model, enforce role and domain invariants in
server/domain code, and provide a deterministic development seed dataset that
creates admin, coach, student, program, cohort, session, exploration, and
enrollment records.

## Technical Context

**Language/Version**: TypeScript on Node.js 20 LTS

**Primary Dependencies**: Next.js App Router, React, Tailwind CSS, Prisma ORM,
PostgreSQL driver, zod, bcrypt-compatible password hashing, Vitest

**Storage**: PostgreSQL via Prisma migrations

**Testing**: Vitest for domain/business-rule and authorization tests; Prisma
CLI validation for schema/migration checks

**Target Platform**: Web application for local development and future hosted
deployment

**Project Type**: Single full-stack web application

**Performance Goals**: Local schema migration and seed should complete in under
60 seconds on a typical developer machine; seeded data should support immediate
role-based manual inspection

**Constraints**: Public signup must never create privileged users; all protected
mutations must authorize server-side; zod validates mutation inputs; domain
helpers enforce capacity, session-count, date-range, duplicate-enrollment, and
full-cohort rules

**Scale/Scope**: Milestone 0 only; schema, seed data, and rule tests for 7 core
entities and one optional-in-original but now included submission entity

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM +
  PostgreSQL; deviations are documented in Complexity Tracking.
  - Status: PASS. The plan uses the constitution stack.
- Mutations use Server Actions unless an API route is explicitly justified.
  - Status: PASS. Milestone 0 has no user-facing mutation routes yet; domain
    helpers will be callable by future Server Actions.
- Credential-based sessions cover exactly STUDENT, COACH, and ADMIN roles.
  - Status: PASS. Role enum is limited to STUDENT, COACH, ADMIN and seed data
    includes all three roles.
- Public signup creates only STUDENT accounts; COACH and ADMIN creation is
  ADMIN-only, and role input from clients is never trusted.
  - Status: PASS. Auth helpers and tests will establish server-side role
    creation rules even before UI signup exists.
- Every protected action has server-side authorization, not only UI gating.
  - Status: PASS. Authorization helpers are planned for admin-only privileged
    account creation and protected domain mutations.
- zod validation is planned for every mutation entry point.
  - Status: PASS. Mutation schemas are planned under `src/lib/validation/`.
- Data/server-layer logic enforces cohort capacity 1-20, session count matching
  sessionsCount, session dates within cohort bounds, duplicate enrollment
  prevention, and full-cohort enrollment rejection where relevant.
  - Status: PASS. Domain services and Vitest tests target these invariants.
- Vitest coverage is planned for authorization and business-rule logic touched
  by the feature.
  - Status: PASS. Tests are planned for role creation, capacities, sessions,
    duplicate enrollment, full cohorts, and seed integrity.
- The design keeps the codebase small and coherent, avoiding speculative
  abstractions.
  - Status: PASS. Single app, Prisma schema, narrow domain helpers, no separate
    backend/frontend projects.

## Project Structure

### Documentation (this feature)

```text
specs/001-project-data-model/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- domain-rules.md
|   `-- seed-data.md
`-- tasks.md
```

### Source Code (repository root)

```text
src/
|-- app/
|   |-- layout.tsx
|   `-- page.tsx
|-- lib/
|   |-- auth/
|   |   `-- roles.ts
|   |-- db/
|   |   `-- prisma.ts
|   |-- domain/
|   |   |-- cohorts.ts
|   |   |-- enrollments.ts
|   |   |-- programs.ts
|   |   `-- sessions.ts
|   `-- validation/
|       |-- cohorts.ts
|       |-- enrollments.ts
|       |-- programs.ts
|       `-- users.ts
prisma/
|-- schema.prisma
`-- seed.ts
tests/
|-- authorization.test.ts
|-- business-rules.test.ts
`-- seed-data.test.ts
```

**Structure Decision**: Use one Next.js App Router project at the repository
root. Keep Prisma schema and seed files under `prisma/`, reusable domain logic
under `src/lib/domain/`, zod schemas under `src/lib/validation/`, and focused
Vitest suites under `tests/`.

## Phase 0: Research

Research decisions are captured in [research.md](./research.md). All technical
context choices are resolved.

## Phase 1: Design & Contracts

- Data model: [data-model.md](./data-model.md)
- Domain rule contract: [contracts/domain-rules.md](./contracts/domain-rules.md)
- Seed data contract: [contracts/seed-data.md](./contracts/seed-data.md)
- Validation guide: [quickstart.md](./quickstart.md)

## Post-Design Constitution Check

- Stack remains aligned with Next.js App Router, TypeScript, Tailwind CSS,
  Prisma ORM, and PostgreSQL.
- Domain contracts explicitly cover the required server/data-layer invariants.
- Seed contract satisfies the requested populated development database.
- Vitest coverage is included for authorization and business-rule logic.
- No constitution violations require Complexity Tracking entries.

## Complexity Tracking

No constitution violations.
