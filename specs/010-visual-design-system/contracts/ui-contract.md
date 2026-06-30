# UI Contract: Visual Design System Implementation

**Date**: 2026-06-29
**Feature**: 010-visual-design-system

This contract defines visible behavior and reuse requirements for implementation and QA.

## Styling Pipeline Diagnostic Contract

Before page redesign work:

- Confirm Tailwind content paths include actual source files under `src/`.
- Confirm `src/app/globals.css` contains Tailwind base, components, and utilities directives.
- Confirm `src/app/layout.tsx` imports `src/app/globals.css`.
- Run production build and record whether PostCSS/Tailwind warnings appear.
- Render one simple styled surface and confirm utility styling visibly applies.

If utility classes render but have no visual effect, the pipeline is failed and must be fixed before continuing.

## Token Contract

Product UI colors must use the approved tokens:

| Token | Hex | Meaning |
| --- | --- | --- |
| `ink` | `#14213D` | Nav background, headings, primary text |
| `paper` | `#FAF8F4` | Page background |
| `signal` | `#E8A33D` | Primary action, active/upcoming session |
| `slate` | `#5B6472` | Secondary text, borders, inactive states |
| `moss` | `#4F7A5B` | Success, published, open, past/completed session |
| `rust` | `#B3492F` | Error, closed, destructive actions |

Acceptance:

- Tokens are defined once.
- Page components do not scatter ad-hoc hex values.
- Existing generic or undefined utility names are replaced with token-backed names or shared classes.

## Typography Contract

Acceptance:

- Fraunces is used only for page-level and program-level headings.
- Inter or IBM Plex Sans is used for body and form content.
- IBM Plex Mono is used for dates, session order numbers, IDs, timestamps, and count-like schedule data.
- Type scale remains restrained with a small set of heading/body/caption sizes.

## Authenticated Shell Contract

Applies to authenticated student, coach, and admin pages.

Acceptance:

- Left navigation uses ink background.
- Navigation text uses paper/slate token treatment.
- Links are role-aware.
- Current page has a visible active state.
- Hover and keyboard focus states are visible.
- Mobile layout collapses navigation without hiding content or trapping focus.
- The shell does not authorize data; existing server authorization remains the source of truth.

Role link expectations:

- STUDENT: programs list and enrolled programs.
- COACH: coach programs and any existing exploration surface/support.
- ADMIN: dashboard and admin management pages.

## SessionRail Contract

Required consumers:

- `/programs/[id]`
- `/my-programs`
- Existing coach cohort surface, currently represented by `/coach/cohorts/[id]/edit` if no `/coach/cohorts/[id]` page exists

Acceptance:

- All three consumers import the same shared SessionRail component.
- All three consumers pass the same normalized schedule data shape.
- A single shared data query/helper prepares schedule data when possible without duplicating schedule logic in each page.
- Desktop layout displays nodes horizontally along the cohort date range.
- Node position is proportional to actual session date within the cohort start/end range.
- Mobile layout switches to a vertical stacked rail.
- Each node displays order, short label, and date.
- Past sessions use moss, current/next-upcoming session uses signal, future sessions use slate.
- The component handles 2, 3, and 4 sessions.

## Page Coverage Contract

Existing surfaces to verify:

- `/auth/signin`
- `/auth/signup`
- `/programs`
- `/programs/[id]`
- `/my-programs`
- `/coach/programs`
- `/coach/programs/new`
- `/coach/programs/[id]`
- Existing coach cohort surface, documenting route mismatch if only `/coach/cohorts/[id]/edit` exists
- `/admin`
- Admin management pages under `/admin/coaches`
- Existing Exploration views/support from Milestone 7, documenting if no page surface exists

Acceptance:

- Each existing surface visibly reflects the token/type/layout system.
- Missing listed paths are documented and do not trigger new route creation.
- Empty, loading, error, validation, form, table, roster, and dashboard states are styled consistently.

## Validation Contract

Implementation is complete only when:

- Pipeline diagnostic result is recorded.
- Sign-in and signup pages are visually no longer bare.
- SessionRail import reuse is confirmed in the three required consumers.
- Desktop and mobile rendered QA verifies listed surfaces.
- `npm test`, `npm run lint`, `npm run build`, and `npm run prisma:validate` pass.
