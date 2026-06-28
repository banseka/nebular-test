# Implementation Plan: Milestone 1 — Authentication & User Management

**Branch**: `001-auth-user-management` | **Date**: 2026-06-28 | **Spec**: specs/001-auth-user-management/spec.md

**Input**: Feature specification from `specs/001-auth-user-management/spec.md`

## Summary

Add credential-based authentication with three roles (STUDENT, COACH, ADMIN) using NextAuth.js with database sessions. Public signup creates only STUDENT accounts (role hardcoded server-side). COACH and ADMIN accounts are created exclusively by authenticated admins via /admin/coaches/new. Route-level middleware enforces role-based access.

## Technical Context

**Language/Version**: TypeScript 5.7, Next.js 14.2

**Primary Dependencies**: next-auth@4 (Credentials provider), bcryptjs, zod, @prisma/client

**Storage**: PostgreSQL via Prisma ORM. Session model in database (NextAuth database strategy). AuditLog model for auth event tracking.

**Testing**: Vitest 2.x — focused on authorization rules and business-rule logic

**Target Platform**: Web (Next.js App Router, server-rendered)

**Project Type**: Web application (Next.js full-stack)

**Performance Goals**: Signin completes in under 2 seconds (password hash + DB lookup); middleware check in under 50ms

**Constraints**: <200ms p95 for auth Server Actions; sessions verified against DB on every protected request

**Scale/Scope**: Initial deployment (<100 concurrent users); 3 roles, 4 pages, 2 Server Actions, 1 middleware

## Constitution Check

**Pre-Design**: PASS

| Requirement | Status | Notes |
|-------------|--------|-------|
| Next.js App Router + TS + Tailwind + Prisma + PostgreSQL | ✅ | Existing stack matches |
| Mutations use Server Actions by default | ✅ | Signup and admin create use Server Actions; signin uses NextAuth Credentials provider (API route — justified by NextAuth requirement) |
| Credential-based sessions with STUDENT/COACH/ADMIN roles | ✅ | NextAuth Credentials provider with database sessions |
| Public signup creates only STUDENT; COACH/ADMIN is ADMIN-only | ✅ | Enforced in server action + domain logic (existing `roleForPublicSignup`) |
| Server-side auth on every protected action | ✅ | Middleware + Server Action guards + `requireAdmin` |
| zod validation on every mutation | ✅ | Existing `signupSchema` + new `adminCreateUserSchema` |
| Data-layer invariants enforced server-side | ✅ (~N/A) | Cohort invariants not affected by this feature |
| Vitest coverage for auth + business rules | ✅ | Expand existing `tests/authorization.test.ts` |
| Small/coherent codebase, no speculative abstractions | ✅ | Uses existing auth lib paths and patterns |

**Post-Design**: PASS — No constitution violations. NextAuth API route is the only deviation from the "Server Actions by default" rule, justified because NextAuth requires an API route handler and provides built-in session management that would be costly to replicate in a Server Action.

## Project Structure

### Documentation (this feature)

```text
specs/001-auth-user-management/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── server-actions.md
│   └── middleware.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts          # NEW — NextAuth handler
│   ├── auth/
│   │   ├── signin/
│   │   │   └── page.tsx             # NEW
│   │   └── signup/
│   │       ├── page.tsx             # NEW
│   │       └── actions.ts           # NEW — signup Server Action
│   ├── admin/
│   │   ├── page.tsx                 # NEW — admin landing
│   │   └── coaches/
│   │       ├── page.tsx             # NEW — list coaches
│   │       ├── new/
│   │       │   ├── page.tsx         # NEW — create coach form
│   │       │   └── actions.ts       # NEW — admin create Server Action
│   │       └── layout.tsx           # NEW — admin layout (gates role)
│   ├── coach/
│   │   └── programs/
│   │       └── page.tsx             # NEW — coach landing (stub)
│   ├── programs/
│   │   └── page.tsx                 # NEW — student landing (stub)
│   ├── my-programs/
│   │   └── page.tsx                 # NEW — student programs (stub)
│   ├── layout.tsx                   # EXISTING
│   ├── page.tsx                     # EXISTING — landing
│   └── globals.css                  # EXISTING
├── lib/
│   ├── auth/
│   │   ├── passwords.ts             # EXISTING — hash/verify
│   │   ├── roles.ts                 # EXISTING — requireRole/requireAdmin
│   │   └── nextauth.ts             # NEW — NextAuth config
│   ├── domain/
│   │   ├── users.ts                 # EXISTING — extend with createUser, audit log
│   │   ├── errors.ts               # EXISTING
│   │   ├── programs.ts             # EXISTING
│   │   ├── cohorts.ts              # EXISTING
│   │   ├── sessions.ts             # EXISTING
│   │   └── enrollments.ts          # EXISTING
│   ├── validation/
│   │   ├── users.ts                 # EXISTING — extend with adminCreateSchema
│   │   ├── common.ts               # EXISTING
│   │   ├── programs.ts             # EXISTING
│   │   ├── cohorts.ts              # EXISTING
│   │   ├── sessions.ts             # EXISTING
│   │   ├── enrollments.ts          # EXISTING
│   │   └── explorations.ts         # EXISTING
│   └── db/
│       └── prisma.ts                # EXISTING
├── middleware.ts                    # NEW — route guard middleware
prisma/
├── schema.prisma                    # EXISTING — add Session + AuditLog models
├── seed.ts                          # EXISTING — already has all 3 roles
└── migrations/                      # EXISTING
tests/
├── authorization.test.ts           # EXISTING — expand
└── ...                              # EXISTING
```

**Structure Decision**: Single-project Next.js App Router layout (`src/app/`) with collocated Server Actions, matching existing codebase convention. No separate backend/frontend split.

## Complexity Tracking

*No constitution violations — this section is intentionally empty.*
