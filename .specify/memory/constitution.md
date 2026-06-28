<!--
Sync Impact Report
Version change: template -> 1.0.0
Modified principles:
- Principle 1 placeholder -> I. Full-Stack TypeScript Platform
- Principle 2 placeholder -> II. Server-Side Authorization
- Principle 3 placeholder -> III. Data-Layer Business Rules
- Principle 4 placeholder -> IV. Validated Mutations
- Principle 5 placeholder -> V. Focused Automated Tests
Added sections:
- Platform Boundaries
- Delivery Workflow
Removed sections:
- None
Templates requiring updates:
- updated: .specify/templates/plan-template.md
- updated: .specify/templates/spec-template.md
- updated: .specify/templates/tasks-template.md
- not present: .specify/templates/commands/*.md
Follow-up TODOs:
- None
-->
# Nebula Job Immersion Platform Constitution

## Core Principles

### I. Full-Stack TypeScript Platform
Nebula's Job Immersion Program platform MUST be built as a full-stack TypeScript
web application using Next.js App Router, Tailwind CSS, Prisma ORM, and
PostgreSQL. Mutations MUST use Server Actions by default, with API routes used
only when Server Actions do not fit the request shape, integration boundary, or
runtime requirement.

Rationale: A single coherent TypeScript stack keeps the codebase small,
reviewable, and consistent across UI, validation, authorization, and persistence.

### II. Server-Side Authorization
Authentication MUST use credential-based sessions with exactly three roles:
STUDENT, COACH, and ADMIN. Public signup MUST create only STUDENT accounts,
and the signup role MUST be assigned server-side without trusting client input.
COACH and ADMIN accounts MUST be created only by an authenticated ADMIN.
Every role-gated action MUST verify authorization on the server before reading
or mutating protected data.

Rationale: Hiding controls in the UI is not security. Authorization must live at
the boundary where data is accessed or changed.

### III. Data-Layer Business Rules
Program and cohort invariants MUST be enforced in server/data-layer logic, not
only through client validation. Cohort capacity MUST be between 1 and 20.
Session count MUST match the program's sessionsCount. Session dates MUST fall
within the cohort start and end dates. Enrollment MUST reject duplicates and MUST
reject attempts to enroll in a full cohort.

Rationale: Business rules define the integrity of the platform and must remain
true across Server Actions, API routes, tests, seed scripts, and future clients.

### IV. Validated Mutations
Every mutation entry point MUST validate input with zod before applying business
logic or persistence. Validation schemas MUST be owned near the mutation or
shared domain logic they protect, and server code MUST ignore or override any
client-supplied fields that violate role, ownership, or invariant rules.

Rationale: Consistent validation provides predictable errors and prevents
privilege or integrity decisions from depending on untrusted input.

### V. Focused Automated Tests
Vitest tests MUST cover authorization rules and business-rule logic for every
feature that can create, update, delete, enroll, schedule, or administer users,
programs, cohorts, sessions, or enrollments. Tests SHOULD stay focused on domain
behavior and permission boundaries before broad UI coverage is added.

Rationale: The highest-risk failures are silent privilege escalation and broken
program integrity, so automated tests must pin those behaviors down first.

## Platform Boundaries

The source of truth for data access MUST be Prisma models and server-side domain
functions. UI components MAY improve usability with client-side checks, but those
checks are advisory only. The application MUST prefer a smaller, clean, coherent
implementation over broad abstractions, duplicated validation, or speculative
infrastructure.

The project MUST avoid public flows that can create privileged users, bypass
capacity checks, bypass session scheduling rules, or enroll a student twice.
Any feature that introduces a new mutation surface MUST document whether it is a
Server Action or API route and why that boundary is appropriate.

## Delivery Workflow

Plans and tasks MUST include the required stack, data model impact, mutation
validation strategy, authorization checks, and Vitest coverage for relevant
business rules. Feature work MUST pass the Constitution Check before design work
continues and again before implementation tasks are generated.

Implementation SHOULD be delivered in small independently testable user-story
slices. Each slice that changes protected data MUST include server-side zod
validation, server-side authorization, data-layer invariant enforcement, and
automated tests for the affected rules.

## Governance

This constitution supersedes conflicting project guidance, templates, generated
plans, and implementation preferences. Amendments require an explicit update to
this file, a Sync Impact Report, and review of dependent Spec Kit templates for
alignment.

Versioning follows semantic versioning. MAJOR changes remove or redefine
governance rules or core principles. MINOR changes add principles, sections, or
material new requirements. PATCH changes clarify wording without changing
obligations.

All plans, specs, and task lists MUST verify compliance with this constitution.
Any intentional violation MUST be recorded in the plan's Complexity Tracking
section with the reason and the simpler alternative that was rejected.

**Version**: 1.0.0 | **Ratified**: 2026-06-28 | **Last Amended**: 2026-06-28
