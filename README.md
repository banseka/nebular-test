# Nebula Job Immersion Platform

Milestone 0 establishes the Next.js, TypeScript, Tailwind CSS, Prisma, and
PostgreSQL foundation for Nebula's Job Immersion Program platform.

For the active Spec Kit plan, see
`specs/001-project-data-model/plan.md`.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` from `.env.example` and set `DATABASE_URL` for a PostgreSQL
   development database.

3. Run the initial migration:

   ```bash
   npx prisma migrate dev
   ```

4. Seed deterministic development data:

   ```bash
   npx prisma db seed
   ```

5. Run tests:

   ```bash
   npm test
   ```

The seed creates one admin, two coaches, three students, published and draft
programs, valid cohorts and sessions, explorations, and two to three valid
enrollments. All seeded accounts use the known development password from
`DEV_SEED_PASSWORD` or `NebulaDev123!` by default, stored only as a password
hash.
