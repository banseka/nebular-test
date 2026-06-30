# Quickstart Validation: Docs & Deploy

**Date**: 2026-06-29
**Feature**: 009-docs-deploy

## Prerequisites

- PostgreSQL reachable using the documented `DATABASE_URL`
- Dependencies installed with `npm install`
- `.env` populated with the values documented in README.md

## Scenario 1: README Setup Accuracy

1. Follow README.md local setup steps from dependency installation through dev server startup.
2. Run database migration using the documented command.
3. Run the independent seed command documented in README.md.
4. Start the dev server using the documented command.

**Expected**: A new developer can reach a running, seeded local app without additional instructions.

## Scenario 2: Seed Dataset Verification

Run the seed command and verify the seeded dataset through tests or direct Prisma inspection.

**Expected**:

- 1 ADMIN, 2 COACH, 3 STUDENT users
- Published and draft programs across both coaches
- OPEN cohorts with matching sessions
- Explorations
- 2 to 3 enrollments
- No duplicate seed rows after repeated seed runs

## Scenario 3: Route Map Verification

Compare README.md route tables with `src/app`.

**Expected**: README.md lists actual implemented routes, including auth aliases, student program browsing/enrollment routes, coach program/cohort/session routes, and admin dashboard/coach-management routes. It also calls out exploration domain/server-action support without claiming a non-existent `/coach/explorations` page.

## Scenario 4: AI Usage Accuracy

Read AI_USAGE.md.

**Expected**: It names Claude, speckit, and gstack QA; includes a concrete acceleration example; includes the Milestone 3 session-validation ambiguity; and describes milestone QA validation with emphasis on authorization and concurrent enrollment.

## Scenario 5: Product Notes Accuracy

Read PRODUCT_NOTES.md.

**Expected**: It explains priority order, omissions, one-more-week improvements, launch metrics, Nebula-specific value, and the two QA-surfaced architecture decisions.

## Scenario 6: Command Validation

Run:

```bash
npm test
npm run lint
npm run build
npm run prisma:validate
npm exec vitest run -- --coverage
```

**Expected**: Commands pass, or README.md accurately documents any prerequisite needed for them.

## Scenario 7: Deployment Verification Status

If a Vercel deployment is performed, verify the production URL directly.

**Expected if deployed**:

- Production env vars are set
- Production database is migrated and seeded
- Sign-in works on the deployed URL
- Basic enrollment works on the deployed URL

**Expected if not deployed**: Documentation explicitly states production deployment was not verified.

## Implementation Validation Notes

Validated on 2026-06-29 against the local workspace.

### Documentation Contract

- README.md includes project overview, tech stack, prerequisites, local setup, required environment variables, command reference, seed data, route summary, business rules, validation commands, and deployment status.
- AI_USAGE.md names Claude, speckit, and gstack QA; documents acceleration, the Milestone 3 session-validation ambiguity, validation process, and careful-review areas.
- PRODUCT_NOTES.md documents priorities, omitted scope, one-more-week improvements, launch metrics, Nebula value, and the two architecture decisions surfaced during QA.

### Seed Validation

- `npm run prisma:seed`: passed.
- `npm test -- tests/seed-data.test.ts`: passed, 1 file / 4 tests.
- `npm run prisma:seed` rerun: passed, confirming the documented seed command remains idempotent against the configured database.

### Command Validation

- `npm test`: passed, 7 files / 97 tests.
- `npm run lint`: passed, no ESLint warnings or errors.
- `npm run build`: passed, Next.js production build completed.
- `npm run prisma:validate`: passed.
- `npm exec vitest run -- --coverage`: passed and produced a coverage report.

### Deployment Status

No production deployment was verified in this workspace. README.md and PRODUCT_NOTES.md explicitly state that production deployment is not verified.
