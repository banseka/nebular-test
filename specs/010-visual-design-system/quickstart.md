# Quickstart Validation: Visual Design System Implementation

**Date**: 2026-06-29
**Feature**: 010-visual-design-system

## Prerequisites

- Dependencies installed with `npm install`
- `.env` configured for local auth/database flows
- PostgreSQL reachable if authenticated pages need seeded data
- Seed data available through `npm run prisma:seed`

## Scenario 1: Styling Pipeline Diagnostic

1. Inspect `tailwind.config.ts`.
2. Inspect `src/app/globals.css`.
3. Inspect `src/app/layout.tsx`.
4. Run:

   ```bash
   npm run build
   ```

5. Render one simple styled page surface and confirm utility classes visually apply.

**Expected**: Content paths cover real source files, Tailwind directives are present, globals are imported in the root layout, build has no PostCSS/Tailwind warnings, and rendered utility styles are visible.

## Scenario 2: Auth Pages Are Designed

1. Start the app:

   ```bash
   npm run dev
   ```

2. Visit `/auth/signin` on desktop and mobile.
3. Visit `/auth/signup` on desktop and mobile.
4. Tab through every interactive element.

**Expected**: Both pages use Nebula tokens and typography, no longer appear bare or compressed, and show visible focus states.

## Scenario 3: Authenticated Shell

1. Sign in as a seeded student.
2. Visit `/programs`, `/programs/[id]`, and `/my-programs`.
3. Sign in as a seeded coach.
4. Visit `/coach/programs`, `/coach/programs/new`, `/coach/programs/[id]`, and the existing coach cohort surface.
5. Sign in as a seeded admin.
6. Visit `/admin`, `/admin/coaches`, and `/admin/coaches/new`.
7. Repeat core navigation checks on mobile width.

**Expected**: Authenticated pages show role-aware ink left navigation on desktop, collapsed navigation on mobile, visible active/focus states, and consistent paper content surfaces.

## Scenario 4: SessionRail Reuse

1. Inspect imports for `/programs/[id]`.
2. Inspect imports for `/my-programs`.
3. Inspect imports for the existing coach cohort surface.
4. Render each page with seeded cohorts/sessions.

**Expected**: All three consumers import the same shared SessionRail component and use the same normalized schedule data shape. Desktop rail is proportional to real dates; mobile rail is vertical.

## Scenario 5: Page Coverage and Route Mismatch

Render each existing surface listed in `contracts/ui-contract.md`.

**Expected**:

- Every existing surface visibly uses design-system tokens and typography.
- Missing requested paths are documented as route mismatches.
- No new routes are created for this visual milestone.
- Empty, loading, error, validation, table, form, dashboard, and roster states are styled.

## Scenario 6: Regression Checks

Run:

```bash
npm test
npm run lint
npm run build
npm run prisma:validate
```

**Expected**: Commands pass after visual implementation.

## Implementation Validation Notes

Recorded on 2026-06-29 after Milestone 10 implementation.

### Styling Pipeline Diagnostic

- `tailwind.config.ts` content paths cover `src/app`, `src/components`, and `src/lib`.
- `src/app/globals.css` contains `@tailwind base`, `@tailwind components`, and `@tailwind utilities`.
- `src/app/layout.tsx` imports `./globals.css` at the root.
- `npm.cmd run build` passed with no Tailwind/PostCSS warnings.
- Root cause classification: Tailwind processing was working; the remaining issue was unstyled page/component markup.

### Token and Component Verification

- Nebula color tokens are centralized in `tailwind.config.ts`; matching raw hex values are only present in `src/app/globals.css` for global browser-level styling.
- Shared UI primitives live in `src/components/ui/design-system.tsx`.
- Search check: `rg "bg-(background|card|primary|muted)|text-(muted|primary|destructive)|text-gray|text-blue|bg-gray|bg-red|bg-green|bg-amber|Â|â" src\app src\components` returned no matches.
- Search check: `rg "#(14213D|FAF8F4|E8A33D|5B6472|4F7A5B|B3492F)" src\app src\components` returned matches only in `src/app/globals.css`.

### SessionRail Reuse

`rg "SessionRail" src\app src\components src\lib` confirmed a single shared component and the required imports:

