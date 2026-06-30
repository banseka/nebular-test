# Data Model: Explorations

**Date**: 2026-06-29
**Feature**: 007-explorations

## Entities

### Exploration (existing — no schema changes)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | String (cuid) | Yes | Primary key |
| title | String | Yes | Non-empty |
| description | String | Yes | Non-empty |
| dueDate | DateTime? | No | Must be >= now at creation time |
| programId | String? | No | FK to Program — exactly one of programId/sessionId |
| sessionId | String? | No | FK to Session — exactly one of programId/sessionId |
| submissions | ExplorationSubmission[] | — | Cascade delete |

**Relationships**:
- `programId` → `Program.id` (onDelete: Cascade)
- `sessionId` → `Session.id` (onDelete: Cascade)

**Indexes**: `[programId]`, `[sessionId]`

**Constraints**:
- Exactly one of `programId` or `sessionId` must be set (not both, not neither)
- `dueDate` must be >= now at creation time

### ExplorationSubmission (existing — no schema changes)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | String (cuid) | Yes | Primary key |
| explorationId | String | Yes | FK to Exploration |
| studentId | String | Yes | FK to User (role: STUDENT) |
| responseText | String | Yes | Max 5000 chars |
| feedback | String? | No | Coach feedback, max 2000 chars |
| submittedAt | DateTime | Yes | Defaults to now() |

**Relationships**:
- `explorationId` → `Exploration.id` (onDelete: Cascade)
- `studentId` → `User.id` (onDelete: Cascade)

**Unique Constraint**: `(explorationId, studentId)` — resubmitting updates, not duplicating

**Indexes**: `[studentId]`

## Invariants

1. **Exactly one FK**: Exploration must have exactly one of `programId` or `sessionId` — not both, not neither.
2. **Due date future**: `dueDate` must be >= now at creation time (if provided).
3. **Upsert on resubmit**: Submitting to the same exploration updates the existing submission — no duplicates.
4. **Coach ownership**: Coach must own the referenced program (via `program.coachId`) before creating, viewing submissions, or adding feedback.
5. **Student enrollment**: Student must be enrolled in the relevant cohort to view exploration details.
6. **404 for unenrolled**: Unenrolled students get 404 (not 403) to prevent leaking resource existence.

## Migration Impact

**None** — both models already exist in the Prisma schema. No schema changes required.
