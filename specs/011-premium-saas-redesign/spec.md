# Feature Specification: Premium SaaS Redesign

**Feature Branch**: `011-premium-saas-redesign`

**Created**: 2026-06-30

**Status**: Draft

**Input**: User description: "Milestone 11 - Premium SaaS Redesign. Replace the v1 design system (warm/editorial: left nav, paper/serif/signal-accent palette) with the v2 direction in DESIGN_SYSTEM.md: top nav, canvas/surface/ink/graphite/accent(teal)/success/danger palette, single weight-differentiated sans family (Geist or General Sans) for display+body, IBM Plex Mono retained for dates/session-order/ids. Apply across all existing pages: /auth/signin, /auth/signup, /programs, /programs/[id], /my-programs, /coach/programs, /coach/programs/new, /coach/programs/[id], /coach/cohorts/[id], /admin, Exploration views. Specific changes from v1: replace left sidebar nav with a top nav bar; replace all v1 color tokens; replace Fraunces + Inter pairing with single sans family; restyle shared SessionRail per v2; keep mono type for data. Done when no v1 hex values remain, top nav replaces left nav on every authenticated page, SessionRail remains one shared component, and visual inspection matches v2."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Experience the Premium Navigation Shell (Priority: P1)

As any authenticated user, I want the product to feel like a polished SaaS application with a compact top navigation bar, so that moving between role-specific areas feels consistent, modern, and professional.

**Why this priority**: The navigation shell is visible on every authenticated page and is the clearest signal that the v1 left-sidebar visual direction has been replaced.

**Independent Test**: Sign in as a student, coach, and admin; visit each role's primary pages; confirm each authenticated page has a top navigation bar with the Nebula logo on the left and role-aware links aligned to the right, with no left sidebar visible.

**Acceptance Scenarios**:

1. **Given** a logged-in student, **When** the student visits `/programs`, `/programs/[id]`, or `/my-programs`, **Then** the page shows the v2 top navigation bar and does not show the v1 left sidebar.
2. **Given** a logged-in coach, **When** the coach visits `/coach/programs`, `/coach/programs/new`, `/coach/programs/[id]`, `/coach/cohorts/[id]`, or Exploration views, **Then** the page shows coach-appropriate top navigation links and does not show the v1 left sidebar.
3. **Given** a logged-in admin, **When** the admin visits `/admin`, **Then** the dashboard uses the same v2 top navigation shell as the rest of the authenticated app.

---

### User Story 2 - See a Cohesive Premium Visual System (Priority: P1)

As a user browsing, enrolling, coaching, or administering the platform, I want every page to share the same premium SaaS palette and typography, so that the product feels coherent instead of assembled from multiple design passes.

**Why this priority**: The redesign is only successful if the old warm/editorial palette and serif typography are fully removed from the visible product.

**Independent Test**: Inspect every listed page at desktop and mobile widths and confirm the v2 canvas, surface, ink, graphite, accent, success, and danger tokens are used consistently; confirm headings and body text use one sans family with weight variation; confirm dates, session order numbers, and identifiers retain mono styling.

**Acceptance Scenarios**:

1. **Given** any listed page, **When** the page is rendered, **Then** the page uses v2 colors and contains no visible v1 warm/editorial colors.
2. **Given** any page heading, body copy, form label, table cell, or navigation item, **When** typography is inspected, **Then** display and body copy use a single sans family with weight differentiation rather than a serif-plus-sans pairing.
3. **Given** dates, session order numbers, timestamps, or ids, **When** typography is inspected, **Then** those data elements remain in mono type.

---

### User Story 3 - Track Sessions with the v2 Session Rail (Priority: P2)

As a student or coach, I want the session timeline to remain the product's signature scheduling element while matching the new premium SaaS visual language, so that cohorts still feel structured and easy to scan.

**Why this priority**: SessionRail is the core visual mechanic of the product and must survive the redesign as one shared experience rather than diverging by page.

**Independent Test**: Visit `/programs/[id]`, `/my-programs`, and the coach cohort page for the same cohort; confirm the SessionRail looks and behaves the same in all three places and reflects completed, next-upcoming, and future sessions with v2 states.

**Acceptance Scenarios**:

1. **Given** a cohort with completed, next-upcoming, and future sessions, **When** the rail is viewed, **Then** completed sessions show the success state, the next-upcoming session shows the accent state, and future sessions show a hollow graphite outline.
2. **Given** the same cohort shown on `/programs/[id]`, `/my-programs`, and the coach cohort page, **When** the SessionRail is inspected, **Then** all three pages use the same shared SessionRail source and no forked rail exists.
3. **Given** the rail is viewed on a mobile-width screen, **When** the schedule is displayed, **Then** it stacks vertically without horizontal overflow or broken spacing.

---

### User Story 4 - Preserve Existing Product Flows During the Redesign (Priority: P2)

As a user, I want all existing auth, browsing, coaching, admin, and exploration flows to continue working while the interface changes, so that the redesign improves presentation without changing business behavior.

**Why this priority**: This milestone is visual and structural only; it must not alter enrollment, program ownership, role access, cohort rules, or exploration behavior.

**Independent Test**: Complete representative student, coach, and admin navigation flows after the redesign and confirm behavior remains unchanged apart from visual presentation.

**Acceptance Scenarios**:

1. **Given** the redesigned app, **When** a student browses programs or views enrolled cohorts, **Then** the same data and actions remain available as before.
2. **Given** the redesigned app, **When** a coach manages programs, cohorts, sessions, or explorations, **Then** the same data and actions remain available as before.
3. **Given** the redesigned app, **When** an admin views the dashboard or coach management pages, **Then** the same data and actions remain available as before.

