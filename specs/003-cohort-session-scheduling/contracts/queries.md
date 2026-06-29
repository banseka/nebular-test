# Query Contracts: Cohort & Session Scheduling

## getProgramCohorts

**File**: `src/lib/domain/cohorts.ts`

**Input**: programId: string

**Authorization**: Caller must own parent program (checked in Server Action/page)

**Returns**: Array of `{ id, startDate, endDate, maxParticipants, status, _count: { sessions } }`

**Used by**: `/coach/programs/[id]` page (cohort list).

## getCohortById

**File**: `src/lib/domain/cohorts.ts`

**Input**: cohortId: string

**Returns**: Full Cohort object with all sessions (ordered by `order`), or null if not found.

**Authorization**: No built-in filter; caller must check ownership of parent program.

**Used by**: `/coach/cohorts/[id]/edit` page.

## requireCohortOwner

**File**: `src/lib/domain/cohorts.ts`

**Input**: cohortId: string, userId: string

**Behavior**: Fetches cohort, resolves parent program, throws `AuthorizationError`
if `program.coachId !== userId` or cohort/program not found.

**Returns**: The resolved cohort with its parent program.

**Used by**: All cohort/session mutation Server Actions.
