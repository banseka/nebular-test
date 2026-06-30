# Feature Specification: Polish Pass

**Feature Branch**: `008-polish-pass`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description: "Milestone 8 — Polish Pass. Tighten UX and test coverage across all existing pages. No new business features."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consistent Loading, Empty, and Error States (Priority: P1)

Every page that fetches data must show a visible, purpose-built state while loading, when empty, and on error — never a blank screen. A shared EmptyState component replaces the ad-hoc `<p>` tags scattered across pages. Each list page gets a distinct empty message relevant to its context (e.g. "You haven't enrolled in any programs yet" on /my-programs, not generic "No data").

**Why this priority**: Blank screens during fetch and silent empty lists are the most common source of user confusion and perceived brokenness. This is the foundation for all other polish.

**Independent Test**: Load every page that fetches data. Verify a skeleton/loading indicator appears before data renders. Verify each list page shows a context-specific empty message when the list is empty. Trigger a server error (e.g. corrupt database state) and verify a clean error page renders instead of a raw stack trace or blank screen.

**Acceptance Scenarios**:

1. **Given** a student is logged in, **When** they navigate to /my-programs and data is still loading, **Then** a skeleton/loading state is visible before enrollment data appears.
2. **Given** a student is logged in, **When** they navigate to /my-programs and have no enrollments, **Then** the message "You haven't enrolled in any programs yet" is displayed with a "Browse programs" link.
3. **Given** a coach is logged in, **When** they navigate to /coach/programs and have no programs, **Then** the message "You haven't created any programs yet" is displayed with a "Create a program" link.
4. **Given** an admin is logged in, **When** they navigate to /admin and the dashboard data fails to load, **Then** a user-friendly error message is displayed instead of a blank page or raw stack trace.
5. **Given** any user, **When** a server action fails (e.g. enrollment fails due to capacity), **Then** the error message is displayed inline near the form that triggered it, not only in the console.

---

### User Story 2 - Styled Authentication Pages (Priority: P1)

The /auth/signin and /auth/signup pages must be visually consistent with the rest of the application — proper layout, spacing, card container, and Tailwind styling matching the design language of programs, admin, and coach pages.

**Why this priority**: ISSUE-003 from M1 QA. Auth pages are the first impression for new users. Unstyled/compressed forms in the top-left corner undermine trust and perceived quality.

**Independent Test**: Navigate to /auth/signin and /auth/signup. Verify both pages are centered, properly spaced, styled with Tailwind to match the rest of the app, and functionally correct (form submission, error display, redirect).

**Acceptance Scenarios**:

1. **Given** a user visits /auth/signin, **When** the page loads, **Then** the form is centered on the page with proper spacing, card styling, and visual hierarchy matching the rest of the app.
2. **Given** a user visits /auth/signup, **When** the page loads, **Then** the form is centered on the page with proper spacing, card styling, and visual hierarchy matching the rest of the app.
3. **Given** a user submits the sign-in form with invalid credentials, **When** the error is shown, **Then** the error message appears inline with proper styling (not raw red text).
4. **Given** a user submits the sign-up form with an email that already exists, **When** the error is shown, **Then** the error message appears inline with proper styling.

---

### User Story 3 - Role-Based Top-Level Navigation (Priority: P1)

A consistent top-level navigation bar must appear on every authenticated page, reflecting the logged-in user's role. Students see: Programs / My Programs. Coaches see: My Programs / Explorations. Admins see: Dashboard. A visible sign-out action must be present.

**Why this priority**: Without navigation, users have no way to discover features or move between pages except by typing URLs. This is a basic usability requirement.

**Independent Test**: Log in as each role (STUDENT, COACH, ADMIN). Verify the nav bar shows the correct links for that role. Verify the sign-out link works and redirects to /auth/signin.

**Acceptance Scenarios**:

1. **Given** a student is logged in, **When** they view any page, **Then** the navigation bar shows "Programs" and "My Programs" links, plus a "Sign out" action.
2. **Given** a coach is logged in, **When** they view any page, **Then** the navigation bar shows "My Programs" and "Explorations" links, plus a "Sign out" action.
3. **Given** an admin is logged in, **When** they view any page, **Then** the navigation bar shows "Dashboard" link, plus a "Sign out" action.
4. **Given** a user clicks "Sign out", **When** the action completes, **Then** they are redirected to /auth/signin.

