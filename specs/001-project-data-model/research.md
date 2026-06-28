# Research: Project Data Model

## Decision: Use a single Next.js App Router application

**Rationale**: The constitution requires a full-stack TypeScript web app and
prefers a smaller coherent codebase. A single App Router app keeps UI, Server
Actions, domain rules, validation, and Prisma access in one project without a
separate backend service.

**Alternatives considered**:
- Separate backend and frontend apps: rejected as unnecessary for Milestone 0
  and likely to add setup friction.
- API-only service first: rejected because the target platform is a web app and
  future mutations should default to Server Actions.

## Decision: Use Prisma migrations as the schema source of truth

**Rationale**: Prisma provides typed database access, migration history, enum
definitions, defaults, unique constraints, and seed integration that match the
requested PostgreSQL data model.

**Alternatives considered**:
- Handwritten SQL only: rejected because it would split type generation and
  schema ownership from application code.
- In-memory seed fixtures only: rejected because done criteria require migrated
  and populated development database state.

## Decision: Enforce business rules in domain helpers plus database constraints

**Rationale**: Some invariants are structural and belong in the database
schema, such as unique email and unique enrollment pairs. Cross-record rules
like "session count matches program sessionsCount" and "do not enroll in a full
cohort" need server/domain checks close to persistence and covered by tests.

**Alternatives considered**:
- Client-only validation: rejected by the constitution.
- Database triggers for all rules: rejected for Milestone 0 because it increases
  complexity and reduces portability of tests. Use Prisma/domain logic first,
  with database constraints for simple integrity rules.

## Decision: Use zod schemas for mutation input validation

**Rationale**: The constitution requires zod on every mutation. Defining schemas
near domain helpers gives future Server Actions and API routes the same input
contracts without duplicating validation logic.

**Alternatives considered**:
- Inline validation in Server Actions only: rejected because Milestone 0 needs
  reusable data-layer/business-rule validation for later milestones.

## Decision: Hash seed passwords with a bcrypt-compatible library

**Rationale**: Seeded users must share a known development password while
storing only protected password values. A bcrypt-compatible hash is familiar,
portable, and adequate for credential-based development sessions.

**Alternatives considered**:
- Plain text dev passwords: rejected as unsafe and contrary to the spec.
- External authentication provider: rejected as outside Milestone 0 and contrary
  to credential-based sessions.

## Decision: Include ExplorationSubmission schema but not seeded submissions

**Rationale**: The data model names ExplorationSubmission as optional/stretch.
Including the table now keeps relationships complete for future exploration
work, while deferring sample submissions avoids expanding the required seed
dataset beyond the milestone's done criteria.

**Alternatives considered**:
- Defer the table entirely: rejected because the entity is already part of the
  requested model and cheap to represent now.
- Seed sample submissions: rejected because it is not required to validate the
  Milestone 0 baseline.
