# Data Model: Authentication & User Management

## Entity: User

**Prisma model**: Already exists in `prisma/schema.prisma`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | String (CUID) | Primary key, auto-generated | |
| email | String | Unique, required | Validated with zod `.email()` |
| passwordHash | String | Required | bcrypt hash; never logged or returned |
| name | String | Required | 1-256 characters |
| role | Role enum (STUDENT, COACH, ADMIN) | Required | Set server-side only |
| createdAt | DateTime | Auto-set | |

**Creation rules**:
- Public signup → role MUST be STUDENT (FR-002)
- Admin creation → role is COACH or ADMIN (FR-012)
- No other code path may set role to COACH or ADMIN (FR-015)

## Entity: Session (new — added via NextAuth database adapter)

**Storage**: NextAuth database session model (auto-managed by NextAuth)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | String | Primary key | |
| sessionToken | String | Unique | NextAuth-managed |
| userId | String | Foreign key → User.id | |
| expires | DateTime | Required | Session expiry |
| role | Role | Cached at login | Verified against DB on protected requests (FR-017) |

**Lifecycle**: Created on signin, deleted on signout, expires after configured duration.

## Entity: AuditLog (new)

**Prisma model**: To be created

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | String (CUID) | Primary key | |
| timestamp | DateTime | Auto-set | |
| actorId | String? | Foreign key → User.id | Null for unauthenticated events (e.g., failed signin with bad email) |
| action | AuthAction enum | Required | One of: SIGNUP, SIGNIN, FAILED_SIGNIN, ADMIN_CREATE_USER |
| result | AuthResult enum | Required | SUCCESS or FAILURE |
| metadata | JSON? | Nullable | Additional context (e.g., email attempted, error reason) |

**Insert rules**:
- Inserted after the auth operation (success or failure)
- Never contains password or passwordHash data (FR-019)
- Actor is resolved: for signup/signin, the User who was created/authenticated; for admin creation, the admin who performed the action

## Data Flow: Signup

```
Client POST /api/auth/signup (Server Action)
  → zod validate (email, password, name)
  → Check duplicate email → error if exists
  → Hash password with bcrypt
  → Create User with role=STUDENT (hardcoded, ignoring client role)
  → Create AuditLog (SIGNUP, SUCCESS)
  → Sign in automatically (or redirect to /signin)
  → Redirect to /programs
```

## Data Flow: Signin

```
Client POST /api/auth/signin (NextAuth Credentials authorize)
  → zod validate (email, password)  
  → Find User by email
  → bcrypt verify password
  → If invalid: AuditLog (FAILED_SIGNIN) → generic error
  → If valid: AuditLog (SIGNIN) → create session → redirect by role
```

## Data Flow: Admin Create User

```
Client POST /api/admin/users (Server Action)
  → requireAdmin() check
  → zod validate (email, password, name, optional isAdmin flag)
  → Hardcode role: COACH unless isAdmin=true → ADMIN
  → Check duplicate email → error if exists
  → Hash password with bcrypt
  → Create User
  → Create AuditLog (ADMIN_CREATE_USER, SUCCESS)
  → Return success
```
