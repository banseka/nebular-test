# Data Model: Visual Design System Implementation

**Date**: 2026-06-29
**Feature**: 010-visual-design-system

No database schema changes are planned. The entities below describe UI/data shapes used by the visual layer.

## DesignTokenSet

Represents the visual vocabulary from `DESIGN_SYSTEM.md`.

Fields:

- `ink`: primary nav background and heading text token
- `paper`: page background token
- `signal`: primary action and active/upcoming-session token
- `slate`: secondary text, borders, dividers, inactive token
- `moss`: success/open/published/past-session token
- `rust`: error/closed/destructive token
- `displayFont`: Fraunces, for page-level/program-level headings only
- `bodyFont`: Inter or IBM Plex Sans, for body/form content
- `monoFont`: IBM Plex Mono, for dates, session order, identifiers, timestamps, and count-like schedule data

Validation rules:

- Product UI components must reference tokens, not scattered page-level hex values.
- No additional product color tokens are introduced during this milestone.

## AuthenticatedShell

Represents the role-aware authenticated page frame.

Fields:

- `userName`
- `role`: STUDENT, COACH, or ADMIN
- `navLinks`: role-specific navigation links
- `activePath`
- `content`
- `mobileState`: collapsed or expanded

Validation rules:

- Nav links differ by role.
- Active link state is visible.
- Keyboard focus is visible on links and actions.
- Mobile layout does not overlap page content.
- Shell visibility does not replace server-side authorization.

## SessionRailData

Shared schedule shape consumed by the SessionRail component.

Fields:

- `cohortId`
- `cohortStartDate`
- `cohortEndDate`
- `sessions`: ordered list of `SessionRailItem`

Validation rules:

- `sessions` are displayed in ascending order.
- Desktop placement is proportional to each session date within the cohort date range.
- Mobile placement is vertical and stacked.
- Empty or missing session lists show a designed empty state rather than a broken rail.

## SessionRailItem

Represents one visual node on the SessionRail.

Fields:

- `id`
- `order`
- `title`
- `dateTime`
- `durationMinutes`
- `state`: past, current, or future

Validation rules:

- Order uses mono typography.
- Date uses mono typography.
- Past state uses moss.
- Current/next-upcoming state uses signal.
- Future state uses slate.

## PageSurface

Represents each rendered route or equivalent surface included in visual QA.

Fields:

- `path`
- `roleContext`: logged-out, STUDENT, COACH, ADMIN, or shared authenticated
- `surfaceType`: auth, list, detail, form, dashboard, roster, loading, empty, or error
- `usesAuthenticatedShell`
- `usesDesignTokens`
- `hasVisibleFocusStates`
- `routeMismatchNote`: optional documentation if the requested path differs from current route inventory

Validation rules:

- Existing equivalent surfaces are styled instead of creating new routes.
- Auth pages do not use the authenticated shell but must use the same token/type system.
- All interactive elements expose visible keyboard focus.
