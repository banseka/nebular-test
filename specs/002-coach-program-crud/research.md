# Research: Coach Program CRUD

## 1. Program Status State Machine

**Decision**: Model as a Prisma enum (`ProgramStatus`) with values `DRAFT`,
`PUBLISHED`, `ARCHIVED`. Validate transitions server-side in domain functions.

**Rationale**: Prisma enums map to PostgreSQL enums and provide type-safe
querying. Server-side transition validation ensures the state machine is
enforced regardless of client input. The validated transitions are:
- DRAFT → PUBLISHED (requires all fields complete)
- PUBLISHED → DRAFT (always allowed; coach pulls from student view to edit)
- PUBLISHED → ARCHIVED (always allowed; terminal state)

**Alternatives Considered**:
- String column with app-level enum: Loses DB-level type safety.
- State machine library (e.g., state-machine-js): Overkill for 3 states with
  simple transition rules.

## 2. Domain Enum Modeling

**Decision**: Prisma enums for `Domain` (7 values) and `Difficulty` (3 values).

**Rationale**: The domains are fixed and unlikely to change frequently. Prisma
enums provide type-safe querying and clear error messages from zod validation.

**Alternatives Considered**:
- Reference table in PostgreSQL: Would allow admin CRUD of domains in the
  future but adds unnecessary complexity for this milestone.

## 3. Ownership Enforcement

**Decision**: Every program query and mutation includes `coachId === session.user.id`
in the where clause or an explicit `requireProgramOwner` check. The coachId is
always set from the session on creation, never from client input.

**Rationale**: Follows the same pattern established in Milestone 1 where
`requireAdmin` checks the actor's role server-side. Consistent authorization
pattern across the codebase.

**Alternatives Considered**:
- Row-Level Security in PostgreSQL: Would require raw SQL outside Prisma's
  abstraction. Unnecessary for this scale.

## 4. Program CRUD with Server Actions

**Decision**: Four Server Actions (create, update, publish, archive) + one
server component (list page + published-only query function). Each action
validates input with zod, checks coach role + ownership, then performs DB
operation.

**Rationale**: Follows the constitution's default of Server Actions for
mutations. Consistent with the signup/signin pattern from Milestone 1.

**Alternatives Considered**:
- Single "upsert" action: Harder to reason about and test. Separate actions
  keep the state machine explicit.

## 5. Published-Only Query

**Decision**: A standalone function `getPublishedPrograms()` that adds
`where: { status: ProgramStatus.PUBLISHED }` and is the only way future
student-facing pages should query programs.

**Rationale**: Single source of truth for the published filter. If a future
feature needs to query unpublished programs (e.g., admin audit page), it would
use a different explicitly-named function. This prevents accidental data leakage.

## 6. Required Fields for DRAFT

**Decision**: All fields required at all statuses. The same zod schema is used
for both create and update.

**Rationale**: The clarifications confirmed this. Simpler validation logic and
no partial-state complexity.

**Alternatives Considered**:
- Relaxed schema for DRAFT: Adds complexity (conditional validation) with little
  UX benefit for a ~10-field form.

## 7. Audit Logging

**Decision**: Log program mutations (CREATE, UPDATE, PUBLISH, ARCHIVE) via the
existing `logAuthEvent` function. Extend the `AuthAction` enum with
`PROGRAM_CREATED`, `PROGRAM_UPDATED`, `PROGRAM_PUBLISHED`, `PROGRAM_ARCHIVED`.

**Rationale**: Consumes the AuditLog infrastructure built in Milestone 1.
Consistent observability for privileged actions.