---

### User Story 4 - Automated Business Rule Test Coverage (Priority: P2)

Every business rule implemented across Milestones 1-7 must have a direct, explicit automated test. This includes: role-forgery on signup, cross-coach ownership (programs, cohorts, sessions, explorations), cohort capacity / full-cohort enforcement (including concurrent enrollment), session count / date-range / order enforcement, enrollment duplicate prevention, exploration enrollment-gating, and admin/coach role guards across every protected route. A full coverage report must confirm no gaps.

**Why this priority**: The existing test suite covers many rules but may rely on incidental coverage. Explicit tests per rule prevent regressions and catch missing enforcement when refactoring.

**Independent Test**: Run `npx vitest run --coverage`. Review the coverage report. For each business rule listed in the acceptance scenarios, confirm a test exists with a descriptive name that directly validates that rule.

**Acceptance Scenarios**:

1. **Given** the test suite runs, **When** coverage is measured, **Then** every business rule listed below has at least one test with a descriptive name:
   - Role-forgery on signup (student cannot self-register as COACH or ADMIN)
   - Cross-coach ownership: program, cohort, session, exploration
   - Cohort capacity enforcement (max participants)
   - Full-cohort rejection
   - Concurrent enrollment (two students enrolling simultaneously in a full cohort)
   - Session count matches program's sessionsCount at creation
   - Session dates within cohort date range
   - Session order sequential with no gaps or duplicates
   - Post-creation session edit invariants (date range, order)
   - Enrollment duplicate prevention
   - Exploration enrollment-gating (unenrolled student gets 404)
   - Admin role guard on /admin routes
   - Coach role guard on /coach routes
2. **Given** the coverage report runs, **When** any of the above rules lacks a direct test, **Then** a new test is added rather than assuming incidental coverage.

---

### User Story 5 - Form Validation Error UX (Priority: P2)

Every mutation (create program, create cohort, edit sessions, enroll, create exploration, submit response, add feedback) must show clear success or error feedback to the user. No silent failures. No errors that only appear in the console. Form-level validation errors must render inline near the relevant field, not just as a generic toast.

**Why this priority**: Users cannot fix problems they cannot see. Inline validation errors and explicit success states are essential for trust and task completion.

**Independent Test**: Trigger every mutation in the app. For each, verify: on success, a clear success indicator is shown. On validation error, the specific field error appears near that field. On server error, a user-friendly message is shown (not a blank page or console-only error).

**Acceptance Scenarios**:

1. **Given** a coach creates a program with a missing title, **When** they submit the form, **Then** a validation error appears near the title field indicating it is required.
2. **Given** a coach creates a cohort with an end date before the start date, **When** they submit the form, **Then** a validation error appears near the end date field.
3. **Given** a student enrolls in a cohort that is already full, **When** the enrollment action completes, **Then** an error message is displayed indicating the cohort is full.
4. **Given** a coach successfully creates a program, **When** the action completes, **Then** a success message is shown before redirecting to the program detail page.
5. **Given** a student submits an exploration response with text exceeding 5000 characters, **When** they submit the form, **Then** a validation error appears near the response field.

---

### User Story 6 - Error Boundaries and 404 Page (Priority: P2)

A top-level error boundary must catch unexpected server errors and render a clean error page instead of a raw stack trace or blank screen. A custom 404 page must be present for unknown routes.

**Why this priority**: Unhandled errors and missing 404 pages make the app feel broken and unprofessional.

**Independent Test**: Trigger an unhandled error in a server component (e.g. throw in a page). Verify the error boundary catches it and shows a clean message. Navigate to a non-existent URL. Verify a custom 404 page is shown.

**Acceptance Scenarios**:

1. **Given** a user navigates to a non-existent URL, **When** the page loads, **Then** a custom 404 page is displayed with a link back to the home page.
2. **Given** an unexpected server error occurs in a page, **When** the error is thrown, **Then** a user-friendly error page is rendered instead of a raw stack trace.
3. **Given** a user is on an error page, **When** they click a "try again" or "go home" link, **Then** they are navigated to a working page.

