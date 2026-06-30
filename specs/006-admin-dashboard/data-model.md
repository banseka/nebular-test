# Data Model: Admin Dashboard

**Feature**: 006-admin-dashboard
**Date**: 2026-06-29

## Overview

No new entities. Dashboard reads from existing Prisma models:
Program, Cohort, Session, Enrollment, User.

## Queries

### Q1: Total Programs Count

```typescript
prisma.program.count()
```

Returns: number of all Program rows (all statuses).

### Q2: Published Programs Count

```typescript
prisma.program.count({
  where: buildPublishedProgramWhere({})
})
```

`buildPublishedProgramWhere({})` returns `{ status: ProgramStatus.PUBLISHED }`.
Reuses the filter from `src/lib/domain/programs.ts:61`.

### Q3: Active Cohorts Count

```typescript
prisma.cohort.count({
  where: {
    status: { in: [CohortStatus.OPEN, CohortStatus.FULL] }
  }
})
```

### Q4: Total Enrollments Count

```typescript
prisma.enrollment.count()
```

### Q5: Total Students Count

```typescript
prisma.user.count({
  where: { role: Role.STUDENT }
})
```

### Q6: Total Coaches Count

```typescript
prisma.user.count({
  where: { role: Role.COACH }
})
```

### Q7: Upcoming Sessions (next 10)

```typescript
prisma.session.findMany({
  where: {
    dateTime: { gte: new Date() }
  },
  orderBy: { dateTime: "asc" },
  take: 10,
  include: {
    cohort: {
      include: {
        program: {
          select: { title: true }
        }
      }
    }
  }
})
```

Returns: Session[] with `cohort.program.title` available.

Display fields per session:
- `session.title` — session title
- `session.cohort.program.title` — program title
- `session.cohort.startDate` to `session.cohort.endDate` — cohort identifier (date range)
- `session.dateTime` — session date

### Q8: Latest Enrollments (last 10)

```typescript
prisma.enrollment.findMany({
  orderBy: { enrolledAt: "desc" },
  take: 10,
  include: {
    student: {
      select: { name: true }
    },
    cohort: {
      include: {
        program: {
          select: { title: true }
        }
      }
    }
  }
})
```

Returns: Enrollment[] with `student.name` and `cohort.program.title` available.

Display fields per enrollment:
- `enrollment.student.name` — student name
- `enrollment.cohort.program.title` — program title
- `enrollment.cohort.startDate` to `enrollment.cohort.endDate` — cohort identifier
- `enrollment.enrolledAt` — enrollment date

## Execution Strategy

All 8 queries are independent. Execute via `Promise.all` for parallel execution:

```typescript
const [
  totalPrograms,
  publishedPrograms,
  activeCohorts,
  totalEnrollments,
  totalStudents,
  totalCoaches,
  upcomingSessions,
  latestEnrollments,
] = await Promise.all([
  prisma.program.count(),
  prisma.program.count({ where: buildPublishedProgramWhere({}) }),
  prisma.cohort.count({ where: { status: { in: [CohortStatus.OPEN, CohortStatus.FULL] } } }),
  prisma.enrollment.count(),
  prisma.user.count({ where: { role: Role.STUDENT } }),
  prisma.user.count({ where: { role: Role.COACH } }),
  prisma.session.findMany({ where: { dateTime: { gte: new Date() } }, orderBy: { dateTime: "asc" }, take: 10, include: { cohort: { include: { program: { select: { title: true } } } } } }),
  prisma.enrollment.findMany({ orderBy: { enrolledAt: "desc" }, take: 10, include: { student: { select: { name: true } }, cohort: { include: { program: { select: { title: true } } } } } }),
]);
```

## State Transitions

None — read-only dashboard.

## Validation Rules

None — no mutations.
