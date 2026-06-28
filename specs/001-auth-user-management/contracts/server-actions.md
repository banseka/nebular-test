# Server Action Contracts

## Signup Action

**File**: `src/app/auth/signup/actions.ts` (Server Action)

**Input**:
```typescript
{
  email: string;       // Valid email format
  password: string;    // Min 8 chars, max 128
  name: string;        // Non-empty, max 256 chars
  // role field is NEVER accepted from client
}
```

**zod schema**: `signupSchema` in `src/lib/validation/users.ts` (already exists)

**Output (success)**: `{ ok: true }` — user is signed in automatically

**Output (error)**:
- `{ ok: false, error: "Email already registered" }` — duplicate email
- `{ ok: false, error: "Password must be at least 8 characters" }` — too short
- `{ ok: false, error: "Invalid email format" }` — bad email
- `{ ok: false, error: "Name is required" }` — missing name

**Authorization**: Public (no session required)

---

## Signin Action

**Handler**: NextAuth Credentials provider `authorize` callback

**File**: `src/app/api/auth/[...nextauth]/route.ts`

**Input**:
```typescript
{
  email: string;
  password: string;
}
```

**Output (success)**: Session created, redirect to role-based landing page

**Output (error)**: `{ ok: false, error: "Invalid email or password" }` — generic, never reveals which field is wrong

**Authorization**: Public (no session required)

---

## Admin Create User Action

**File**: `src/app/admin/coaches/new/actions.ts` (Server Action)

**Input**:
```typescript
{
  email: string;       // Valid email format
  password: string;    // Min 8 chars, max 128
  name: string;        // Non-empty, max 256 chars
  createAsAdmin?: boolean; // Optional, defaults to false
}
```

**zod schema**: New schema in `src/lib/validation/users.ts`

**Output (success)**: `{ ok: true, user: { id, email, name, role } }`

**Output (error)**:
- `{ ok: false, error: "Email already registered" }` — duplicate email
- `{ ok: false, error: "Not authorized" }` — non-admin caller
- `{ ok: false, error: "..." }` — validation errors

**Authorization**: Requires ADMIN role (server-side check via `requireAdmin`)
