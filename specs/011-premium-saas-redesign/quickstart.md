# Quickstart: Premium SaaS Redesign Validation

## Prerequisites

- Node dependencies installed.
- PostgreSQL reachable with seeded data across student, coach, admin, programs, cohorts, sessions, enrollments, and explorations.
- `.env` configured for local development.

## Setup

1. Validate Prisma schema:

   ```powershell
   npm.cmd exec prisma validate
   ```

2. Start the app:

   ```powershell
   npm.cmd run dev -- -p 3000
   ```

3. Use seeded credentials for student, coach, and admin visual checks.

## Static Completion Checks

1. Confirm old v1 hex values are gone:

   ```powershell
   rg "#14213D|#FAF8F4|#E8A33D|#5B6472|#4F7A5B|#B3492F" .
   ```

   Expected: no product-code matches.

2. Confirm old serif display usage is gone:

   ```powershell
   rg "Fraunces|Georgia|font-display" src tailwind.config.ts DESIGN_SYSTEM.md
   ```

   Expected: no v1 serif display usage remains.

3. Confirm SessionRail is still shared:

   ```powershell
   rg "SessionRail" src\app\programs\[id]\page.tsx src\app\my-programs\page.tsx src\app\coach\cohorts
   ```

   Expected: all required pages import from the same shared component path.

## Build and Regression Checks

Run:

```powershell
npm.cmd run build
npm.cmd run lint
npm.cmd test
```

Expected:

- Build succeeds with no Tailwind/PostCSS warnings.
- Lint succeeds.
- Existing business-rule tests continue to pass.

## Visual Checks

Capture desktop and mobile screenshots for:

- `/auth/signin`
- `/auth/signup`
- `/programs`
- `/programs/[id]`
- `/my-programs`
- `/coach/programs`
- `/coach/programs/new`
- `/coach/programs/[id]`
- `/coach/cohorts/[id]` or the resolved cohort operational route
- `/admin`
- Exploration views

Expected:

- Auth pages are styled in v2 and do not show authenticated navigation.
- Authenticated pages show a top nav, not a left sidebar.
- Canvas/surface/ink/graphite/accent/success/danger roles are visible and consistent.
- Single sans family is used for headings and body content.
- Mono remains visible on dates, order numbers, ids, counts, and timestamps.
- SessionRail uses success for completed, accent for next-upcoming, and hollow graphite for future.
- Mobile nav and SessionRail do not overflow horizontally.

## Keyboard Focus Checks

Tab through:

- `/auth/signin`
- `/programs`
- `/coach/programs/new`
- `/admin`

Expected:

- Every link, button, input, select, and textarea reached by keyboard has a visible v2 focus state.

## Route-Surface Check

Directly visit `/coach/cohorts/[id]` for a cohort owned by the logged-in coach.

Expected:

- Either the exact route exists and uses the v2 cohort view, or the implementation intentionally routes to the existing cohort operational surface and documents that resolution in QA.
