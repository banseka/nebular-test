# Implementation Plan: Visual Design System Implementation

**Branch**: `[010-visual-design-system]` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/010-visual-design-system/spec.md`

## Summary

Milestone 10 first diagnoses whether Tailwind/global styling is actually applied, then implements the visual design system from `DESIGN_SYSTEM.md` across existing Milestone 1-9 surfaces. The approach is to repair the styling pipeline only if diagnostics prove it is broken; otherwise, treat the issue as unstyled page/component content and introduce shared design primitives, a tokenized theme, a role-aware authenticated shell, and one reusable SessionRail component used by student, coach, and public program schedule views.

This milestone is explicitly visual and structural. It does not add business logic, routes, schema changes, role permissions, enrollment rules, cohort rules, or exploration rules.

## Technical Context

**Language/Version**: TypeScript 5.7.2, React 18.3.1, Next.js 14.2.x App Router

**Primary Dependencies**: Tailwind CSS 3.4.17, PostCSS, Autoprefixer, next-auth, Prisma Client, zod, Vitest

**Storage**: PostgreSQL through Prisma remains unchanged; no schema or migration work

**Testing**: Vitest, Next lint, Next production build, Prisma validate, browser/DOM visual inspection for desktop and mobile pages

**Target Platform**: Authenticated web application rendered by Next.js App Router

**Project Type**: Full-stack web application with server-rendered pages, Server Actions, and shared React components

**Performance Goals**: Visual shell and SessionRail should render within normal page loads without introducing extra client-side data fetches or duplicate schedule queries

**Constraints**:

- Diagnose Tailwind/global styling before page redesign.
- Use only the approved color tokens from `DESIGN_SYSTEM.md`.
- Keep Fraunces for page-level/program-level headings only, body/form content in Inter or IBM Plex Sans, and date/order/id/count data in IBM Plex Mono.
- Use one shared SessionRail component and one shared schedule data shape/query path.
- Do not create new routes for missing requested paths; style existing equivalent surfaces and document mismatches.
- Do not change business logic, schema, authorization, validation, or domain invariants.

**Scale/Scope**: Existing routes and surfaces under `src/app`, shared components under `src/components`, styling configuration in `tailwind.config.ts` and `src/app/globals.css`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM + PostgreSQL; no stack deviation.
- Mutations are unchanged; this feature does not introduce new mutation boundaries.
- Credential-based STUDENT, COACH, and ADMIN roles remain unchanged.
- Public signup and privileged account rules remain unchanged.
- Protected data access remains server-side; visual navigation does not replace authorization.
- zod validation remains unchanged; no mutation input changes are planned.
- Data/server-layer cohort, session, and enrollment invariants remain unchanged.
- Existing Vitest authorization and business-rule coverage remains the regression guard; this feature adds visual/import/build validation rather than new business-rule tests.
- The design keeps the codebase small by centralizing tokens, shell layout, and SessionRail instead of duplicating styling per page.

**Initial Gate Result**: PASS. No constitution violations.

## Project Structure

### Documentation (this feature)

```text
specs/010-visual-design-system/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   `-- ui-contract.md
|-- checklists/
|   `-- requirements.md
`-- tasks.md
```

### Source Code (repository root)

```text
src/
|-- app/
|   |-- globals.css
|   |-- layout.tsx
|   |-- auth/
|   |-- programs/
|   |-- my-programs/
|   |-- coach/
|   `-- admin/
|-- components/
|   |-- nav/
|   |-- ui/
|   `-- schedule/
|-- lib/
|   |-- domain/
|   `-- utils.ts
tailwind.config.ts
postcss.config.mjs
DESIGN_SYSTEM.md
```

**Structure Decision**: Keep the existing Next.js App Router structure. Add or update shared visual components under `src/components`, keep route files under `src/app`, keep domain queries under `src/lib/domain`, and keep token configuration centralized in Tailwind/global styles.

## Complexity Tracking

No constitution violations or intentional complexity exceptions.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|

## Phase 0: Research

Research decisions are captured in [research.md](./research.md).

## Phase 1: Design & Contracts

Design artifacts:

- [data-model.md](./data-model.md)
- [contracts/ui-contract.md](./contracts/ui-contract.md)
- [quickstart.md](./quickstart.md)

## Post-Design Constitution Check

- No new database entities or migrations are introduced.
- No route expansion is introduced.
- Server-side authorization remains required and unchanged.
- Existing business-rule tests remain applicable.
- Visual components are centralized where reuse is required.

**Post-Design Gate Result**: PASS. No constitution violations.
