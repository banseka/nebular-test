# Quickstart Validation Guide: Authentication & User Management

## Prerequisites

- PostgreSQL running with `DATABASE_URL` configured in `.env`
- Dependencies installed: `npm install`
- Database migrated: `npm run prisma:migrate`
- Dev seed run: `npm run prisma:seed`

## Validation Scenarios

### Scenario 1: Student signup

```bash
# Start dev server
npm run dev
```

1. Navigate to `http://localhost:3000/signup`
2. Fill in: email = `test-student@example.com`, password = `testpass123`, name = `Test Student`
3. Submit — should redirect to `/signin` (or auto-sign-in to `/programs`)
4. If redirected to `/signin`, sign in with the same credentials
5. Verify redirect to `/programs`

**Expected**: Student account created with STUDENT role, directed to student landing page.

### Scenario 2: Duplicate email rejection

1. Navigate to `http://localhost:3000/signup`
2. Fill in: email = `admin@nebula.dev` (already seeded), password = `testpass123`, name = `Another User`
3. Submit — should see error: "Email already registered"

**Expected**: Clear error, no account created.

### Scenario 3: Wrong password error

1. Navigate to `http://localhost:3000/signin`
2. Fill in: email = `admin@nebula.dev`, password = `wrongpassword`
3. Submit — should see error: "Invalid email or password"

**Expected**: Generic error, no information about which field was wrong.

### Scenario 4: Role-based redirects

1. Sign in as `admin@nebula.dev` (password from seed, default: `NebulaDev123!`)
2. Verify redirect to `/admin`
3. Sign out
4. Sign in as `coach.product@nebula.dev`
5. Verify redirect to `/coach/programs`

**Expected**: Each role redirected to correct landing page.

### Scenario 5: Admin creates a coach

1. Sign in as `admin@nebula.dev`
2. Navigate to `http://localhost:3000/admin/coaches/new`
3. Fill in: email = `new-coach@example.com`, password = `coachpass123`, name = `New Coach`
4. Submit — should see success
5. Sign out and sign in as `new-coach@example.com`
6. Verify redirect to `/coach/programs`
7. Navigate to `http://localhost:3000/admin` — should see 403

**Expected**: Coach account created, correct role-based access.

### Scenario 6: Route guard

1. Without signing in, navigate to `http://localhost:3000/admin`
2. Verify redirect to `/signin`
3. Sign in as `coach.product@nebula.dev`
4. Navigate to `http://localhost:3000/admin/coaches`
5. Verify 403 or redirect to `/coach/programs`

**Expected**: Unauthorized access rejected at middleware level.

## Automated Tests

```bash
# Run all tests
npm test

# Run specific auth test file
npx vitest run tests/authorization.test.ts
```

## Seed Data

Default credentials (from `prisma/seed.ts`):

| Role | Email | Password |
|------|-------|----------|
| ADMIN | admin@nebula.dev | NebulaDev123! (or DEV_SEED_PASSWORD env var) |
| COACH | coach.product@nebula.dev | NebulaDev123! |
| COACH | coach.data@nebula.dev | NebulaDev123! |
| STUDENT | student.one@nebula.dev | NebulaDev123! |
| STUDENT | student.two@nebula.dev | NebulaDev123! |
| STUDENT | student.three@nebula.dev | NebulaDev123! |
