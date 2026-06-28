# Feature Specification: Milestone 1 — Authentication & User Management

**Feature Branch**: `001-auth-user-management`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description: "Milestone 1 — Authentication & User Management..."

## User Scenarios & Testing

### User Story 1 - Student Self-Registration and Sign-In (Priority: P1)

A prospective student visits the platform, creates their own account with email, password, and name, and signs in. The system assigns them the STUDENT role regardless of what role value they may have attempted to send. After signing in, they are redirected to the student landing page (/programs).

**Why this priority**: Registration and login are the foundational gate to every other feature. No other user story can be tested without it.

**Independent Test**: Can be fully tested by navigating to /signup, submitting the form, then signing in at /signin and verifying redirect to /programs.

**Acceptance Scenarios**:

1. **Given** a visitor is on the /signup page, **When** they submit a valid email, password (8+ characters), and name, **Then** an account is created with the STUDENT role and they can sign in with those credentials.
2. **Given** a visitor submits the signup form with a role field set to "COACH" or "ADMIN" in the request, **When** the server processes the request, **Then** the role is ignored and the account is created as STUDENT.
3. **Given** a visitor submits the signup form with an email that already exists, **When** the server processes the request, **Then** a clear error message is shown indicating the email is already registered (no information about the existing account is leaked).
4. **Given** a visitor submits the signup form with a password shorter than the minimum length, **When** the form is validated, **Then** a clear error message is shown indicating the password is too short.
5. **Given** a student with valid credentials, **When** they sign in at /signin, **Then** they are redirected to /programs.
6. **Given** a user submits the signin form with an incorrect email or password, **When** the server processes the request, **Then** a single generic error message is shown (e.g., "Invalid email or password") without revealing which field was wrong.

---

### User Story 2 - Role-Based Sign-In and Landing Pages (Priority: P1)

A coach or admin returns to the platform, signs in at /signin, and is redirected to their role-specific landing page rather than the student page. The signin form works identically for all three roles.

**Why this priority**: Coaches and admins need access to their own dashboards immediately upon launch. Without role-based redirects, the platform is unusable for non-student roles.

**Independent Test**: Can be tested by signing in as each role (seeded or admin-created accounts) and verifying the destination URL after login.

**Acceptance Scenarios**:

1. **Given** a registered coach, **When** they sign in at /signin, **Then** they are redirected to /coach/programs.
2. **Given** a registered admin, **When** they sign in at /signin, **Then** they are redirected to /admin.
3. **Given** a registered student, **When** they sign in at /signin, **Then** they are redirected to /programs.

---

### User Story 3 - Admin Creates Coach Accounts (Priority: P2)

An authenticated admin navigates to /admin/coaches/new, fills in email, password, and name for a new coach, and submits. The system creates the account with the COACH role. The same screen optionally allows creating additional admin accounts via an explicit checkbox that only an admin can see.

**Why this priority**: Coach accounts must be created by an admin before coaches can use the platform. This is the only legitimate way to create non-student accounts (aside from seeding).

**Independent Test**: Can be tested by signing in as admin, navigating to /admin/coaches/new, creating a coach, then signing out and signing in as the new coach.

**Acceptance Scenarios**:

1. **Given** an authenticated admin on /admin/coaches/new, **When** they submit a valid email, password, and name, **Then** a new account with the COACH role is created and appears in the /admin/coaches list.
2. **Given** an authenticated admin on /admin/coaches/new, **When** they check the "create as Admin" checkbox and submit, **Then** a new account with the ADMIN role is created.
3. **Given** a non-admin user (student or coach) attempts to access /admin/coaches/new, **When** the request reaches the server, **Then** a 403 or redirect occurs; the page is never rendered for unauthorized roles.
4. **Given** an authenticated admin on /admin/coaches/new, **When** they submit a duplicate email, **Then** a clear error message is shown.

---

### User Story 4 - Route Access Enforcement by Role (Priority: P1)

Any attempt to access a role-restricted route by an unauthenticated user or a user with the wrong role is rejected with a clear redirect or 403 response. No protected content is rendered silently.

**Why this priority**: Authorization boundaries are a core security requirement. Without this enforcement, role-based access controls would be advisory rather than mandatory.

