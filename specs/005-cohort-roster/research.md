# Research: Coach Cohort Roster

## Decision: Add a read-only server-rendered page at `/coach/cohorts/[id]`

**Rationale**: The feature is an operational read view, not a mutation flow. A server-rendered App Router page can load the cohort, sessions, and roster after checking the authenticated session. This matches existing protected pages and avoids adding an API route solely for internal rendering.

**Alternatives considered**:

- Add roster content to the existing `/coach/cohorts/[id]/edit` route: rejected because admins need read-only monitoring and should not enter an edit surface.
- Add a separate admin-only route first: rejected because the milestone explicitly targets `/coach/cohorts/[id]` and Milestone 6 will build admin dashboard visibility later.

## Decision: Centralize roster authorization in a cohort read helper

**Rationale**: The authorization rule is more nuanced than the existing coach-only ownership helper: owning coach may view, admin may view any cohort, students and other coaches may not. Keeping this in one server-side helper prevents route and test logic from drifting.

**Alternatives considered**:

- Gate only in middleware: rejected because middleware cannot safely load the cohort's program ownership relationship.
- Gate only by UI navigation: rejected by the spec and constitution because direct URL access must be blocked server-side.

## Decision: Reuse a shared enrollment-count projection

**Rationale**: Milestone 4 already requires participant counts on `/programs/[id]` and `/my-programs`. The roster page must use the same count source so the number shown to coaches/admins matches student-facing pages. A shared select/include shape or small helper around `_count.enrollments` is sufficient.

**Alternatives considered**:

- Independently count roster rows in the page: rejected because duplicated count logic can drift from other pages.
- Store denormalized participant counts: rejected as unnecessary at current scale and riskier than direct persisted row counts.

## Decision: Admin access is read-only and does not grant coach mutation rights

**Rationale**: The spec allows admins to view roster pages for monitoring while keeping coach ownership checks meaningful for edit/mutation flows. Middleware and route authorization must distinguish this read-only route from coach mutation/edit routes.

**Alternatives considered**:

- Treat admin as a coach for all `/coach` routes: rejected because it would broaden admin access beyond this milestone.
- Block admin until Milestone 6: rejected by the explicit requirement that admin should not be blocked by coach ownership checks here.

## Decision: Unauthorized access may redirect or return a forbidden/not-found style response, but roster content must not be served

**Rationale**: The spec permits a 403-style response or redirect and emphasizes content protection over transport shape. This lets implementation follow existing app patterns while QA verifies the important security condition: no roster content reaches unauthorized users.

**Alternatives considered**:

- Require a literal HTTP 403: rejected because the existing app often uses redirects for protected routes.
- Return the roster with hidden controls: rejected because roster data itself is protected.
