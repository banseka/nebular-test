# Visual QA Contract: Premium SaaS Redesign

## Required Checks

1. Run a source grep for old v1 hex values:
   - `#14213D`
   - `#FAF8F4`
   - `#E8A33D`
   - `#5B6472`
   - `#4F7A5B`
   - `#B3492F`
   Expected result: zero product-code matches after implementation.

2. Run a source scan for old v1 typography:
   - `Fraunces`
   - `font-display` if it still maps to a serif family
   Expected result: no serif display usage remains.

3. Confirm SessionRail shared imports:
   - `/programs/[id]`
   - `/my-programs`
   - coach cohort operational page
   Expected result: all import `SessionRail` from the same shared component path.

4. Capture screenshots at desktop and mobile widths for scoped pages.

5. Inspect computed styles for representative elements:
   - top nav
   - page background
   - surface/card background
   - primary button
   - status badges
   - error state
   - SessionRail nodes
   - mono data values

6. Tab through representative pages:
   - `/auth/signin`
   - `/programs`
   - `/coach/programs/new`
   - `/admin`
   Expected result: every reached link, button, input, select, and textarea has a visible focus state.

## Required Evidence

- Screenshot filenames for every scoped route at desktop and mobile.
- Grep output proving old hex values are absent.
- Import scan output proving the SessionRail source is shared.
- Build output showing no Tailwind/PostCSS warnings.
- PASS/FAIL/NOT TESTED status for each visual requirement.

## Known Risk from Prior QA

The previous visual verification found that `/coach/cohorts/[id]` did not exist as an exact route while `/coach/cohorts/[id]/edit` did. Implementation and QA must explicitly resolve or report this route-surface mismatch.