**Independent Test**: Can be tested by attempting to access /coach/* and /admin/* routes while unauthenticated, as a student, and as the wrong role.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor, **When** they attempt to access any /coach/* route, **Then** they are redirected to /signin (or receive a 403).
2. **Given** an unauthenticated visitor, **When** they attempt to access any /admin/* route, **Then** they are redirected to /signin (or receive a 403).
3. **Given** a student, **When** they attempt to access /coach/programs, **Then** they receive a 403 or are redirected to /programs.
4. **Given** a coach, **When** they attempt to access /admin/coaches, **Then** they receive a 403 or are redirected to /coach/programs.
5. **Given** any user, **When** they attempt to access /my-programs or any enrollment action without the STUDENT role, **Then** the request is rejected server-side.

---

### Edge Cases

- What happens when a user submits the signin form with missing fields? A clear error is shown for each missing required field.
- What happens when a user submits the signup form with missing fields? A clear error is shown indicating which fields are required.
- What happens when a user attempts to register with an email containing special characters or non-standard formatting? Standard email format validation is applied; invalid formats are rejected with an error message.
- What happens when a deletion or deactivation of a user account occurs while they have an active session? The session is invalidated on next request (authorization check reads current user state from the database, not session cache alone).
- How does the system handle extremely long passwords or names? Input length limits prevent unreasonable input (e.g., max 256 characters for name, max 128 for password).
- What happens when a coach/admin account was deleted after the session was created? The authorization check re-verifies the account exists and has the expected role on each protected request.

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow visitors to create a new account at /signup with email, password, and name.
- **FR-002**: System MUST hardcode the role to STUDENT on the server for all public signup requests, ignoring any role value sent by the client.
- **FR-003**: System MUST hash passwords with bcrypt before storing them. Plaintext passwords must never be logged, stored, or returned in any response.
- **FR-004**: System MUST reject signup with a duplicate email and display a clear error message to the user without revealing account details.
- **FR-005**: System MUST enforce a minimum password length (default: 8 characters) on signup and display a clear error when the password is too short.
- **FR-006**: System MUST provide a /signin page that accepts email and password and authenticates users of all three roles (STUDENT, COACH, ADMIN).
- **FR-007**: System MUST return a single generic error message for wrong email or wrong password without revealing which one is incorrect.
- **FR-008**: System MUST redirect authenticated users to their role-specific landing page after signin: STUDENT -> /programs, COACH -> /coach/programs, ADMIN -> /admin.
- **FR-009**: System MUST use server-side sessions for authentication state; client-only auth state is not acceptable.
- **FR-010**: System MUST provide an admin-only page at /admin/coaches listing all existing coach accounts.
- **FR-011**: System MUST provide an admin-only form at /admin/coaches/new to create new coach accounts with email, password, and name.
- **FR-012**: System MUST hardcode the role to COACH on the server for admin coach-creation requests, ignoring any role value sent by the client, unless an explicit "create as Admin" flag is present and the requesting user is an authenticated admin.
- **FR-013**: System MUST enforce route-level access control via middleware or equivalent: any /coach/* route requires COACH role, any /admin/* route requires ADMIN role, any /my-programs or enrollment action requires STUDENT role.
- **FR-014**: System MUST return 403 or redirect (not a silently empty page) when an unauthorized user attempts to access a role-gated route.
- **FR-015**: System MUST have no code path, public endpoint, or form field that allows creating a User with role COACH or ADMIN outside of the /admin/coaches/new flow while authenticated as an Admin.
- **FR-016**: System MUST validate all mutation inputs with zod before processing (signup, signin, coach creation).
- **FR-017**: Server-side authorization MUST verify the user's current role from the database on every protected request (not only from session token claims).
- **FR-018**: System SHOULD protect signin against brute-force attempts (rate limiting or account lockout after repeated failures).
- **FR-019**: System MUST log all auth events (signup, signin, failed signin attempts, admin account creation) with timestamp, acting user, action type, and result (success/failure). Logs must not contain passwords or password hashes.

### Key Entities

- **User**: Represents a person who can access the platform. Key attributes: email (unique), password (bcrypt hash), name, role (STUDENT | COACH | ADMIN). Created via self-registration (STUDENT only) or admin-only flows (COACH/ADMIN).
- **Session**: Represents an authenticated browser session for a User. Tied to the User's identity and role at the time of authentication. Role changes or account deletion invalidate the session on the next server interaction.
- **AuditLog**: Records auth-related events for security auditing. Key attributes: timestamp, acting user (if authenticated), action type (SIGNUP, SIGNIN, FAILED_SIGNIN, ADMIN_CREATE_USER), result (SUCCESS/FAILURE), and any relevant metadata (never passwords or hashes).

## Success Criteria

### Measurable Outcomes

- **SC-001**: A new visitor can complete the signup flow and sign in as a student in under 2 minutes on first visit.
- **SC-002**: A returning user (any role) can sign in and reach their role-specific landing page in under 10 seconds.
- **SC-003**: No request that attempts to create a COACH or ADMIN account via the public /signup endpoint succeeds — verified by automated tests.
- **SC-004**: Every role-gated route (/coach/*, /admin/*, /my-programs, enrollment actions) rejects unauthenticated and wrong-role requests with a 403 or redirect — verified by automated tests covering all three roles and unauthenticated state.
- **SC-005**: 100% of authorization and business-rule logic mutations are covered by automated tests as specified in the project constitution.

## Clarifications

### Session 2026-06-28

- Q: How does the first admin account get created before anyone can use /admin/coaches/new? → A: Database seed script with documented default credentials.
- Q: Should auth events be logged for audit/security visibility? → A: Log all auth events (signup, signin, failed attempts, admin account creation) with timestamp, actor, action, and result.

## Assumptions

- Minimum password length is 8 characters (industry standard).
- Session duration follows a reasonable default for a web application (e.g., 24 hours or browser-session-length, configurable).
- Input length limits: name max 256 characters, email max 254 characters, password max 128 characters.
- Standard email format validation is sufficient (no requirement for email verification/confirmation links in this milestone).
- A database seed script (e.g., `npm run db:seed`) creates the initial admin account with documented default credentials. The /admin/coaches/new flow serves ongoing admin/coach creation after bootstrap.
- The platform uses server-side sessions compatible with the Next.js App Router (NextAuth Credentials provider or equivalent).
- Rate limiting for signin attempts is desirable but may be implemented as a basic version (e.g., temporary lockout after N failed attempts).
