# Research: Student Browse & Enroll

## Decision: Reuse and expand `getPublishedPrograms()` for list/detail visibility

**Rationale**: The spec requires one published-only source of truth. `src/lib/domain/programs.ts` already exposes `getPublishedPrograms()` with `where: { status: ProgramStatus.PUBLISHED }`, so Milestone 4 should extend that helper or add adjacent helpers that call the same published predicate rather than duplicating a new rule in pages.

**Alternatives considered**:

- Add published filtering directly in `/programs` and `/programs/[id]` pages: rejected because it creates multiple visibility definitions.
- Let owning coaches see unpublished programs through public `/programs/[id]`: rejected by clarification; public detail is PUBLISHED-only for every role.

## Decision: Implement `/programs` filters as AND-combined domain query inputs

**Rationale**: Clarification states title, domain, and coach filters must all match when present. Putting the combined filter in a domain helper keeps route parsing and query construction separate and makes Vitest coverage straightforward.

**Alternatives considered**:

- OR-combined filters: rejected by clarification.
- Client-side filtering after loading all published programs: rejected because server-side filtering is simpler to test and avoids leaking future unpublished records if the list grows.

## Decision: Enrollment actor comes from session, not client payload

**Rationale**: Enrollment is STUDENT-only. The action should accept `cohortId`, validate it with zod, and derive the student id from the authenticated session. This prevents a client from enrolling another student by tampering with `studentId`.

**Alternatives considered**:

- Accept `studentId` in the action payload: rejected because it trusts client identity.
- Reuse the existing `enrollmentSchema` as-is: revise it because it currently includes `studentId`, which is not appropriate for a session-bound public enrollment action.

## Decision: Duplicate enrollment prevention relies on the database unique constraint inside a transaction

**Rationale**: `Enrollment` already has `@@unique([studentId, cohortId])`. The domain enrollment function should create the row in a transaction, catch the unique-constraint failure, and map it to the exact message `Already enrolled in this cohort`. This closes the race gap between an application pre-check and write.

**Alternatives considered**:

- Application pre-check only: rejected by the spec because concurrent requests could both pass before insert.
- Ignore duplicate errors and return success: rejected because the spec requires a clear duplicate error.

## Decision: Last-seat FULL transition happens in the same transaction as enrollment creation

**Rationale**: The spec requires the final-seat enrollment and cohort status update to succeed or fail together. A Prisma transaction can create the enrollment, count resulting participants, and set status to FULL when count equals `maxParticipants`.

**Alternatives considered**:

- Update cohort status after returning from enrollment: rejected because a failure could leave an OPEN cohort with no capacity.
- Background reconciliation: rejected as unnecessary for milestone scale and weaker than transactional correctness.

## Decision: `/my-programs` is STUDENT-only server-rendered content

**Rationale**: Clarification states COACH and ADMIN must be blocked or redirected server-side. Rendering an empty page for non-students would blur authorization and leave a route that looks accessible to the wrong roles.

**Alternatives considered**:

- Allow all roles and show empty state: rejected by clarification.
- Redirect role users to their dashboards only in UI navigation: rejected because direct navigation must also be protected.
