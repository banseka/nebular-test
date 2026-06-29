# Server Action Contracts: Student Browse & Enroll

## `enrollInCohort`

Location:

- `src/app/programs/[id]/actions.ts`

Purpose:

- Enroll the authenticated STUDENT in a cohort shown on a published program detail page.

Input:

```ts
{
  cohortId: string
}
```

Identity:

- `studentId` is taken from the authenticated session.
- Client-submitted `studentId`, `role`, or participant counts are ignored and must not be accepted as trusted inputs.

Authorization:

- Requires an authenticated session.
- Requires `session.user.role === "STUDENT"`.
- Non-student roles are rejected server-side.

Validation:

- `cohortId` must pass the shared id schema.
- The cohort must belong to a PUBLISHED program.
- The cohort must have status `OPEN`.

Success result:

```ts
{
  ok: true,
  enrollmentId: string,
  cohortStatus: "OPEN" | "FULL"
}
```

Failure results:

| Case | Required message | Persistence |
|------|------------------|-------------|
| Cohort is at capacity | `Cohort is full` | No Enrollment row |
| Student already enrolled in same cohort | `Already enrolled in this cohort` | No duplicate row |
| Cohort status is FULL | `Cohort is full` | No Enrollment row |
| Cohort status is CLOSED | Clear not-open error | No Enrollment row |
| Program is not PUBLISHED | Not found or not available | No Enrollment row |
| Actor is not STUDENT | Authorization error | No Enrollment row |

Transaction requirement:

- Enrollment creation and cohort status update to `FULL` must occur in one Prisma transaction.
- Duplicate prevention must rely on `Enrollment`'s database unique constraint as the source of truth. Application pre-checks may improve messages but must not be the only duplicate defense.

Revalidation/navigation:

- After success, revalidate or refresh the current program detail and `/my-programs` views as needed.

## Domain Function: `enrollStudentInCohort`

Suggested location:

- `src/lib/domain/enrollments.ts`

Signature:

```ts
async function enrollStudentInCohort(
  actor: { id: string; role: Role },
  input: { cohortId: string }
): Promise<{ enrollmentId: string; cohortStatus: CohortStatus }>
```

Responsibilities:

- Require STUDENT role.
- Load the cohort, program status, max participants, and current enrollment count.
- Reject unpublished program cohorts.
- Reject non-OPEN cohorts.
- Reject full cohorts with exact message `Cohort is full`.
- Attempt the enrollment insert inside a transaction.
- Map unique-constraint duplicate failures to exact message `Already enrolled in this cohort`.
- Update cohort status to FULL when resulting count equals max participants in the same transaction.
