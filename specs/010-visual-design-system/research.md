# Research: Visual Design System Implementation

**Date**: 2026-06-29
**Feature**: 010-visual-design-system

## Decision: Diagnose Styling Pipeline Before Page Work

**Decision**: Start implementation by verifying Tailwind content coverage, global stylesheet directives, root layout import, and production build output. If rendered utility classes have no visual effect, repair the styling pipeline first and prove the fix with a simple rendered style check.

**Rationale**: The user explicitly identified a prior polish milestone that did not visually apply. A broken pipeline would make all page-level styling work look failed.

**Alternatives considered**:

- Redesign pages immediately: rejected because it could mask or amplify a pipeline failure.
- Only run `npm run build`: rejected because build success alone does not prove rendered styles visually apply.

## Decision: Tokenize Design System Once

**Decision**: Define `ink`, `paper`, `signal`, `slate`, `moss`, and `rust` once in the styling layer and use token names through page/components.

**Rationale**: The design system forbids ad-hoc colors. Central tokens also make route-wide styling consistent and easier to audit.

**Alternatives considered**:

- Inline hex values in components: rejected because it violates the design-system requirement and creates drift.
- Broad palette expansion: rejected because `DESIGN_SYSTEM.md` says no other colors introduced.

## Decision: Use Existing App Shell Instead of Route-Specific Navs

**Decision**: Evolve the existing root-session `NavBar` into a role-aware authenticated shell with left navigation, mobile collapse behavior, focus states, and content layout support.

**Rationale**: The root layout already loads session data and renders navigation. Centralizing the shell prevents duplicated navigation in student, coach, and admin pages.

**Alternatives considered**:

- Add separate navs in each role layout: rejected because it increases duplicated styling and active-state logic.
- Keep horizontal nav: rejected because the design system specifically requires persistent left navigation on authenticated pages.

## Decision: One SessionRail Component and Shared Schedule Shape

**Decision**: Create a shared SessionRail component and normalize schedule data into one reusable shape for `/programs/[id]`, `/my-programs`, and the existing coach cohort surface.

**Rationale**: The SessionRail is the signature element and the spec requires reuse. A shared shape prevents visual and data drift between student and coach views.

**Alternatives considered**:

- Three route-specific rails: rejected because the requirement explicitly forbids divergent implementations.
- A purely decorative rail without real dates: rejected because the rail must position nodes according to the actual cohort date range.

## Decision: No New Routes for Route Mismatches

**Decision**: If a requested path is absent, style the existing equivalent surface and document the mismatch. For example, if only `/coach/cohorts/[id]/edit` exists, it is treated as the coach cohort surface for this visual milestone.

**Rationale**: The user clarified Option A: do not create new routes; style existing equivalent surfaces and document mismatch.

**Alternatives considered**:

- Create missing routes to satisfy the list: rejected because the milestone is explicitly out of scope for route creation.
- Block implementation on missing paths: rejected because existing equivalent surfaces can still satisfy the visual intent.

## Decision: Validation Uses Build, Tests, Import Inspection, and Rendered Visual Review

**Decision**: Validate with `npm run build`, `npm run lint`, `npm test`, focused import inspection for SessionRail reuse, and rendered desktop/mobile inspection of listed pages.

**Rationale**: This milestone is visual and structural; automated business-rule tests should still pass, but visual correctness requires inspecting rendered output.

**Alternatives considered**:

- Rely only on code review: rejected because the done condition requires rendered verification.
- Add broad snapshot tests: deferred because this milestone needs direct visual QA and there is no existing visual test harness.
