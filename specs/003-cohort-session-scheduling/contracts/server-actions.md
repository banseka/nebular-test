# Server Action Contracts: Cohort & Session Scheduling

## createCohort

**File**: `src/app/coach/programs/[id]/cohorts/actions.ts` (or inline in program page)

**Input** (formData):
- programId: string (from route params)
- startDate: string (ISO date)
- endDate: string (ISO date, must be > startDate)
- maxParticipants: number (int, 1-20)

**Derived**: sessionsCount from parent Program at creation time — N sessions created automatically

**Authorization**: Coach role + ownership (program.coachId === session.user.id)

**Validation**: `createCohortSchema` zod schema
- endDate > startDate
- maxParticipants 1..20
- Program must be PUBLISHED (checked in domain function)

**Returns**:
```
{ ok: true, cohort: { id, status, sessionsCount } }
```
```
{ ok: false, error: string }
```

**On success**: Redirect to `/coach/cohorts/[id]/edit`.

## updateCohort

**File**: `src/app/coach/cohorts/[id]/actions.ts`

**Input** (formData):
- cohortId: string (from route params)
- status: CohortStatus (optional — allows OPEN ↔ CLOSED)

**Authorization**: Coach role + ownership (via parent program)

**Validation**: `updateCohortSchema` zod schema — status must be valid transition

**Returns**:
```
{ ok: true }
```
```
{ ok: false, error: string }
```

## updateSession (batch or individual)

**File**: `src/app/coach/cohorts/[id]/edit/actions.ts`

**Input** (formData):
- cohortId: string (from route params)
- sessions: JSON array of `{ id, title, description, dateTime, durationMinutes, order }`

**Authorization**: Coach role + ownership (via parent program)

**Validation**: `updateSessionSchema` zod schema per session
- dateTime within cohort [startDate, endDate]
- order sequential 1..N, no gaps or duplicates
- title 1..200 chars
- description 1..2000 chars
- durationMinutes default 45

**Returns**:
```
{ ok: true }
```
```
{ ok: false, error: string }
```

## autoSchedule

**File**: `src/app/coach/cohorts/[id]/edit/actions.ts`

**Input**: cohortId (from route params)

**Authorization**: Coach role + ownership

**Behavior**: Returns proposed session dates evenly distributed across cohort date range.

**Returns**:
```
{ ok: true, proposals: [{ order, dateTime }] }
```
```
{ ok: false, error: string }
```
