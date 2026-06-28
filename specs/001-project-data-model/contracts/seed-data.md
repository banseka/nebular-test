# Contract: Seed Data

The seed process must be deterministic and safe for local development.

## Users

| Role | Count | Notes |
|------|-------|-------|
| ADMIN | 1 | Can administer setup data |
| COACH | 2 | Each owns at least one program |
| STUDENT | 3 | Used for enrollment scenarios |

- All users use the same known development password.
- Passwords are stored only as passwordHash values.
- Emails are unique and clearly marked for development use.

## Programs

- At least 3 programs.
- Programs are assigned across both coaches.
- At least one DRAFT program.
- At least one PUBLISHED program.
- sessionsCount values use the allowed 2 through 4 range.
- maxCohortSize values use the allowed 1 through 20 range.

## Cohorts And Sessions

- Seed at least one cohort for a published program.
- Every cohort has a valid startDate and endDate.
- Every cohort has maxParticipants from 1 through 20.
- Every seeded cohort has exactly the number of sessions required by the
  related program.
- Every seeded session date is within the cohort date range.
- Session duration defaults to 45 minutes unless intentionally set otherwise.

## Enrollments

- Seed 2 to 3 enrollment records.
- Every enrollment links a STUDENT user to a cohort.
- No duplicate student/cohort pairs.
- No cohort is over maxParticipants.

## Explorations

- Seed explorations are allowed when useful for demo data.
- ExplorationSubmission records are not required for Milestone 0.
