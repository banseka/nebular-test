# UI Contract: Explorations Server Actions

**Date**: 2026-06-29
**Feature**: 007-explorations

## Server Actions

### createExploration

**Input**:
```typescript
{
  title: string;           // Required, non-empty
  description: string;     // Required, non-empty
  dueDate?: string;        // Optional ISO date string, must be >= now
  programId?: string;      // Optional — exactly one of programId/sessionId
  sessionId?: string;      // Optional — exactly one of programId/sessionId
}
```

**Output**: `Exploration` object

**Errors**:
- `ValidationDomainError` — invalid input (both FKs set, neither set, past due date, empty title/description)
- `AuthorizationError` — coach does not own the referenced program/session
- `InvariantError` — unexpected invariant violation

**Authorization**: COACH role required. Coach must own the referenced program or session.

### getExplorationSubmissions

**Input**: `explorationId: string`

**Output**: Array of `ExplorationSubmission` with `student.name`

**Errors**:
- `AuthorizationError` — coach does not own the exploration
- `InvariantError` — exploration not found

**Authorization**: COACH role required. Coach must own the exploration.

### addFeedback

**Input**:
```typescript
{
  submissionId: string;    // Required
  feedback: string;        // Required, non-empty, max 2000 chars
}
```

**Output**: Updated `ExplorationSubmission`

**Errors**:
- `AuthorizationError` — coach does not own the exploration
- `ValidationDomainError` — invalid input (empty feedback, too long)
- `InvariantError` — submission not found

**Authorization**: COACH role required. Coach must own the exploration.

### getStudentExplorations

**Input**: `programId?: string` | `sessionId?: string`

**Output**: Array of `Exploration` (filtered by enrollment)

**Errors**: None (returns empty array if not enrolled)

**Authorization**: STUDENT role required. Must be enrolled in relevant cohort.

### submitExploration

**Input**:
```typescript
{
  explorationId: string;   // Required
  responseText: string;    // Required, non-empty, max 5000 chars
}
```

**Output**: `ExplorationSubmission` (created or updated)

**Errors**:
- `AuthorizationError` — student not enrolled in relevant cohort
- `ValidationDomainError` — invalid input (empty response, too long)
- `InvariantError` — exploration not found

**Authorization**: STUDENT role required. Must be enrolled in relevant cohort.

### getStudentSubmission

**Input**: `explorationId: string`

**Output**: `ExplorationSubmission` | null

**Errors**: None (returns null if no submission)

**Authorization**: STUDENT role required. Must own the submission.

## Error Response Format

All errors return structured JSON:
```typescript
{
  error: string;    // Human-readable error message
  code: string;     // Error code (e.g., "VALIDATION_ERROR", "UNAUTHORIZED")
}
```
