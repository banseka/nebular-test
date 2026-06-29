# Data Model: Cohort & Session Scheduling

## Entities

### Cohort

| Field | Type | Constraints |
|-------|------|-------------|
| id | String (CUID) | PK, @id |
| programId | String | FK → Program |
| startDate | DateTime | Required |
| endDate | DateTime | Required, > startDate |
| maxParticipants | Int | 1..20 |
| status | CohortStatus | Default: OPEN |
| createdAt | DateTime | @default(now()) |
| updatedAt | DateTime | @updatedAt |

**Relationships**:
- Belongs to Program (many-to-one)
- Has many Sessions (one-to-many)

**Unique Constraints**: id (PK)

**Indexes**: programId, status

### Session

| Field | Type | Constraints |
|-------|------|-------------|
| id | String (CUID) | PK, @id |
| cohortId | String | FK → Cohort |
| title | String | 1..200 chars |
| description | String | 1..2000 chars |
| dateTime | DateTime | Within cohort [startDate, endDate] |
| durationMinutes | Int | Default: 45 |
| order | Int | 1..sessionsCount, sequential |

**Relationships**:
- Belongs to Cohort (many-to-one)

**Unique Constraints**:
- id (PK)
- @@unique([cohortId, order]) — no duplicate order within a cohort

**Indexes**: cohortId, cohortId + order

### Program (existing, relevant fields only)

| Field | Type | Notes |
|-------|------|-------|
| id | String (CUID) | PK |
| status | ProgramStatus | Must be PUBLISHED for cohort creation |
| sessionsCount | Int | 2..4 — number of sessions per cohort |

**Relationships**:
- Has many Cohorts (one-to-many) — add relation if not present

### Enums

#### CohortStatus
- `OPEN` — accepting enrollments (default)
- `FULL` — enrollment capacity reached (future milestone; DB value added now)
- `CLOSED` — manually closed by coach

## Invariant Rules

1. `cohort.endDate > cohort.startDate` (strictly after)
2. `cohort.maxParticipants` between 1 and 20 inclusive
3. Session count = parent Program.sessionsCount at cohort creation time
4. Each session.dateTime ∈ [cohort.startDate, cohort.endDate] inclusive
5. Session order values sequential (1..N) with no gaps or duplicates within a cohort
6. Cohort can only be created on PUBLISHED program (status check)
7. Cohort/session mutations require ownership of parent program