### Edge Cases

- If a user is logged out and visits `/auth/signin` or `/auth/signup`, the auth pages must use the v2 public-page visual treatment without showing role-aware authenticated navigation.
- If an authenticated user has only one or two role-specific links, the top navigation must still balance logo, role identity, and actions without awkward empty space.
- If a mobile viewport cannot fit all role links in one row, navigation must collapse or wrap in a deliberate, usable way without hiding required destinations.
- If a cohort has no sessions or no enrollments, empty states must use the v2 color and typography system rather than falling back to unstyled content.
- If danger or error states appear, they must use the v2 danger token rather than any v1 rust styling.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST replace the v1 left sidebar navigation with a v2 top navigation bar on every authenticated page.
- **FR-002**: The top navigation MUST show the Nebula logo or product mark on the left and role-aware links and account actions aligned to the right.
- **FR-003**: The top navigation MUST support STUDENT, COACH, and ADMIN role link sets without exposing links inappropriate for the signed-in role.
- **FR-004**: The system MUST apply the v2 palette across all existing pages listed in scope: `/auth/signin`, `/auth/signup`, `/programs`, `/programs/[id]`, `/my-programs`, `/coach/programs`, `/coach/programs/new`, `/coach/programs/[id]`, `/coach/cohorts/[id]`, `/admin`, and Exploration views.
- **FR-005**: The system MUST remove all v1 color values from the product codebase and visual output: `#14213D`, `#FAF8F4`, `#E8A33D`, `#5B6472`, `#4F7A5B`, and `#B3492F`.
- **FR-006**: The system MUST use the v2 color roles consistently: canvas for page backgrounds, surface for cards/forms/nav, ink for primary text, graphite for secondary text, borders, and neutral lines, accent for primary actions and next-upcoming schedule states, success for completed/published/open states, and danger for errors, closed states, and destructive actions.
- **FR-007**: The system MUST replace the v1 serif-plus-sans typography pairing with one sans family for display and body content, using weight and size differences rather than multiple families for hierarchy.
- **FR-008**: The system MUST retain mono typography for dates, session order numbers, ids, counts, timestamps, and other data-like schedule or roster values.
- **FR-009**: The shared SessionRail MUST be restyled to match the v2 direction: thin graphite connector line, small filled circle nodes, accent for next-upcoming sessions, success for completed sessions, and hollow graphite outline for future sessions.
- **FR-010**: The SessionRail MUST remain a single shared source reused across `/programs/[id]`, `/my-programs`, and the coach cohort page; the redesign MUST NOT introduce separate reimplementations for each page.
- **FR-011**: The redesign MUST preserve all existing role authorization, data visibility, enrollment, program management, cohort, session, admin, and exploration behavior.
- **FR-012**: All interactive elements MUST have visible keyboard focus states that match the v2 visual system.
- **FR-013**: The redesigned interface MUST be responsive: the top navigation must remain usable on mobile, and SessionRail must stack vertically on mobile without horizontal overflow.
- **FR-014**: Empty, error, loading, and not-found states across scoped pages MUST use the v2 token system and typography.
- **FR-AUTH**: System MUST authorize every role-gated operation server-side.
- **FR-VALIDATION**: System MUST validate every mutation input with zod.
- **FR-INVARIANTS**: System MUST enforce relevant business invariants in server/data-layer logic, not only in the UI.

### Key Entities

- **Visual Design Token Set**: The named colors and typography roles that define the v2 product appearance across pages, components, status badges, forms, tables, and states.
- **Navigation Shell**: The role-aware top navigation frame used by authenticated pages, including brand, role-specific links, and account actions.
- **SessionRail**: The shared cohort schedule visualization used on student-facing program detail, student enrolled-program views, and coach cohort management views.
- **Scoped Page Inventory**: The set of existing auth, student, coach, admin, and exploration pages that must visibly adopt the v2 system.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of scoped pages show the v2 visual system at desktop and mobile widths during visual QA.
- **SC-002**: 0 occurrences of the six v1 hex values remain in the product codebase after the redesign completion check.
- **SC-003**: 100% of authenticated scoped pages show a top navigation bar and 0 authenticated scoped pages show the v1 left sidebar.
- **SC-004**: SessionRail is verified as one shared source used in all three required page contexts, with no duplicate rail implementations found.
- **SC-005**: Keyboard-only navigation exposes a visible focus state for all tested links, buttons, inputs, selects, and textareas on representative auth, student, coach, and admin pages.
- **SC-006**: Mobile visual QA confirms no horizontal overflow on the top navigation or SessionRail in the scoped page set.
- **SC-007**: Representative student, coach, admin, and exploration smoke tests complete successfully after the redesign with no business-flow regression.

## Assumptions

- The current `DESIGN_SYSTEM.md` will be updated or interpreted as the v2 source of truth before implementation begins, because the repository copy observed during specification still describes the v1 warm/editorial direction.
- The coach cohort display requirement maps to the existing cohort operational surface, including the current `/coach/cohorts/[id]/edit` route if no separate `/coach/cohorts/[id]` view exists yet.
- The redesign is limited to visual system, navigation shell, component structure, and responsive behavior; it does not introduce new routes, schema changes, or new business rules.
- The selected single sans family is Geist or General Sans (weight-differentiated, display and body in one family), with IBM Plex Mono retained for data. Inter is explicitly not the selection — the user described a weight-differentiated single-family approach distinct from the v1 Inter + Fraunces pairing.
- `DESIGN_SYSTEM.md` has been updated to reflect the v2 direction as the source of truth before implementation begins.
- Existing automated business-rule tests remain the authority for non-visual behavior; this milestone adds visual and accessibility-oriented verification on top.
