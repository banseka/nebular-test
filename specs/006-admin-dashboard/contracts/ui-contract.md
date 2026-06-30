# UI Contract: Admin Dashboard

**Feature**: 006-admin-dashboard
**Date**: 2026-06-29

## Page: /admin

**Route**: `/admin`
**Layout**: `src/app/admin/layout.tsx` (ADMIN role guard — no changes)
**Page**: `src/app/admin/page.tsx` (server component)

## Data Shape

The page calls `getAdminDashboardData()` which returns:

```typescript
type AdminDashboardData = {
  counts: {
    totalPrograms: number;
    publishedPrograms: number;
    activeCohorts: number;
    totalEnrollments: number;
    totalStudents: number;
    totalCoaches: number;
  };
  upcomingSessions: Array<{
    id: string;
    title: string;
    dateTime: Date;
    cohort: {
      startDate: Date;
      endDate: Date;
      program: {
        title: string;
      };
    };
  }>;
  latestEnrollments: Array<{
    id: string;
    enrolledAt: Date;
    student: {
      name: string;
    };
    cohort: {
      startDate: Date;
      endDate: Date;
      program: {
        title: string;
      };
    };
  }>;
};
```

## Sections

### 1. Dashboard Counts (6 cards)

| Card Label | Data Source | Format |
|------------|-------------|--------|
| Total Programs | `counts.totalPrograms` | Integer |
| Published Programs | `counts.publishedPrograms` | Integer |
| Active Cohorts | `counts.activeCohorts` | Integer |
| Total Enrollments | `counts.totalEnrollments` | Integer |
| Total Students | `counts.totalStudents` | Integer |
| Total Coaches | `counts.totalCoaches` | Integer |

### 2. Upcoming Sessions (list, max 10)

Each row displays:
- Session title (`session.title`)
- Program title (`session.cohort.program.title`)
- Cohort identifier: date range (`session.cohort.startDate` – `session.cohort.endDate`)
- Session date (`session.dateTime`)

Empty state: "No upcoming sessions" when list is empty.

### 3. Latest Enrollments (list, max 10)

Each row displays:
- Student name (`enrollment.student.name`)
- Program title (`enrollment.cohort.program.title`)
- Cohort identifier: date range (`enrollment.cohort.startDate` – `enrollment.cohort.endDate`)
- Enrollment date (`enrollment.enrolledAt`)

Empty state: "No recent enrollments" when list is empty.

## Authorization

- **Gate**: ADMIN role only (existing layout guard)
- **Non-admin access**: Redirected by layout guard (no changes needed)
- **No new auth logic**: Confirmed — layout guard at `src/app/admin/layout.tsx:6-9`

## Rendering

- Server component (no client-side fetching)
- Data fetched at page load via `getAdminDashboardData()`
- No loading states needed (server-rendered)
- No error boundary needed (queries are simple, low failure risk)
