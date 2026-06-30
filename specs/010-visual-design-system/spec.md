# Feature Specification: Visual Design System Implementation

**Feature Branch**: `[010-visual-design-system]`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description: "Milestone 10 - Visual Design System Implementation. Diagnose and fix the styling pipeline first, then apply DESIGN_SYSTEM.md across all existing pages from Milestones 1-9, including auth pages, authenticated role pages, navigation, SessionRail reuse, focus states, and mobile behavior. No new business logic, routes, or schema changes."

## Clarifications

### Session 2026-06-29

- Q: How should Milestone 10 handle listed routes that do not currently exist? -> A: Do not create new routes; style existing equivalent surfaces and document any route mismatch.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Styling Pipeline Is Proven Before Redesign (Priority: P1)

As a maintainer, I need confirmation that the styling system is actually being processed before any page redesign begins, so that visual work is not wasted on a broken build pipeline.

**Why this priority**: If utility classes or global styles are not being processed, page-level styling changes will appear broken even when component markup is correct. This must be diagnosed first.

**Independent Test**: Can be fully tested by checking the current styling configuration, global stylesheet, root import, and production build output, then rendering one simple styled page or page surface and confirming the style visibly applies.

**Acceptance Scenarios**:

1. **Given** the app is in its current pre-Milestone-10 state, **When** the styling pipeline is inspected, **Then** the report confirms whether content paths match real source locations, global style directives exist, global styles are imported by the root layout, and the production build has no style-processing warnings.
2. **Given** utility classes are present in rendered markup, **When** they produce no visible effect, **Then** the pipeline/configuration issue is fixed and verified with a simple rendered style check before broader redesign work starts.
3. **Given** the pipeline is confirmed working, **When** page styling remains visually bare, **Then** the remaining issue is classified as an application content/design gap and the design-system rollout proceeds.

---

### User Story 2 - Auth Pages Feel Designed (Priority: P1)

As a visitor signing in or signing up, I need the authentication pages to visibly match Nebula's design system, so that the first account experience feels trustworthy and complete.

**Why this priority**: Previous QA specifically flagged `/auth/signin` and `/auth/signup` as bare and compressed. These pages are high-visibility entry points.

**Independent Test**: Can be tested by visiting `/auth/signin` and `/auth/signup` on desktop and mobile and verifying the required color tokens, typography, spacing, form styling, error states, and keyboard focus states are visibly applied.

**Acceptance Scenarios**:

1. **Given** a logged-out visitor, **When** they open `/auth/signin`, **Then** the page uses the Nebula visual tokens and no longer appears bare or default-styled.
2. **Given** a logged-out visitor, **When** they open `/auth/signup`, **Then** the page uses the Nebula visual tokens and no longer appears bare or default-styled.
3. **Given** a keyboard user on either auth page, **When** they tab through links, inputs, and buttons, **Then** every interactive element has a visible focus state.

---

### User Story 3 - Authenticated Pages Share a Role-Aware Shell (Priority: P1)

As an authenticated student, coach, or admin, I need a consistent role-aware left navigation and page layout, so that every role-specific workflow feels like one coherent product instead of a collection of unrelated screens.

**Why this priority**: The design system requires a persistent ink left navigation and consistent paper content area across authenticated pages.

**Independent Test**: Can be tested by signing in as each role and visiting the listed pages, verifying the role-appropriate navigation links, active/hover/focus states, mobile collapse behavior, and consistent page surface styling.

**Acceptance Scenarios**:

1. **Given** a student is signed in, **When** they visit `/programs`, `/programs/[id]`, and `/my-programs`, **Then** they see the authenticated shell with student-appropriate navigation and consistent visual styling.
2. **Given** a coach is signed in, **When** they visit `/coach/programs`, `/coach/programs/new`, `/coach/programs/[id]`, the existing coach cohort surface, and Exploration views from Milestone 7, **Then** they see the authenticated shell with coach-appropriate navigation and consistent visual styling.
3. **Given** an admin is signed in, **When** they visit `/admin` and admin management pages, **Then** they see the authenticated shell with admin-appropriate navigation and consistent visual styling.
4. **Given** any authenticated role on a narrow screen, **When** the page loads, **Then** navigation collapses appropriately without hiding primary content or trapping keyboard focus.

---

### User Story 4 - Session Schedules Use One Signature Rail (Priority: P1)

