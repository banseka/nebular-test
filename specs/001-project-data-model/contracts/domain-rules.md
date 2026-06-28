# Contract: Domain Rules

This contract defines server/domain behavior that must be true regardless of
whether a future mutation is invoked by a Server Action, API route, test, or
seed script.

## Authorization Rules

### Public Student Signup

- Input role is ignored.
- Created role is always STUDENT.
- Duplicate email is rejected.

### Privileged Account Creation

- Caller must be ADMIN.
- ADMIN may create COACH or ADMIN accounts.
- STUDENT and COACH callers are rejected.

## Program Rules

- sessionsCount accepts only 2, 3, or 4.
- maxCohortSize accepts only 1 through 20.
- recommendedCohortSize defaults to 3.
- recommendedCohortSize must not exceed maxCohortSize.
- coachId must reference a COACH user.

## Cohort Rules

- maxParticipants accepts only 1 through 20.
- maxParticipants must not exceed the related program maxCohortSize.
- endDate must be after startDate.
- A cohort's session total must equal the related program sessionsCount.
- All sessions must be scheduled within cohort startDate and endDate.

## Session Rules

- durationMinutes defaults to 45.
- durationMinutes must be positive.
- order is unique within the cohort.
- dateTime must be within the cohort date range.

## Enrollment Rules

- studentId must reference a STUDENT user.
- The student/cohort pair is unique.
- Enrollment is rejected when the cohort is FULL or CLOSED.
- Enrollment is rejected when current enrollment count is greater than or equal
  to maxParticipants.
- When enrollment reaches maxParticipants, the cohort can transition from OPEN
  to FULL.

## Exploration Rules

- Exploration requires title and description.
- At least one of programId or sessionId should be present.
- ExplorationSubmission requires a STUDENT user and non-empty responseText.
