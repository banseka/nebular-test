# Quickstart: Cohort & Session Scheduling

## Prerequisites

- PostgreSQL running and migrated (`npx prisma migrate dev`)
- Seed data with at least one COACH user and one PUBLISHED program
- `.env` file configured with DATABASE_URL

## Validation Scenarios

### 1. Coach creates a cohort with auto-generated sessions

```bash
# 1. Start the dev server
npm run dev

# 2. Sign in as a coach
# Navigate to http://localhost:3000/coach/programs

# 3. Click a PUBLISHED program to view its detail page
# 4. Verify "Create Cohort" action is available
# 5. Fill startDate (e.g., 2026-07-06), endDate (e.g., 2026-07-20), maxParticipants (e.g., 6)
# 6. Submit — verify redirect to /coach/cohorts/[id]/edit
# 7. Verify N sessions exist (N = program.sessionsCount) with sequential orders
```

### 2. Cohort date validation

```bash
# 1. Try to create a cohort with endDate before startDate — reject
# 2. Try to create a cohort with maxParticipants=0 — reject
# 3. Try to create a cohort with maxParticipants=21 — reject
# 4. Try to create a cohort on a DRAFT or ARCHIVED program — reject
```

### 3. Ownership enforcement

```bash
# 1. Sign in as Coach A, create a cohort, note the URL
# 2. Sign out, sign in as Coach B
# 3. Navigate to Coach A's cohort URL — verify redirect/forbidden
# 4. Attempt to edit Coach A's cohort sessions — verify error
```

### 4. Session editing and validation

```bash
# 1. Navigate to an existing cohort's edit page
# 2. Change a session title and dateTime
# 3. Save — verify changes persist on reload
# 4. Try to set a session date outside cohort [startDate, endDate] — reject
# 5. Try to set duplicate session order values — reject
# 6. Try to set non-sequential session orders — reject
```

### 5. Cohort status transitions

```bash
# 1. Verify new cohort is OPEN
# 2. Change status to CLOSED — verify
# 3. Change status back to OPEN — verify
```

### 6. Auto-schedule (bonus)

```bash
# 1. Navigate to a cohort edit page
# 2. Trigger auto-schedule
# 3. Verify proposed dates are evenly distributed
# 4. Override a proposed date — verify accepted
# 5. Override with a date outside cohort range — verify rejected
```

## Tests

```bash
# Run all tests
npx vitest run

# Expected: 45+ tests passing (existing + new cohort/session ownership and validation tests)
```

## Contract References

- [Server Actions](contracts/server-actions.md)
- [Queries](contracts/queries.md)
- [Data Model](data-model.md)

## Known Limitations

- Prisma migration must be run before testing
- Enrollment logic (FULL status) deferred to later milestone
- Email notification on cohort creation out of scope
