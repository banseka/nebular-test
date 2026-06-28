# Query Contracts: Coach Program CRUD

## getCoachPrograms

**File**: `src/lib/domain/programs.ts`

**Input**: coachId: string

**Authorization**: Caller must match coachId (checked in Server Action/page).

**Returns**: Array of `{ id, title, domain, status, _count: { cohorts } }`

**Used by**: `/coach/programs` page.

## getProgramById

**File**: `src/lib/domain/programs.ts`

**Input**: programId: string

**Authorization**: No built-in filter; caller must check ownership.

**Returns**: Full Program object with all fields, or null if not found.

**Used by**: `/coach/programs/[id]` page (edit form).

## getPublishedPrograms

**File**: `src/lib/domain/programs.ts`

**Input**: None (filters by status only)

**Authorization**: None (public/student-facing; returns only PUBLISHED)

**Returns**: Array of programs with `status === PUBLISHED`.

**Used by**: Future student-facing pages. This is the ONLY allowed query for
student-facing program listing.

## requireProgramOwner

**File**: `src/lib/domain/programs.ts`

**Input**: programId: string, userId: string

**Behavior**: Fetches program by id; throws `AuthorizationError` if
`program.coachId !== userId` or program not found.

**Used by**: All program mutation Server Actions before performing writes.
