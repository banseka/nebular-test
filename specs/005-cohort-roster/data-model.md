# Data Model: Coach Cohort Roster

## Existing Entities

### Cohort

- `id`
- `programId`
- `startDate`
- `endDate`
- `status`
- `maxParticipants`

Relationships:

- Belongs to one `Program`.
- Has many `Session` rows.
- Has many `Enrollment` rows.

Roster read behavior:

- Roster page displays date range, status, maximum participants, sessions, roster rows, and roster count.
- Missing cohort ids return not found or a safe redirect without roster data.

### Program

- `id`
- `coachId`
- `title`

Relationships:

- Owns the relationship between the cohort and the coach who may view the roster.
- Belongs to one coach user.

Authorization rules:

- The coach whose user id equals the parent program's `coachId` may view the cohort roster.
- Admin may view any cohort roster.
- Different coaches and students may not view the roster.

### Session

- `id`
- `cohortId`
- `title`
- `dateTime`
- `durationMinutes`
- `order`

Read behavior:

- The roster page displays the full session list ordered by `order` ascending.

### Enrollment

- `id`
- `studentId`
- `cohortId`
- `enrolledAt`

Relationships:

- Belongs to one `Student`.
- Belongs to one `Cohort`.

Roster behavior:

- Roster rows are ordered by `enrolledAt` ascending, earliest enrollment first.
- Roster count equals the persisted Enrollment row count for the cohort.
- The count source is shared with public program detail and student my-program participant counts.

### Student

- `id`
- `name`
- `email`

Roster behavior:

- Student name and email appear in roster rows when enrolled.
- Student role does not grant access to the roster page, even if enrolled.

### Coach

- `id`
- `role`

Roster behavior:

- Can view roster only for cohorts under programs they own.

### Admin

- `id`
- `role`

Roster behavior:

- Can view any cohort roster in read-only mode.

## Derived Read Model

### Cohort Roster Detail

- Cohort id, date range, status, max participants.
- Parent program id, title, coach id.
- Session list: title, date, duration, order.
- Roster count: Enrollment row count for the cohort.
- Roster rows ordered by enrolledAt ascending:
  - student name
  - student email
  - enrolledAt timestamp

## State Transitions

No new state transitions are introduced. This feature reads existing cohort, session, enrollment, and user data.
