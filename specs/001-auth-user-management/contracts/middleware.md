# Middleware Route Guard Contract

**File**: `src/middleware.ts`

## Route Permission Map

```
PUBLIC:
  /signin             — any visitor
  /signup             — any visitor
  /api/auth/*         — NextAuth API routes
  /                    — landing page

STUDENT:
  /programs           — STUDENT only
  /programs/*         — STUDENT only
  /my-programs        — STUDENT only

COACH:
  /coach              — COACH only
  /coach/*            — COACH only

ADMIN:
  /admin              — ADMIN only
  /admin/*            — ADMIN only
```

## Behavior

| State | Route Pattern | Result |
|-------|--------------|--------|
| Unauthenticated | PUBLIC | Pass through |
| Unauthenticated | STUDENT/COACH/ADMIN | Redirect to /signin |
| Authenticated (any role) | PUBLIC | Pass through |
| STUDENT | COACH routes | Redirect to /programs (403) |
| STUDENT | ADMIN routes | Redirect to /programs (403) |
| COACH | STUDENT routes | Pass through (or redirect to /coach/programs) |
| COACH | ADMIN routes | Redirect to /coach/programs (403) |
| ADMIN | STUDENT routes | Pass through |
| ADMIN | COACH routes | Pass through |

## Implementation Notes

- Middleware runs on every request matching the configured `matcher`
- Session is read from the NextAuth database session cookie
- Role is verified against the database (FR-017) on protected routes (not just from cookie cache)
- API routes under `/api/auth/*` are excluded from middleware checks
- Static files and Next.js internals (`_next/*`) are excluded
