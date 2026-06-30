# Data Model: Premium SaaS Redesign

This feature does not add or modify persisted database models. The entities below describe visual and interaction contracts that must remain consistent across the app.

## VisualTokenSet

**Purpose**: Defines the v2 visual language used by pages and shared components.

**Fields**:

- `canvas`: page background role.
- `surface`: cards, forms, and navigation background role.
- `ink`: primary text role.
- `graphite`: secondary text, borders, dividers, and neutral line role.
- `accent`: teal primary action and next-upcoming session role.
- `success`: completed, published, open, or positive status role.
- `danger`: error, closed, destructive, or invalid state role.
- `sansFamily`: single display/body type family.
- `monoFamily`: data type family retained for dates, order values, ids, timestamps, and counts.

**Validation rules**:

- No v1 hex values may remain in product code: `#14213D`, `#FAF8F4`, `#E8A33D`, `#5B6472`, `#4F7A5B`, `#B3492F`.
- No Fraunces display token may remain.
- No ad hoc page-level hex values should bypass the named token roles.

## NavigationShell

**Purpose**: Authenticated app frame for role-aware navigation.

**Fields**:

- `brandLabel`: Nebula identity shown on the left.
- `role`: STUDENT, COACH, or ADMIN.
- `links`: role-appropriate navigation destinations.
- `accountAction`: sign-out or equivalent account action.
- `activeDestination`: destination highlighted for the current page.

**Relationships**:

- Reads role and user display data from the existing authenticated session.
- Wraps all authenticated page content through the root layout.

**Validation rules**:

- Must render as a top navigation bar, never a left sidebar.
- Must not expose links that do not belong to the user's role.
- Must remain usable at mobile widths.

## SessionRailPresentation

**Purpose**: Shared schedule visualization for cohort session progress.

**Fields**:

- `sessions`: ordered schedule items from the existing schedule rail data.
- `state`: completed, next-upcoming, or future for each session.
- `position`: proportional desktop position based on date range.
- `mobileLayout`: stacked vertical layout.

**Relationships**:

- Used by `/programs/[id]`.
- Used by `/my-programs`.
- Used by the coach cohort operational page.
- Sourced from existing schedule data logic, not from per-page duplicated formatting.

**Validation rules**:

- Completed sessions use success.
- Next-upcoming session uses accent.
- Future sessions use hollow graphite outline.
- Desktop connector is a thin graphite line.
- Mobile layout stacks without horizontal overflow.
- Component source remains a single shared file.

## PageSurface

**Purpose**: A scoped page or page region that adopts v2 layout, color, type, and state styling.

**Fields**:

- `route`: scoped route or route group.
- `pageType`: auth, student, coach, admin, exploration, error, loading, or empty state.
- `surfaceElements`: cards, forms, tables, filters, stat cards, rosters, and panels.
- `interactiveElements`: links, buttons, inputs, selects, textareas, toggles, and checkboxes.

**Validation rules**:

- Uses canvas/surface/ink/graphite/accent/success/danger roles consistently.
- Uses visible focus states on interactive elements.
- Uses mono type only for data-like values.
- Preserves existing data and actions for the route.

## State Transitions

No persisted state transitions are introduced. Visual state mapping changes only:

- `published/open/completed` visual states move from v1 moss to v2 success.
- `next-upcoming/primary action` visual states move from v1 signal to v2 accent.
- `error/closed/destructive` visual states move from v1 rust to v2 danger.
- `secondary/border/future` visual states move from v1 slate to v2 graphite.
