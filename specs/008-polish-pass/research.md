# Research: Polish Pass

**Date**: 2026-06-29
**Feature**: 008-polish-pass

## Decisions

### D1: Loading States — Suspense + loading.tsx

**Decision**: Use Next.js App Router `loading.tsx` files for server-component data-fetching routes, and `<Suspense>` wrappers with skeleton components for pages that mix server and client data.

**Rationale**: `loading.tsx` is the idiomatic Next.js App Router pattern for server components. It automatically wraps the page content in a `<Suspense>` boundary. For pages that compose multiple data sources (e.g., admin dashboard), explicit `<Suspense>` with named fallbacks provides more granular loading states.

**Alternatives considered**:
- Client-side `useEffect` + state: Rejected — contradicts server-component-first architecture.
- React `lazy()`: Rejected — adds bundle-splitting complexity unnecessary for this app's scale.
- Loading bar (e.g., nprogress): Rejected — less informative than skeleton/spinner for page content.

### D2: EmptyState Component

**Decision**: Create a single `EmptyState` component accepting `title`, `description?`, and `cta?` (label + href) props. Used across all list pages.

**Rationale**: DRY principle. Each page provides context-specific text via props, but the visual structure (centered icon area, heading, description, CTA button) is shared.

**Alternatives considered**:
- Per-page inline `<p>` tags: Current approach — rejected because it produces inconsistent styling and no CTA pattern.
- Full empty-state illustration library: Rejected — over-engineering for this scope.

### D3: Navigation Component

**Decision**: Create a `NavBar` client component rendered in `src/app/layout.tsx`. Reads the session via `getServerSession` in a parent server component and passes role/user info as props. Nav links are conditionally rendered based on role. Includes a "Sign out" button using `signOut` from `next-auth/react`.

**Rationale**: Client component needed for `signOut` interactivity. Placing it in root layout ensures it appears on every authenticated page. Role-based link rendering keeps logic simple and testable.

**Alternatives considered**:
- Server-only navigation: Rejected — `signOut` requires client-side interactivity.
- Middleware-based redirect: Rejected — doesn't solve the nav UI problem.
- Separate nav per route group: Rejected — violates DRY, increases maintenance.

### D4: Auth Page Styling

**Decision**: Restyle `/auth/signin` and `/auth/signup` with Tailwind CSS: centered card container (`flex min-h-screen items-center justify-center`), card wrapper (`max-w-md w-full rounded-lg border bg-card p-8 shadow-sm`), styled inputs and buttons matching the app's existing form patterns.

**Rationale**: Matches the visual language of programs/admin/coach pages. Centered card is the standard pattern for auth forms.

**Alternatives considered**- Full-page hero layout: Rejected — over-designed for this app's scope.
- Side-by-side illustration + form: Rejected — adds visual complexity without value.

### D5: Error Boundaries

**Decision**: Create `src/app/error.tsx` (root error boundary) and `src/app/not-found.tsx` (custom 404). Both are server components that render user-friendly pages with "Go home" links. The error boundary catches unhandled server errors and renders a clean message.

**Rationale**: Next.js App Router convention. `error.tsx` catches errors in page components. `not-found.tsx` catches `notFound()` calls and 404s.

**Alternatives considered**:
- Client-side error boundary (React `ErrorBoundary` class): Rejected — `error.tsx` is the App Router idiom.
- Global error handler middleware: Rejected — doesn't solve the UI rendering problem.

### D6: Inline Form Validation Errors

**Decision**: Ensure every existing server action returns a structured `{ ok: boolean, error?: string, fieldErrors?: Record<string, string> }` shape. Client components render `fieldErrors[key]` near each input. Generic errors render in a shared `InlineError` component above the form.

**Rationale**: Most server actions already return `{ ok, error }`. The `fieldErrors` extension is minimal and enables per-field rendering without a form library.

**Alternatives considered**:
- Form library (react-hook-form, formik): Rejected — adds dependency for minimal gain.
- Toast-only errors: Rejected — violates FR-009 (inline near field).

### D7: Test Coverage Strategy

**Decision**: Audit existing tests against the 13 business rules listed in US4. Add explicit named tests for any rule that lacks a direct test. Focus on: concurrent enrollment test (simulated via two rapid enrollment attempts on a full cohort), role-forgery test (student cannot self-register as COACH/ADMIN), and exploration ownership tests.

**Rationale**: Constitution Principle V requires explicit tests for authorization and business rules. Existing tests may cover these incidentally, but explicit tests prevent regression.

**Alternatives considered**:
- Full coverage report with `--coverage`: Useful as a final check, but the primary mechanism is the explicit rule-by-rule audit.
- Property-based testing: Rejected — adds complexity without proportional value for this scope.
