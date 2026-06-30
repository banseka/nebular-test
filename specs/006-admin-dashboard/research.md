# Research: Admin Dashboard

**Feature**: 006-admin-dashboard
**Date**: 2026-06-29

## Research Questions

### R1: How to compute published-program count using existing filter?

**Decision**: Use `buildPublishedProgramWhere()` from `src/lib/domain/programs.ts`
to construct the WHERE clause, then pass it to `prisma.program.count({ where })`.

**Rationale**: The spec requires the published-program count to reuse the same
filter logic as the coach-facing program list. `buildPublishedProgramWhere`
with no filters returns `{ status: PUBLISHED }`, which is exactly what we need.
Calling it with empty filters ensures the count matches the coach list.

**Alternatives considered**:
- Manually writing `{ status: PUBLISHED }` — rejected because it duplicates
  the filter and could drift if the filter logic changes.
- Creating a separate `countPublishedPrograms()` function — unnecessary
  indirection; the existing function composes cleanly with `prisma.program.count`.

### R2: How to compute active-cohorts count?

**Decision**: `prisma.cohort.count({ where: { status: { in: [CohortStatus.OPEN, CohortStatus.FULL] } } })`.

**Rationale**: The spec defines "active cohorts" as OPEN or FULL. A single
`count` query with a `status: { in: [...] }` filter is the most direct approach.
No existing function covers this — it's a one-liner, not worth extracting.

**Alternatives considered**:
- Fetching all cohorts and counting in JS — rejected by FR-009 (must use aggregate queries).
- Creating a domain function — overkill for a single query.

### R3: How to query upcoming sessions with related data?

**Decision**: `prisma.session.findMany` with `where: { dateTime: { gte: new Date() } }`,
`orderBy: { dateTime: "asc" }`, `take: 10`, and `include: { cohort: { include: { program: true } } }`.

**Rationale**: Sessions need to show program title and cohort identifier.
The `include` clause pulls the related data in one query. `take: 10` limits results.
`dateTime >= now` matches the spec's definition of "upcoming".

**Alternatives considered**:
- Two separate queries (sessions + programs) — rejected because it's more complex
  and slower than a single query with includes.
- Raw SQL — unnecessary; Prisma handles this cleanly.

### R4: How to query latest enrollments with related data?

**Decision**: `prisma.enrollment.findMany` with `orderBy: { enrolledAt: "desc" }`,
`take: 10`, and `include: { student: true, cohort: { include: { program: true } } }`.

**Rationale**: Enrollments need student name, program title, and cohort identifier.
The `include` clause pulls all related data. `orderBy: { enrolledAt: "desc" }`
with `take: 10` gives the most recent 10.

**Alternatives considered**:
- Multiple queries — rejected for same reason as R3.
- Raw SQL — unnecessary.

### R5: How to display "cohort identifier" without a name field?

**Decision**: Display as "Cohort #{order}" within the program, derived from the
session's cohort relationship. Alternatively, display the date range
"{startDate} – {endDate}".

**Rationale**: The Cohort model has no `name` field. The most user-friendly
identifier is either a sequential label within the program or the date range.
The date range is always available and unambiguous.

**Alternatives considered**:
- Using the cohort `id` (cuid) — not user-friendly.
- Adding a `name` field to Cohort — out of scope for this milestone.

**Final choice**: Date range format. Simple, always available, no extra queries.

### R6: Should the dashboard use a single query or multiple queries?

**Decision**: Multiple independent queries executed in parallel via `Promise.all`.

**Rationale**: The 6 counts and 2 lists are independent. Running them in parallel
minimizes total latency. Prisma supports concurrent queries on the same client.

**Alternatives considered**:
- Single raw SQL with UNION ALL — more complex, harder to maintain, marginal
  performance gain at seed scale.
- Sequential queries — slower, no benefit.

## Summary

| Question | Decision | Risk |
|----------|----------|------|
| Published count filter | Reuse `buildPublishedProgramWhere({})` | Low |
| Active cohorts count | `prisma.cohort.count` with `status: { in: [...] }` | Low |
| Upcoming sessions | `prisma.session.findMany` with includes, take 10 | Low |
| Latest enrollments | `prisma.enrollment.findMany` with includes, take 10 | Low |
| Cohort identifier | Date range format | Low |
| Query strategy | Parallel `Promise.all` | Low |

No NEEDS CLARIFICATION items remain. All decisions are straightforward.
