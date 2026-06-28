# Server Action Contracts: Coach Program CRUD

## createProgram

**File**: `src/app/coach/programs/new/actions.ts`

**Input** (formData):
- title: string (1-200 chars)
- description: string (1-2000 chars)
- domain: Domain enum
- targetAudience: string (1-500 chars)
- difficulty: Difficulty enum
- sessionsCount: number (2-4)
- recommendedCohortSize: number (int, default 3)
- maxCohortSize: number (int, 1-20, >= recommendedCohortSize)
- learningOutcomes: string[] (min 1 item)

**coachId** is always set from the session, never from formData.

**Validation**: `createProgramSchema` zod schema (all fields required).

**Authorization**: Coach role required (session user has role COACH).

**Returns**: `{ ok: true, program: { id, title, status } }` | `{ ok: false, error: string }`

**On success**: Redirect to `/coach/programs`.

## updateProgram

**File**: `src/app/coach/programs/[id]/actions.ts`

**Input** (formData):
- All fields from createProgram except coachId and status
- status: ProgramStatus (optional — if present, triggers explicit status change)

**Authorization**: Coach role + ownership (program.coachId === session.user.id).

**Validation**: `updateProgramSchema` zod schema (all required fields same as create).

**Special cases**:
- If sessionsCount changes and cohorts exist, include `cohortWarning: true` in
  the response to signal the warning should be displayed.

**Returns**: `{ ok: true }` | `{ ok: false, error: string, cohortWarning?: boolean }`

## publishProgram

**File**: `src/app/coach/programs/[id]/actions.ts`

**Input**: programId (from route params)

**Authorization**: Coach role + ownership.

**Pre-conditions**: All required fields populated on the program.

**Returns**: `{ ok: true }` | `{ ok: false, error: string }`

## archiveProgram

**File**: `src/app/coach/programs/[id]/actions.ts`

**Input**: programId (from route params)

**Authorization**: Coach role + ownership.

**Pre-conditions**: Program status is PUBLISHED.

**Returns**: `{ ok: true }` | `{ ok: false, error: string }`
