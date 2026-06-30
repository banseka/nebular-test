# Implementation Plan: Docs & Deploy

**Branch**: `009-docs-deploy` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/009-docs-deploy/spec.md`

## Summary

Create final handoff documentation for the Nebula app: a complete README for local setup and routes, AI_USAGE.md for build provenance and validation history, PRODUCT_NOTES.md for product decisions and launch thinking, and seed/deployment verification notes. The technical approach is documentation-first: inspect the actual code, scripts, seed data, and QA history, then write docs that match reality instead of reusing case-study assumptions.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20.x recommended for local development

**Primary Dependencies**: Next.js 14 App Router, React 18, Tailwind CSS, Prisma ORM, next-auth, zod, bcryptjs, Vitest

**Storage**: PostgreSQL via Prisma; local setup may use Docker-hosted Postgres

**Testing**: Vitest, Next lint, Next production build, Prisma validation, optional Vitest coverage

**Target Platform**: Web application running locally and optionally on Vercel

**Project Type**: Full-stack Next.js web application with server components, server actions, and Prisma-backed domain functions

**Performance Goals**: Documentation setup flow should let a new developer reach a seeded local app in one pass; seed and verification commands should complete at local development scale

**Constraints**: No new product features, no schema changes expected, documentation must match the currently implemented routes/scripts/seed data, production deployment is optional and must be stated as unverified if skipped

**Scale/Scope**: Three root documentation files, seed command verification, optional deployment verification, and existing app artifacts across Milestones 1-8

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Stack remains Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM + PostgreSQL; documentation reflects this without changing the platform.
- No new mutations are introduced; existing Server Actions and API routes are only documented.
- Credential-based sessions and the three roles (STUDENT, COACH, ADMIN) are documented as implemented.
- Public signup and admin-only privileged account creation are documented as implemented; no role behavior is changed.
- Protected actions and server-side authorization are documented as critical validation areas.
- No new zod validation requirements are introduced; existing validation is referenced.
- Existing data/server-layer invariants are documented, especially session scheduling and enrollment constraints.
- Existing Vitest coverage and milestone QA are documented and re-run as validation.
- The design keeps the codebase small: root docs plus feature planning artifacts only.

## Project Structure

### Documentation (this feature)

```text
specs/009-docs-deploy/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   `-- documentation-contract.md
`-- tasks.md
```

### Source Code (repository root)

```text
README.md               # Rewrite with accurate setup, scripts, env vars, seed, route map
AI_USAGE.md             # New build provenance and validation history
PRODUCT_NOTES.md        # New product decisions, scope, metrics, architecture notes
.env.example            # Existing source of required local env vars
package.json            # Existing scripts for install/test/lint/build/prisma/seed
prisma/
|-- schema.prisma        # Existing data model
`-- seed.ts             # Existing representative seed script
src/app/                # Existing implemented route source of truth
tests/                  # Existing Vitest validation suite
.gstack/qa-reports/     # Existing QA evidence to summarize, not product source code
```

**Structure Decision**: Use the existing single Next.js project structure. This milestone adds or updates documentation files at the repository root and planning artifacts under `specs/009-docs-deploy/`; it should not add new app routes, domain services, or database schema.

## Complexity Tracking

No constitution violations.

## Phase 0: Research

Research confirms the documentation should be generated from actual project artifacts: `package.json`, `.env.example`, `prisma/seed.ts`, `src/app`, tests, and QA reports. No unresolved technical clarifications remain.

## Phase 1: Design & Contracts

- Data model artifact: [data-model.md](./data-model.md)
- Documentation contract: [contracts/documentation-contract.md](./contracts/documentation-contract.md)
- Validation guide: [quickstart.md](./quickstart.md)

## Post-Design Constitution Check

- PASS: Documentation-only scope preserves the existing stack and does not introduce new behavior.
- PASS: Route and seed documentation are grounded in actual source files.
- PASS: QA and test validation remain explicit, including authorization boundaries, session invariants, and concurrent enrollment.