As a student or coach viewing a cohort schedule, I need the same SessionRail experience wherever schedules appear, so that session order, date range, and progress are immediately understandable.

**Why this priority**: The SessionRail is the product's signature visual element and must not drift into three separate implementations.

**Independent Test**: Can be tested by inspecting `/programs/[id]`, `/my-programs`, and the coach cohort surface to confirm they all import the same shared SessionRail component and display session data consistently.

**Acceptance Scenarios**:

1. **Given** a published program has cohorts with sessions, **When** a user views `/programs/[id]`, **Then** each relevant cohort schedule uses the shared SessionRail to show numbered session nodes, labels, dates, and state.
2. **Given** a student is enrolled in cohorts, **When** they view `/my-programs`, **Then** their full session schedules use the same shared SessionRail component.
3. **Given** a coach views the existing coach cohort surface for a cohort they own, **When** the session schedule is shown, **Then** it uses the same shared SessionRail component, with roster or editing content presented around it rather than replacing it.
4. **Given** a mobile viewport, **When** any SessionRail appears, **Then** the rail switches to a vertical stacked layout rather than requiring horizontal scrolling.

---

### User Story 5 - Existing Pages Reflect the Design System Without Scope Creep (Priority: P2)

As a product reviewer, I need every existing Milestone 1-9 page to consistently use the visual system without introducing new routes, new business behavior, or schema changes.

**Why this priority**: The milestone is explicitly visual and structural; it should improve quality without changing domain behavior.

**Independent Test**: Can be tested by comparing the complete route inventory against rendered pages and verifying each existing page uses the documented color, typography, layout, form, table, card, empty, error, and focus treatments.

**Acceptance Scenarios**:

1. **Given** the app route inventory, **When** each existing route from Milestones 1-9 is rendered, **Then** it visibly uses the design tokens and typography rules from `DESIGN_SYSTEM.md`.
2. **Given** a listed milestone route does not currently exist, **When** scope is checked, **Then** implementation does not create a new route solely for this visual milestone, styles the existing equivalent surface when one exists, and documents the route inventory mismatch.
3. **Given** page content includes forms, tables, empty states, errors, and action buttons, **When** those states render, **Then** they use the same restrained Nebula visual language and visible focus treatment.

### Edge Cases

