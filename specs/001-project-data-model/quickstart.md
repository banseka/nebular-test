# Quickstart: Project Data Model

## Prerequisites

- Node.js 20 LTS
- npm
- PostgreSQL database available locally or through a development connection URL
- `.env` file with `DATABASE_URL`

## Setup

1. Install dependencies.

   ```bash
   npm install
   ```

2. Create or update the development database schema.

   ```bash
   npx prisma migrate dev
   ```

3. Populate development data.

   ```bash
   npx prisma db seed
   ```

4. Run automated checks.

   ```bash
   npm test
   ```

## Expected Outcomes

- The database contains all entities listed in [data-model.md](./data-model.md).
- Seed data contains exactly 1 admin, 2 coaches, and 3 students.
- Seed data contains at least 3 programs split across both coaches, with DRAFT
  and PUBLISHED statuses represented.
- Every seeded cohort has a valid participant limit and exactly the number of
  sessions required by its program.
- Every seeded session occurs within its cohort date range.
- Seed data contains 2 to 3 valid enrollments with no duplicates and no
  over-capacity cohort.
- Tests pass for authorization rules and business-rule invariants described in
  [contracts/domain-rules.md](./contracts/domain-rules.md).

## Validation Scenarios

### Fresh Database Baseline

1. Start with an empty development database.
2. Run migration and seed commands.
3. Confirm the seeded counts and relationships match
   [contracts/seed-data.md](./contracts/seed-data.md).

### Business Rule Rejection

1. Attempt to define invalid capacity values outside 1 through 20.
2. Attempt to define a program session count outside 2 through 4.
3. Attempt to create duplicate enrollment for the same student and cohort.
4. Attempt to enroll a student into a full cohort.
5. Confirm each invalid operation is rejected by server/domain logic.

### Authorization Baseline

1. Attempt public signup with a privileged role value.
2. Confirm the resulting role is STUDENT.
3. Attempt privileged account creation as STUDENT or COACH.
4. Confirm the operation is rejected.
5. Attempt privileged account creation as ADMIN.
6. Confirm the operation is allowed.
