# Research: Authentication & User Management

## 1. Server-Side Session Strategy

**Decision**: Use NextAuth.js (next-auth@4) with Credentials provider and database session strategy.

**Rationale**: NextAuth is the established auth library for Next.js App Router. The Credentials provider supports email/password login with server-side sessions. Database session storage (Session model in Prisma) aligns with the constitution's "server-side sessions" requirement and FR-017 (verify role from DB on every request). Encrypted JWT sessions would cache role in the token, conflicting with the requirement to re-verify from the database.

**Alternatives considered**:
- **Custom session via cookies + Prisma**: More control but reimplements NextAuth's built-in middleware integration, CSRF protection, and session rotation.
- **JWT-only sessions**: Lighter weight but caches role in the token, making it harder to invalidate sessions on role change or account deletion.

**Key decisions**:
- Database session strategy (not JWT)
- Session stored in Prisma `Session` model
- NextAuth route handler at `src/app/api/auth/[...nextauth]/route.ts`
- Session callback adds `role` from database

## 2. Middleware / Route Guard Approach

**Decision**: Use Next.js Middleware (`src/middleware.ts`) with NextAuth-compatible session token reading and role-based redirect.

**Rationale**: Next.js Middleware runs before every request and can redirect or return 403 based on the session. Reading the session in middleware is efficient with `getToken` (jwt) or by decoding the session cookie directly. Since we use database sessions, the middleware reads the session token from the cookie and checks the user's role against a route permission map.

**Alternatives considered**:
- **Per-route layout checks**: More granular but runs after the page shell loads. Not suitable for preventing unauthorized page rendering.
- **Server Action guards only**: Catches mutations but doesn't prevent navigation to forbidden pages.

**Key decisions**:
- Single `src/middleware.ts` with a route-permission map
- Three groups: public, student-protected (`/my-programs`), coach-protected (`/coach/*`), admin-protected (`/admin/*`)
- Redirect to /signin for unauthenticated, 403 or redirect to home for wrong role

## 3. Audit Logging Implementation

**Decision**: Use a Prisma `AuditLog` model to persist auth events. Insert log entries asynchronously within the same server action or API handler.

**Rationale**: FR-019 requires logging all auth events with timestamp, actor, action, and result. A database table keeps audit data in the same transactional boundary as the auth operation and is queryable for the /admin/coaches view or future admin audit pages.

**Alternatives considered**:
- **File-based logging**: Simple but not queryable and harder to correlate with user data.
- **External logging service (e.g., Logtail, DataDog)**: Premature for milestone 1; can be added as a secondary sink later.

**Key decisions**:
- Prisma model `AuditLog` with: id, timestamp, actorId (nullable for unauthenticated events), action enum, result enum, metadata (JSON, nullable)
- Logged events: SIGNUP (student), SIGNIN (any role), FAILED_SIGNIN, ADMIN_CREATE_USER
- Inserted after the auth operation succeeds or fails, never containing password data
