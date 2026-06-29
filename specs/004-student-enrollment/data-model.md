# Data Model: Student Browse & Enroll

## Existing Entities

### User

- `id`: unique user identifier.
- `email`, `name`, `role`: existing authentication identity fields.
- Relevant role values: `STUDENT`, `COACH`, `ADMIN`.

Relationships:

- A STUDENT has many `Enrollment` rows.
- A COACH owns many `Program` rows.

Validation and authorization:

- Enrollment actions derive the student from the authenticated session.
- Only `STUDENT` users may access `/my-programs` or perform enrollment actions.

### Program

- `id`
- `title`
- `description`
- `domain`
- `targetAudience`
- `difficulty`
- `learningOutcomes`
- `status`: `DRAFT`, `PUBLISHED`, or `ARCHIVED`
- `coachId`

Relationships:

- Belongs to one COACH user.
- Has many `Cohort` rows.

Visibility rules:

- `/programs` and public `/programs/[id]` expose only `PUBLISHED` programs for every authenticated role.
- Owning coaches view unpublished programs only through coach management routes.
- Title and coach filters are partial text matches; domain is an exact enum match.
- Multiple active filters combine with AND semantics.

### Cohort

- `id`
- `programId`
- `startDate`
- `endDate`
- `maxParticipants`
- `status`: `OPEN`, `FULL`, or `CLOSED`

Relationships:

- Belongs to one `Program`.
- Has many `Session` rows.
- Has many `Enrollment` rows.

Enrollment rules:

- Students may enroll only when status is `OPEN`.
- A full cohort rejects enrollment with `Cohort is full`.
- When a new enrollment brings participant count exactly to `maxParticipants`, status becomes `FULL` in the same transaction.
- `currentEnrollmentCount` is computed from `Enrollment` rows.

### Session

- `id`
- `cohortId`
- `title`
- `description`
- `dateTime`
- `durationMinutes`
- `order`

Relationships:

- Belongs to one `Cohort`.

Read behavior:

- `/my-programs` shows the full ordered session schedule for each enrolled cohort.
- Sessions are ordered by `order` ascending.

### Enrollment

- `id`
- `studentId`
- `cohortId`
- `enrolledAt`

Relationships:

- Belongs to one STUDENT user.
- Belongs to one `Cohort`.

Constraints:

- `@@unique([studentId, cohortId])` is the source of truth for preventing duplicate same-cohort enrollment.
- A student may have separate enrollments in different cohorts under the same program.

State transitions:

- No Enrollment -> Enrollment created when a STUDENT enrolls in an OPEN cohort with capacity.
- Duplicate attempted enrollment -> rejected with `Already enrolled in this cohort`; no second row.
- Last available seat enrollment -> Enrollment created and cohort status transitions `OPEN -> FULL` in the same transaction.

## Derived Read Models

### Published Program List Item

- Program id, title, description summary, domain, difficulty, target audience.
- Coach name.
- Program detail is the source for cohort availability counts in this milestone.

### Published Program Detail

- Program title, description, domain, target audience, difficulty, learning outcomes.
- Coach name.
- Cohorts with status, date range, current enrollment count, and max participants.

### My Programs Enrollment Item

- Program title.
- Coach name.
- Cohort date range.
- Cohort current participant count and max participants.
- Full ordered session schedule: title, date, duration, order.
