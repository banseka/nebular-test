# Quickstart: Coach Program CRUD

## Prerequisites

- PostgreSQL running and migrated (`npx prisma migrate dev`)
- Seed data with at least one COACH user (`npx prisma db seed`)
- `.env` file configured with DATABASE_URL

## Validation Scenarios

### 1. Coach creates a program

```bash
# 1. Start the dev server
npm run dev

# 2. Sign in as a coach (use seeded coach credentials)
# Navigate to http://localhost:3000/coach/programs

# 3. Verify empty state is shown with "Create Program" button
# 4. Click "Create Program"
# 5. Fill out all fields and submit
# 6. Verify redirect to /coach/programs with new program in list
# 7. Verify program status is DRAFT
```

### 2. Coach edits own program

```bash
# 1. From /coach/programs, click a program
# 2. Change the description
# 3. Save
# 4. Reload — verify description is updated
```

### 3. Ownership enforcement

```bash
# 1. Sign in as Coach A
# 2. Note the URL of one of Coach A's programs (e.g., /coach/programs/clx...)
# 3. Sign out and sign in as Coach B
# 4. Navigate to Coach A's program URL
# 5. Verify 403 error or redirect to /coach/programs
```

### 4. Publish with validation

```bash
# 1. Create a DRAFT program with all fields complete
# 2. Change status to PUBLISHED and save
# 3. Verify status changes to PUBLISHED

# 4. Create another DRAFT program
# 5. Delete the title value
# 6. Try to publish — verify error message and status stays DRAFT
```

### 5. Published-only query

```bash
# Run the test to verify:
npx vitest run tests/business-rules.test.ts
# Verify getPublishedPrograms() returns only PUBLISHED
```

## Tests

```bash
# Run all tests
npx vitest run

# Expected: 25+ tests passing (existing + new program ownership/validation tests)
```

## Contract References

- [Server Actions](contracts/server-actions.md)
- [Queries](contracts/queries.md)
- [Data Model](data-model.md)

## Known Limitations

- Prisma migration must be run before testing — see [data-model.md](data-model.md)
  for schema changes
- Email notification on publish is out of scope for this milestone
