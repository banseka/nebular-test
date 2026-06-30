# Implementation Plan: Admin Dashboard

**Branch**: `006-admin-dashboard` | **Date**: 2026-06-29 | **Spec**: [specs/006-admin-dashboard/spec.md](spec.md)

**Input**: Feature specification from `/specs/006-admin-dashboard/spec.md`

## Summary

Admin dashboard showing 6 aggregate counts (total programs, published programs,
active cohorts, total enrollments, total students, total coaches), upcoming
sessions list (next 10), and latest enrollments list (last 10). All counts
via direct Prisma aggregate queries. Published-program count reuses existing
`buildPublishedProgramWhere`. No mutations, no new entities, no new auth logic.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 18+

**Primary Dependencies**: Next.js 14 App Router, React 18, Tailwind CSS, Prisma ORM 5.x

**Storage**: PostgreSQL (existing schema — no migrations needed)

**Testing**: Vitest (existing setup)

**Target Platform**: Web (server-rendered Next.js pages)

**Project Type**: Web application (Next.js App Router)

**Performance Goals**: Dashboard loads within 2 seconds with seed-scale data

**Constraints**: Read-only dashboard. No client-side fetching. No caching that shows stale data.

**Scale/Scope**: <50 programs, <20 cohorts, <100 enrollments (seed-scale)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- ✅ Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM + PostgreSQL. No deviations.
- ✅ No mutations — read-only dashboard. Server Actions not needed.
- ✅ Credential-based sessions with STUDENT, COACH, ADMIN roles. Existing layout guard handles authorization.
- ✅ No public signup or role creation involved.
- ✅ Authorization verified server-side via existing `src/app/admin/layout.tsx` guard.
- ✅ No mutations → no zod validation needed.
- ✅ No business invariants to enforce — dashboard reads existing data.
- ✅ Vitest coverage planned for domain function (aggregate query correctness).
- ✅ Small, coherent implementation — single domain function, single page update.

**No violations. Constitution trivially satisfied.**

## Project Structure

### Documentation (this feature)

```text
specs/006-admin-dashboard/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (UI contract)
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

```text
src/
├── lib/
│   └── domain/
│       └── dashboard.ts        # NEW: getAdminDashboardData()
├── app/
│   └── admin/
│       ├── layout.tsx          # EXISTING: ADMIN role guard (no changes)
│       └── page.tsx            # UPDATE: render dashboard with data
└── components/
    └── admin/
        ├── DashboardCounts.tsx  # NEW: 6 aggregate count cards
        ├── UpcomingSessions.tsx # NEW: upcoming sessions list
        └── LatestEnrollments.tsx# NEW: latest enrollments list

tests/
└── dashboard.test.ts           # NEW: aggregate query correctness tests
```

**Structure Decision**: Single project. Dashboard is a server component
page that calls a domain function. UI components are simple presentational
components. No new routes, no new API surfaces.

## Complexity Tracking

> No violations — nothing to track.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none) | — | — |