---

### Edge Cases

- What happens when the network is slow and the loading state must be visible for more than a few seconds?
- How does the system handle a server action that throws an unexpected error type (not a DomainError)?
- What happens if the user's session expires mid-page — does the nav reflect the signed-out state?
- How does the system handle a form submission where both client-side and server-side validation disagree?
- What happens when a page loads data that exists but is in an unexpected state (e.g. cohort with 0 sessions)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every page that fetches server-side data MUST display a loading indicator (skeleton or spinner) while data is being fetched, implemented via Suspense boundaries or equivalent.
- **FR-002**: A shared `EmptyState` component MUST be created and used across all list pages, accepting a title and optional description and CTA link.
- **FR-003**: Each list page MUST provide a distinct, context-specific empty message (not a generic "No data").
- **FR-004**: Every server action MUST return a structured result (success/error) that the calling page can render as inline feedback.
- **FR-005**: The /auth/signin and /auth/signup pages MUST be restyled with Tailwind CSS to match the app's visual language — centered card layout, consistent spacing, styled inputs and buttons.
- **FR-006**: A top-level navigation bar MUST be added to the root or authenticated layout, showing role-appropriate links and a sign-out action.
- **FR-007**: A root `error.tsx` MUST be created to catch unhandled server errors and render a user-friendly error page.
- **FR-008**: A custom `not-found.tsx` MUST be created to display a branded 404 page.
- **FR-009**: Form validation errors MUST render inline near the relevant field, not only in a generic toast.
- **FR-010**: The test suite MUST include direct, named tests for every business rule listed in the acceptance scenarios of User Story 4.
- **FR-011**: A Vitest coverage report MUST be generated and reviewed to identify any business rules lacking explicit test coverage.
- **FR-012**: Every mutation MUST show a visible success or error state to the user — no silent failures.
- **FR-013**: The existing `formatEnum()` helper MUST be deduplicated into a shared utility.
- **FR-014**: The `admin/coaches/page.tsx` direct Prisma call MUST be replaced with a domain function for consistency.

### Key Entities

No new data entities. This milestone operates on existing entities (User, Program, Cohort, Session, Enrollment, Exploration, ExplorationSubmission) and their UI presentation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every page that fetches data shows a loading state within 200ms of navigation (no blank screens).
- **SC-002**: Every list page with zero items displays a context-specific empty message with a relevant CTA.
- **SC-003**: 100% of mutations show explicit success or error feedback in the UI.
- **SC-004**: /auth/signin and /auth/signup are visually consistent with the rest of the app (centered, styled, matching spacing).
- **SC-005**: All three roles (STUDENT, COACH, ADMIN) see a navigation bar with role-appropriate links on every authenticated page.
- **SC-006**: Sign-out is accessible from the navigation bar on every authenticated page.
- **SC-007**: An unhandled server error renders a clean error page — zero raw stack traces in the browser.
- **SC-008**: A non-existent URL renders a custom 404 page.
- **SC-009**: Vitest coverage report shows explicit tests for every business rule listed in User Story 4.
- **SC-010**: Form validation errors appear inline near the failing field in every form.

## Assumptions

- The existing Tailwind CSS setup in `globals.css` and `tailwind.config` is sufficient for styling — no new CSS framework or component library is needed.
- Server components are the default rendering strategy; Suspense boundaries with `loading.tsx` files are the appropriate mechanism for loading states.
- The existing Next.js App Router conventions (error.tsx, not-found.tsx, loading.tsx) are the correct patterns for error boundaries and loading states.
- The existing `next-auth` session and `signIn`/`signOut` functions are sufficient for the navigation sign-out action.
- No schema changes are required — this milestone is purely UI polish, test coverage, and error handling.
- The current 7 test files provide a baseline; new tests follow the same patterns (direct Prisma queries, no mocking, Vitest).

## Clarifications

### Session 2026-06-29

- Q: Should coach nav include a Dashboard link, or only My Programs + Explorations? → A: My Programs + Explorations only (no Dashboard link for coaches).
