# Implementation Plan: Polish Pass

**Branch**: `008-polish-pass` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/008-polish-pass/spec.md`

## Summary

Polish pass across all existing pages: add loading states (Suspense/loading.tsx), shared EmptyState component, role-based top navigation, styled auth pages, error boundaries (error.tsx/not-found.tsx), inline form validation errors, and explicit business-rule test coverage for every rule from Milestones 1-7. No new data entities, no schema changes, no new business rules.

## Technical Context

**Language/Version**: TypeScript 5.x (Next.js App Router)

**Primary Dependencies**: Next.js 14+ (App Router, Server Components, Server Actions, Suspense), Tailwind CSS, Prisma ORM, next-auth

**Storage**: PostgreSQL (no schema changes)

**Testing**: Vitest (existing 7 test files, direct Prisma queries, no mocking)

**Target Platform**: Web (server-rendered)

**Project Type**: Web application (Next.js App Router)

**Performance Goals**: Loading state visible within 200ms of navigation (SC-001)

**Constraints**: No new business rules, no schema changes, Tailwind-only styling, Server Actions for mutations

**Scale/Scope**: ~15 existing pages, 3 roles, 7 existing test files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- ✅ Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM + PostgreSQL; no deviations.
- ✅ Mutations use Server Actions (no new mutation surfaces — polish only).
- ✅ Credential-based sessions cover exactly STUDENT, COACH, and ADMIN roles (no changes to auth).
- ✅ Public signup creates only STUDENT accounts; no changes to signup flow.
- ✅ Every protected action has server-side authorization (no changes to authorization).
- ✅ zod validation already in place for all mutations (FR-009/FR-012 confirm existing behavior).
- ✅ Data/server-layer logic already enforces all business invariants (FR-010 confirms test coverage).
- ✅ Vitest coverage planned for all business rules from Milestones 1-7.
- ✅ Design keeps codebase small and coherent — shared components, deduplicated helpers.

## Project Structure

### Documentation (this feature)

```text
specs/008-polish-pass/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (no new entities — documents existing)
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (UI state contracts)
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx                    # Root layout — add nav bar
│   ├── error.tsx                     # NEW: root error boundary
│   ├── not-found.tsx                 # NEW: custom 404 page
│   ├── auth/
│   │   ├── signin/page.tsx           # RESTYLE: centered card layout
│   │   └── signup/page.tsx           # RESTYLE: centered card layout
│   ├── programs/
│   │   ├── page.tsx                  # ADD: Suspense/loading.tsx
│   │   └── [id]/page.tsx             # ADD: Suspense/loading.tsx
│   ├── my-programs/page.tsx          # ADD: Suspense/loading.tsx
│   ├── admin/
│   │   ├── layout.tsx                # UNCHANGED (role guard only)
│   │   ├── page.tsx                  # ADD: Suspense/loading.tsx
│   │   └── coaches/page.tsx          # REPLACE: Prisma → domain function
│   ├── coach/
│   │   ├── programs/page.tsx         # ADD: Suspense/loading.tsx
│   │   └── explorations/page.tsx     # ADD: Suspense/loading.tsx
│   └── (loading.tsx files)           # NEW: one per data-fetching route
├── components/
│   ├── ui/
│   │   ├── EmptyState.tsx            # NEW: shared empty state component
│   │   ├── LoadingSkeleton.tsx       # NEW: shared loading skeleton
│   │   └── InlineError.tsx           # NEW: shared inline error display
│   └── nav/
│       └── NavBar.tsx                # NEW: role-based top navigation
├── lib/
│   └── utils.ts                      # ADD: shared formatEnum() (deduplicated)
└── (existing files unchanged)

tests/
├── authorization.test.ts             # ADD: missing role-forgery tests
├── business-rules.test.ts            # ADD: missing concurrent enrollment test
├── explorations.test.ts              # ADD: exploration ownership tests
└── (existing tests unchanged)
```

**Structure Decision**: Same project structure. New components go under `src/components/ui/` and `src/components/nav/`. No new directories or structural changes.

## Complexity Tracking

No constitution violations. This is a polish pass — all changes align with existing patterns and principles.
