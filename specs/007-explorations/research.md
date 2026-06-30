# Research: Explorations

**Date**: 2026-06-29
**Feature**: 007-explorations

## R1: "Exactly One FK" Validation Pattern

**Decision**: Add a second superRefine check to `explorationSchema` that rejects when both `programId` and `sessionId` are set.

**Rationale**: The existing schema already checks "at least one FK" via superRefine. Adding a "not both" check is a one-line addition. Domain-level invariant check is unnecessary since zod validation runs before domain logic.

**Alternatives considered**:
- Domain-level invariant only: Rejected — violates Principle IV (validated mutations).
- Separate schemas for program-linked vs session-linked explorations: Rejected — overcomplicates the API surface.

## R2: Coach Ownership Derivation

**Decision**: Ownership check follows the relationship chain:
- For `programId`: `program.coachId === session.user.id`
- For `sessionId`: `session → cohort → program.coachId === session.user.id`

**Rationale**: No `coachId` field on Exploration. Ownership is derived through the program/session relationship. This matches the existing `requireProgramOwner` and `requireCohortOwner` patterns.

**Implementation**:
- `requireExplorationOwner(explorationId, userId)`: Loads exploration with program/session → cohort → program, verifies program.coachId === userId
- `requireExplorationForStudent(explorationId, studentId)`: For student access, checks enrollment in relevant cohort

## R3: Student Enrollment Check

**Decision**: Student visibility requires enrollment in the cohort that the exploration's linked program or session belongs to.

**Rationale**: FR-009 and FR-010 require enrollment checks. FR-011 requires 404 for unenrolled students.

**Implementation**:
- For program-linked explorations: Check `enrollment` where `cohort.programId === exploration.programId`
- For session-linked explorations: Check `enrollment` where `cohort.id === session.cohortId`
- Return 404 (not 403) for unenrolled students

## R4: Upsert Pattern for Resubmission

**Decision**: Use Prisma's `upsert` with the unique constraint on `(explorationId, studentId)`.

**Rationale**: The schema has `@@unique([explorationId, studentId])`. Resubmitting updates the existing submission — no duplicates. Prisma's `upsert` handles this atomically.

**Implementation**:
```typescript
prisma.explorationSubmission.upsert({
  where: { explorationId_studentId: { explorationId, studentId } },
  create: { explorationId, studentId, responseText },
  update: { responseText, submittedAt: new Date() },
})
```

## R5: Audit Logging

**Decision**: Add new `AuthAction` enum values for exploration mutations.

**Rationale**: Existing pattern logs auth events for all mutations (PROGRAM_CREATED, COHORT_CREATED, etc.). New actions needed for explorations.

**New enum values**:
- `EXPLORATION_CREATED`
- `EXPLORATION_SUBMITTED`
- `FEEDBACK_ADDED`

**Note**: Adding enum values to Prisma schema requires a migration. However, the `AuditLog` table uses `AuthAction` enum, so new values must be added to the schema. This is a schema change but is additive-only and non-breaking.

## R6: Due Date Validation

**Decision**: Validate `dueDate >= now` at creation time using zod.

**Rationale**: Clarification from spec session — reject past due dates. This is a simple zod refinement.

**Implementation**:
```typescript
dueDate: z.coerce.date().optional().refine(
  (date) => !date || date >= new Date(),
  "dueDate must be in the future"
)
```

## R7: Text Max Length Validation

**Decision**: Add zod `.max()` constraints to response text and feedback.

**Rationale**: Clarification from spec session — responses: 5000 chars, feedback: 2000 chars.

**Implementation**:
- `responseText`: `nonEmptyString.max(5000, "Response must be 5000 characters or fewer")`
- `feedback`: `z.string().trim().max(2000, "Feedback must be 2000 characters or fewer").optional()`
