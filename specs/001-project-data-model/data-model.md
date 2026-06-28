# Data Model: Project Data Model

## Enums

### Role

- STUDENT
- COACH
- ADMIN

### Difficulty

- BEGINNER
- INTERMEDIATE
- ADVANCED

### ProgramStatus

- DRAFT
- PUBLISHED
- ARCHIVED

### CohortStatus

- OPEN
- FULL
- CLOSED

## Entities

### User

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| email | String | Required, unique |
| passwordHash | String | Required, stores protected password value |
| name | String | Required |
| role | Role | Required; one of STUDENT, COACH, ADMIN |
| createdAt | DateTime | Required; defaults to creation time |

**Relationships**:
- One COACH user can own many programs.
- One STUDENT user can have many enrollments.
- One STUDENT user can have many exploration submissions.

**Validation**:
- Public signup must force role to STUDENT server-side.
- COACH and ADMIN users may only be created through an ADMIN-authorized path.
- Email must be unique across all users.

### Program

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| title | String | Required |
| description | String | Required |
| domain | String | Required |
| targetAudience | String | Required |
| difficulty | Difficulty | Required |
| sessionsCount | Int | Required; 2 through 4 |
| recommendedCohortSize | Int | Required; defaults to 3 |
| maxCohortSize | Int | Required; 1 through 20 |
| learningOutcomes | String[] | Required; may be empty only for draft programs |
| status | ProgramStatus | Required |
| coachId | String | Required; references User |

**Relationships**:
- Belongs to one coach.
- Has many cohorts.
- Has many explorations.

**Validation**:
- coachId must reference a user with role COACH.
- sessionsCount must be 2, 3, or 4.
- recommendedCohortSize should not exceed maxCohortSize.
- maxCohortSize must be 1 through 20.

### Cohort

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| programId | String | Required; references Program |
| startDate | DateTime | Required |
| endDate | DateTime | Required; must be after startDate |
| maxParticipants | Int | Required; 1 through 20 |
| status | CohortStatus | Required; defaults to OPEN |

**Relationships**:
- Belongs to one program.
- Has many sessions.
- Has many enrollments.

**Validation**:
- maxParticipants must be 1 through 20 and should not exceed the program's
  maxCohortSize.
- Session count for the cohort must equal the related program's sessionsCount.
- All sessions must fall between startDate and endDate.

### Session

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| cohortId | String | Required; references Cohort |
| title | String | Required |
| description | String | Required |
| dateTime | DateTime | Required; within cohort date range |
| durationMinutes | Int | Required; defaults to 45 |
| order | Int | Required; unique within cohort |

**Relationships**:
- Belongs to one cohort.
- Has many explorations.

**Validation**:
- dateTime must be within the cohort start/end range.
- order must be unique within a cohort.
- durationMinutes defaults to 45 and must be positive.

### Enrollment

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| studentId | String | Required; references User |
| cohortId | String | Required; references Cohort |
| enrolledAt | DateTime | Required; defaults to enrollment time |

**Relationships**:
- Belongs to one STUDENT user.
- Belongs to one cohort.

**Validation**:
- Unique constraint on studentId and cohortId.
- studentId must reference a user with role STUDENT.
- Enrollment must be rejected when cohort enrollment count is already at
  maxParticipants.
- Enrolling in CLOSED cohorts is rejected; enrolling in FULL cohorts is rejected.

### Exploration

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| title | String | Required |
| description | String | Required |
| dueDate | DateTime? | Optional |
| programId | String? | Optional; references Program |
| sessionId | String? | Optional; references Session |

**Relationships**:
- May belong to one program.
- May belong to one session.
- Has many exploration submissions.

**Validation**:
- At least one of programId or sessionId should be provided.

### ExplorationSubmission

| Field | Type | Rules |
|-------|------|-------|
| id | String | Primary identifier |
| explorationId | String | Required; references Exploration |
| studentId | String | Required; references User |
| responseText | String | Required |
| feedback | String? | Optional |
| submittedAt | DateTime | Required; defaults to submission time |

**Relationships**:
- Belongs to one exploration.
- Belongs to one STUDENT user.

**Validation**:
- studentId must reference a user with role STUDENT.
- Unique student/exploration submissions are recommended unless later product
  requirements allow resubmission history.

## State Transitions

### ProgramStatus

- DRAFT -> PUBLISHED when required public-facing fields and learning outcomes
  are ready.
- PUBLISHED -> ARCHIVED when the program is retired.
- ARCHIVED programs are not used for new cohorts.

### CohortStatus

- OPEN -> FULL when enrollment count reaches maxParticipants.
- OPEN -> CLOSED when enrollment is manually closed or cohort has ended.
- FULL -> CLOSED when cohort has ended or enrollment is manually closed.

## Seed Dataset

- Users: exactly 1 ADMIN, 2 COACH, 3 STUDENT.
- Passwords: all seeded users use the same known development password, stored
  as passwordHash.
- Programs: at least 3 programs, split across both coaches, with DRAFT and
  PUBLISHED statuses represented.
- Cohorts: each cohort has maxParticipants from 1 through 20 and a valid date
  range.
- Sessions: each cohort has exactly its program's sessionsCount sessions, all
  within the cohort date range.
- Enrollments: 2 to 3 valid enrollments, no duplicate student/cohort pair, no
  full-cohort violation.
- ExplorationSubmission: table exists, but seeded records are not required.