- `src/components/schedule/SessionRail.tsx`
- `src/app/programs/[id]/page.tsx`
- `src/app/my-programs/page.tsx`
- `src/app/coach/cohorts/[id]/edit/page.tsx`

The shared schedule normalization helper is `src/lib/domain/schedule-rail.ts`.

### Rendered Screenshot Evidence

Captured local screenshots with headless Chrome while the dev server was running at `http://localhost:3000`:

- `.gstack/design-reports/nebula-visual-system-2026-06-29/screenshots/home-desktop.png`
- `.gstack/design-reports/nebula-visual-system-2026-06-29/screenshots/signin-desktop.png`
- `.gstack/design-reports/nebula-visual-system-2026-06-29/screenshots/signup-mobile.png`

Limitation: authenticated desktop/mobile screenshots were not completed in this pass because the screenshot flow was not connected to an authenticated browser session. Authenticated pages were still covered by production build/type checking, route compilation, component import inspection, and source-level token scans.

### Route Mismatches

- Requested `/coach/cohorts/[id]` does not exist as a standalone route. The existing coach cohort surface is `src/app/coach/cohorts/[id]/edit/page.tsx`, and that surface was styled.
- Milestone 7 has `src/app/coach/explorations/actions.ts` and `src/app/coach/explorations/loading.tsx`, but no full `/coach/explorations` page route. The existing loading/support surface was styled; no new route was created.

### Regression Commands

- `npm.cmd test`: passed, 7 files / 97 tests.
- `npm.cmd run lint`: passed, no warnings or errors.
- `npm.cmd run build`: passed, production routes generated successfully.
- `npm.cmd run prisma:validate`: passed.

## Follow-up Rendered QA Notes

Recorded on 2026-06-30 after completing the remaining authenticated desktop/mobile visual checks.

### Browser QA Evidence

- Automation script: `.gstack/design-reports/nebula-visual-system-2026-06-30/visual-authenticated-qa.mjs`
- Result JSON: `.gstack/design-reports/nebula-visual-system-2026-06-30/visual-authenticated-qa-results.json`
- Screenshot directory: `.gstack/design-reports/nebula-visual-system-2026-06-30/screenshots/`

Rendered desktop screenshots were captured for:

- `/auth/signin`
- `/auth/signup`
- `/programs`
- `/programs/cmqylhstw0003s6u0ujcgm5v6`
- `/my-programs`
- `/coach/programs`
- `/coach/programs/new`
- `/coach/programs/cmqylhstw0003s6u0ujcgm5v6`
- `/coach/cohorts/cmqylhsv70005s6u0lahui70y/edit`
- `/admin`
- `/admin/coaches`
- `/admin/coaches/new`

Rendered mobile screenshots were captured for:

- `/auth/signin`
- `/auth/signup`
- `/programs`
- `/programs/cmqylhstw0003s6u0ujcgm5v6`
- `/my-programs`

### Rendered QA Result

- Auth pages rendered without the authenticated shell while logged out, with paper background and Fraunces page headings.
- Student, coach, and admin pages rendered the ink navigation shell with role-aware links and active states.
- Coach cohort edit pages now map back to the coach Programs active nav state.
- Admin nested routes now select the most specific active nav item: `/admin/coaches` highlights Coaches and `/admin/coaches/new` highlights Create User.
- SessionRail rendered from the shared component on `/programs/[id]`, `/my-programs`, and `/coach/cohorts/[id]/edit`.
- Mobile SessionRail rendered as the stacked layout on student program detail and my-programs views.
- Keyboard focus on auth input controls was verified with signal outline: `outlineColor: rgb(232, 163, 61)`.

### Fixes Applied During Follow-up QA

- Added a stable `data-session-rail` attribute to the shared `SessionRail` root for rendered QA verification.
- Replaced input focus ring utilities with explicit signal outline utilities so computed focus styling is visible.
- Updated role navigation active-state matching to prefer the most specific route and map coach cohort edit routes back to Programs.

### Final Regression Commands

- `npm.cmd test`: passed, 7 files / 97 tests.
- `npm.cmd run lint`: passed, no warnings or errors.
- `npm.cmd run build`: passed, production routes generated successfully.
- `npm.cmd run prisma:validate`: passed.