- The styling pipeline is broken even though utility classes appear in rendered markup; pipeline repair and a simple visual proof must happen before page redesign.
- A listed route differs from the actual route inventory; no new route is created just to satisfy this milestone, the existing equivalent surface is styled when one exists, and the mismatch is documented as part of implementation/QA.
- A page has no data, no enrollments, no programs, no cohorts, or no explorations; it must show a deliberate designed empty state.
- Error and validation messages must remain readable, role-appropriate, and visually consistent.
- Keyboard users must be able to see focus on every interactive control, including nav links, filter controls, form inputs, action buttons, and session controls.
- The SessionRail must remain legible for 2-session, 3-session, and 4-session cohorts, as well as unevenly spaced session dates.
- Mobile navigation and vertical SessionRail behavior must not overlap content or hide required actions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST perform and record a diagnostic pass before visual redesign work starts, covering styling content coverage, global stylesheet directives, root layout import, production build warnings, and one simple rendered proof that styles apply.
- **FR-002**: If the diagnostic pass finds that style classes or global styles are present but visually ineffective, the system MUST fix that pipeline problem before any page-specific redesign work is accepted.
- **FR-003**: If the diagnostic pass confirms the styling pipeline works, the system MUST classify remaining bare pages as a design/content gap and proceed with the design-system rollout.
- **FR-004**: The system MUST define the design-system color tokens once and use only the `ink`, `paper`, `signal`, `slate`, `moss`, and `rust` palette for product UI colors, with no scattered ad-hoc hex values in page components.
- **FR-005**: The system MUST use the specified typography roles: Fraunces only for page-level and program-level headings, Inter or IBM Plex Sans for body/form content, and IBM Plex Mono for dates, session order values, identifiers, timestamps, and count-like schedule data.
- **FR-006**: The system MUST provide a persistent role-aware authenticated navigation shell with ink background, paper/slate text, visible active states, visible hover states, visible focus states, and role-appropriate links.
- **FR-007**: The authenticated navigation shell MUST appear on all existing authenticated pages for student, coach, and admin workflows.
- **FR-008**: The navigation shell MUST collapse appropriately on mobile while preserving access to role navigation and avoiding overlap with page content.
- **FR-009**: `/auth/signin` and `/auth/signup` MUST be redesigned so they are no longer bare, compressed, or default-styled.
- **FR-010**: The system MUST provide one shared SessionRail component for cohort session schedules rather than separate schedule rail implementations per page.
- **FR-011**: `/programs/[id]`, `/my-programs`, and the existing coach cohort surface MUST use the same shared SessionRail component and the same shared schedule data query/shape.
- **FR-012**: SessionRail MUST show one numbered node per session, connected by a line, with each node displaying session order, short label, and date.
- **FR-013**: SessionRail MUST position nodes proportionally along the cohort's actual date range on desktop and switch to a vertical stacked layout on mobile.
- **FR-014**: SessionRail MUST distinguish past sessions, the next upcoming session, and future sessions using the design-system state colors.
- **FR-015**: Existing pages from Milestones 1-9 MUST visually reflect the design system: `/auth/signin`, `/auth/signup`, `/programs`, `/programs/[id]`, `/my-programs`, `/coach/programs`, `/coach/programs/new`, `/coach/programs/[id]`, the existing coach cohort surface, `/admin`, admin management pages, and Exploration views/support from Milestone 7.
- **FR-016**: Forms, tables, cards, stat summaries, rosters, filters, empty states, loading states, errors, and validation states MUST use the same restrained tokenized visual language.
- **FR-017**: All interactive elements MUST have visible keyboard focus states.
- **FR-018**: The milestone MUST NOT add new business logic, new routes, or schema changes.
- **FR-019**: Existing authorization, enrollment, cohort, session, exploration, and admin behavior MUST remain unchanged after the visual update.
- **FR-020**: If a requested page path is absent from the route inventory, the milestone MUST document that mismatch and style the existing equivalent surface when available rather than creating a new route.
- **FR-AUTH**: System MUST authorize every role-gated operation server-side.
- **FR-VALIDATION**: System MUST validate every mutation input with zod.
- **FR-INVARIANTS**: System MUST enforce relevant business invariants in server/data-layer logic, not only in the UI.

### Key Entities *(include if feature involves data)*

- **Design Token Set**: The approved visual vocabulary for color, typography roles, spacing tone, borders, state color meaning, and focus treatment.
- **Authenticated Navigation Shell**: The persistent role-aware layout frame that wraps authenticated student, coach, and admin pages.
- **SessionRail**: A reusable schedule visualization for cohort sessions, showing session order, title, date, relative placement, and temporal state.
- **Page Surface**: Any existing route or state that must visually conform to the design system, including auth, student, coach, admin, loading, empty, and error states.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of listed existing pages render with visible design-system colors, typography roles, spacing, and focus states in desktop review.
- **SC-002**: 100% of listed existing pages render without overlapping navigation, hidden primary actions, or unreadable content in mobile review.
- **SC-003**: `/auth/signin` and `/auth/signup` pass visual QA as deliberately styled pages rather than bare/default pages.
- **SC-004**: `/programs/[id]`, `/my-programs`, and the existing coach cohort surface all use one shared SessionRail component, confirmed by import inspection.
- **SC-005**: SessionRail displays correct session order, labels, dates, and state colors for cohorts with 2, 3, and 4 sessions.
- **SC-006**: The styling diagnostic is completed before redesign work and records whether the root cause was pipeline/configuration or unstyled page content.
- **SC-007**: Production build and existing automated tests pass after the visual update.
- **SC-008**: No new business route, schema change, role permission change, enrollment rule change, cohort rule change, or exploration rule change is introduced by this milestone.

## Assumptions

- `DESIGN_SYSTEM.md` is the source of truth for visual tokens, type roles, layout tone, SessionRail behavior, and restraint rules.
- The project should continue using the existing source tree and route inventory; this milestone improves existing UI rather than expanding product scope.
- The route name `/coach/cohorts/[id]` in the request refers to the existing coach cohort detail/roster/edit surface. If only `/coach/cohorts/[id]/edit` is present during planning, the visual work applies to that existing surface without creating a new route, and the mismatch is documented.
- Milestone 7 exploration work may include server-action/domain support even if a full page is absent; visual work should cover existing Exploration views or explicitly document that no view exists.
- Existing role authorization and domain invariants remain server-owned and are not relaxed by the visual shell or navigation.
