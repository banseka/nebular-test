# Quickstart Validation Guide: Explorations

**Date**: 2026-06-29
**Feature**: 007-explorations

## Prerequisites

- PostgreSQL running with seeded data
- At least one COACH user, one STUDENT user, one program, one cohort with sessions
- Student enrolled in the cohort

## Validation Scenarios

### Scenario 1: Coach Creates Exploration (Program-Linked)

1. Sign in as COACH
2. Call `createExploration` with `programId` set to own program
3. **Expected**: Exploration created, appears in program's exploration list
4. **Verify**: `prisma.exploration.findMany({ where: { programId } })` returns the new exploration

### Scenario 2: Coach Creates Exploration (Session-Linked)

1. Sign in as COACH
2. Call `createExploration` with `sessionId` set to a session in own cohort
3. **Expected**: Exploration created, linked to session
4. **Verify**: `prisma.exploration.findMany({ where: { sessionId } })` returns the new exploration

### Scenario 3: Coach Cannot Create for Another Coach's Program

1. Sign in as COACH
2. Call `createExploration` with `programId` set to another coach's program
3. **Expected**: `AuthorizationError` — "Not authorized to access this program"

### Scenario 4: Validation — Both FKs Set

1. Sign in as COACH
2. Call `createExploration` with both `programId` and `sessionId` set
3. **Expected**: `ValidationDomainError` — "programId and sessionId cannot both be set"

### Scenario 5: Validation — Neither FK Set

1. Sign in as COACH
2. Call `createExploration` with neither `programId` nor `sessionId` set
3. **Expected**: `ValidationDomainError` — "programId or sessionId is required"

### Scenario 6: Validation — Past Due Date

1. Sign in as COACH
2. Call `createExploration` with `dueDate` set to yesterday
3. **Expected**: `ValidationDomainError` — "dueDate must be in the future"

### Scenario 7: Student Submits Response

1. Sign in as STUDENT (enrolled in cohort)
2. Call `submitExploration` with `explorationId` and `responseText`
3. **Expected**: Submission created with student's ID and response text
4. **Verify**: `prisma.explorationSubmission.findUnique({ where: { explorationId_studentId } })` returns the submission

### Scenario 8: Student Resubmits (Upsert)

1. Sign in as STUDENT
2. Call `submitExploration` again with new `responseText`
3. **Expected**: Existing submission updated, no duplicate created
4. **Verify**: Only one submission exists for this exploration + student pair

### Scenario 9: Coach Views Submissions

1. Sign in as COACH
2. Call `getExplorationSubmissions` with own `explorationId`
3. **Expected**: All submissions listed with student name, response text, submission date

### Scenario 10: Coach Adds Feedback

1. Sign in as COACH
2. Call `addFeedback` with `submissionId` and `feedback`
3. **Expected**: Feedback saved and displayed on submission
4. **Verify**: `prisma.explorationSubmission.findUnique({ where: { id } })` shows feedback

### Scenario 11: Coach Cannot Access Another Coach's Exploration

1. Sign in as COACH
2. Call `getExplorationSubmissions` with another coach's `explorationId`
3. **Expected**: `AuthorizationError` — "Not authorized to access this exploration"

### Scenario 12: Unenrolled Student Gets 404

1. Sign in as STUDENT (not enrolled in any cohort)
2. Attempt to view a program-linked exploration via direct ID access
3. **Expected**: 404 response — student cannot see exploration details

### Scenario 13: Enrolled Student Sees Explorations

1. Sign in as STUDENT (enrolled in cohort)
2. Call `getStudentExplorations` with `programId`
3. **Expected**: Program-linked explorations visible

### Scenario 14: Text Max Length Validation

1. Sign in as STUDENT
2. Call `submitExploration` with `responseText` exceeding 5000 chars
3. **Expected**: `ValidationDomainError` — "Response must be 5000 characters or fewer"

## Test Command

```bash
npx vitest run tests/explorations.test.ts
```

**Expected**: All authorization and business-rule tests pass.
