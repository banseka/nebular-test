# Implementation Plan: Milestone 11 - Premium SaaS Redesign

**Branch**: `011-premium-saas-redesign` | **Date**: 2026-06-30 | **Spec**: `specs/011-premium-saas-redesign/spec.md`

**Input**: Feature specification from `specs/011-premium-saas-redesign/spec.md`

## Summary

Replace the v1 warm/editorial visual system with a premium SaaS v2 system across auth, student, coach, admin, and exploration pages. The technical approach is to centralize v2 tokens in the existing Tailwind/global design layer, replace the authenticated left-sidebar shell with a role-aware top navigation shell, restyle the shared UI primitives and SessionRail once, and then verify no v1 hex values or typography tokens remain.

## Technical Context

**Language/Version**: TypeScript 5.7, Next.js 14.2

**Primary Dependencies**: React 18, Tailwind CSS 3.4, NextAuth 4, Prisma Client 5, zod

**Storage**: PostgreSQL via Prisma ORM; no schema or persistence changes planned

**Testing**: Vitest for regression/business-rule coverage; Next build/lint; visual QA screenshots and DOM style inspection for design-system verification

**Target Platform**: Web application rendered with Next.js App Router

**Project Type**: Full-stack web application with server-rendered pages and client form components

**Performance Goals**: Preserve current page behavior; avoid visible layout shift in top nav and SessionRail; keep mobile layouts free of horizontal overflow

**Constraints**: No new business logic, no new schema changes, no route expansion unless needed to satisfy the scoped coach cohort page surface; no v1 hex values left anywhere in the product codebase

**Scale/Scope**: Existing scoped pages across auth, student, coach, admin, and exploration flows; one shared navigation shell, one shared UI primitive layer, one shared SessionRail component

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Requirement | Status | Notes |
|-------------|--------|-------|
| Stack is Next.js App Router + TypeScript + Tailwind CSS + Prisma ORM + PostgreSQL | PASS | Redesign stays inside existing stack and Tailwind pipeline |
| Mutations use Server Actions unless an API route is explicitly justified | PASS | No new mutation surfaces planned |
| Credential-based sessions cover exactly STUDENT, COACH, and ADMIN roles | PASS | Navigation remains role-aware from existing session role |
| Public signup creates only STUDENT accounts; COACH and ADMIN creation is ADMIN-only | PASS | No auth behavior changes |
| Every protected action has server-side authorization, not only UI gating | PASS | Existing authorization stays untouched; nav visibility is cosmetic only |
| zod validation is planned for every mutation entry point | PASS | No new mutation input planned |
| Data/server-layer business rules remain enforced | PASS | No changes to cohort/session/enrollment business rules |
| Vitest coverage is planned for authorization and business-rule logic touched by feature | PASS | Existing business-rule tests should continue to pass; no new domain tests required unless behavior changes unexpectedly |
| Design keeps codebase small/coherent and avoids speculative abstractions | PASS | Plan centralizes tokens, shared nav, primitives, and SessionRail rather than per-page styling forks |

## Project Structure

### Documentation (this feature)

```text
specs/011-premium-saas-redesign/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- ui-contract.md
|   `-- visual-qa-contract.md
|-- checklists/
|   `-- requirements.md
`-- tasks.md                 # Created later by /speckit-tasks
```

### Source Code (repository root)

```text
DESIGN_SYSTEM.md                         # Update to v2 source of truth
tailwind.config.ts                       # Replace v1 tokens and font families
src/app/globals.css                      # Replace global CSS variables, base colors, focus states, component classes
src/app/layout.tsx                       # Authenticated shell currently wraps pages with nav layout
src/components/nav/NavBar.tsx            # Convert left sidebar to role-aware top nav
src/components/ui/design-system.tsx      # Shared page header, panels, fields, buttons, badges, inputs
src/components/ui/EmptyState.tsx         # Shared empty-state styling
src/components/ui/InlineError.tsx        # Shared danger/error styling
src/components/ui/LoadingSkeleton.tsx    # Shared loading state styling
src/components/schedule/SessionRail.tsx  # Restyle the single shared rail component

src/app/auth/signin/page.tsx
src/app/auth/signup/page.tsx
src/app/programs/page.tsx
src/app/programs/[id]/page.tsx
src/app/my-programs/page.tsx
src/app/coach/programs/page.tsx
src/app/coach/programs/new/page.tsx
src/app/coach/programs/[id]/page.tsx
src/app/coach/cohorts/[id]/edit/page.tsx
src/app/coach/cohorts/[id]/edit/EditCohortSessionsForm.tsx
src/app/coach/explorations/
src/app/admin/page.tsx
src/app/admin/coaches/page.tsx
src/app/admin/coaches/new/page.tsx
src/components/admin/
src/app/error.tsx
src/app/not-found.tsx
src/app/**/loading.tsx
```

**Structure Decision**: Use the existing single-project Next.js App Router structure. Keep redesign work in shared Tailwind tokens, global CSS, shared UI primitives, the existing NavBar, and the existing SessionRail so page-level changes stay mostly mechanical and consistent.

## Phase 0: Research Summary

See `research.md`.

Key decisions:

- Use existing Tailwind token extension and global CSS as the v2 token source.
- Use one sans family for display and body, with IBM Plex Mono retained only for data-like text.
- Convert the existing `NavBar` component into a top navigation shell rather than creating parallel nav components.
- Restyle the existing `SessionRail` in place and preserve all current imports.
- Treat exact `/coach/cohorts/[id]` support as a planning risk because the current implemented cohort surface is `/coach/cohorts/[id]/edit`.

## Phase 1: Design Summary

See `data-model.md`, `contracts/ui-contract.md`, `contracts/visual-qa-contract.md`, and `quickstart.md`.

Design focus:

- Visual entities are token sets and component contracts, not persisted data.
- The navigation shell must remain role-aware from server session state.
- SessionRail state mapping must be consistent in all three contexts.
- Completion depends on grep/build/visual/focus checks, not only code review.

## Post-Design Constitution Check

| Requirement | Status | Notes |
|-------------|--------|-------|
| Stack remains Next.js App Router + TypeScript + Tailwind + Prisma + PostgreSQL | PASS | No platform changes introduced |
| Mutation/auth/business invariants remain server-side | PASS | Plan changes presentation only |
| zod validation coverage remains intact | PASS | No new mutation input |
| Tests planned for relevant behavior | PASS | Existing Vitest tests plus visual QA and build checks |
| Small/coherent implementation | PASS | Shared token/primitives/nav/rail approach avoids duplication |

## Design Review Outcomes

*Locked in by /plan-design-review on 2026-06-30.*

### v2 Color Tokens (replaces v1 ink/paper/signal/slate/moss/rust)

| Token      | Hex       | Use |
|------------|-----------|-----|
| `canvas`   | `#F5F5F4` | Page background — neutral light |
| `surface`  | `#FFFFFF` | Cards, panels, nav bar, form fields |
| `ink`      | `#111827` | Primary text, headings, brand mark |
| `graphite` | `#6B7280` | Secondary text, borders, dividers, inactive states, neutral rail line |
| `accent`   | `#0D9488` | Primary actions, active nav, next-upcoming session marker |
| `success`  | `#16A34A` | Completed sessions, PUBLISHED/OPEN statuses |
| `danger`   | `#DC2626` | Errors, CLOSED status, destructive actions |

All v1 hex values (`#14213D`, `#FAF8F4`, `#E8A33D`, `#5B6472`, `#4F7A5B`, `#B3492F`) must be eliminated from product code. Completion gate: `grep -r '#14213D\|#FAF8F4\|#E8A33D\|#5B6472\|#4F7A5B\|#B3492F' src/` returns zero matches.

### Typography

- **Display + Body**: Geist or General Sans (single sans family). Hierarchy via weight (700/500/400), size (2.25rem/1.5rem/1rem/0.875rem), spacing (tight for headings), and case (uppercase for small labels). No serif display family. Inter explicitly excluded — this is a weight-differentiated single-family direction, distinct from v1 Inter + Fraunces.
- **Data/utility**: IBM Plex Mono for dates, session order numbers, IDs, timestamps, count-like schedule/roster data, and any number that represents a sequenced value.

### Top Navigation

- **Desktop**: Links on right-aligned row. Active link = `accent` underline (2px) + font-weight 600. Inactive = `graphite`/font-weight 400. Hover = `graphite` underline.
- **Mobile** (<768px): Hamburger icon on right top bar. Toggles a slide-down panel with nav links stacked vertically. Panel uses `surface` background with `graphite` separators. Links follow same active/inactive/hover patterns.
- **No left sidebar remains** at any viewport.
- **Brand/logo** left-aligned in top bar on both desktop and mobile.

### Exploration Views

Coach exploration list uses a table view matching the coach programs page pattern: title, linked program/session name, submissions count, status badge. All via shared UI primitives.

### UI Primitives (restyled with v2 tokens)

| Component | v1 → v2 change |
|-----------|----------------|
| EmptyState | canvas bg remains, ink text, accent CTA |
| LoadingSkeleton | graphite shimmer animation |
| InlineError | danger bg + text |
| Buttons (primary) | accent bg, white text, hover: slightly darker accent |
| Buttons (secondary) | surface bg, graphite border, ink text |
| Badges/tags | success/accent/graphite fills with white text |
| Form fields | graphite border, ink text, accent focus ring |

### Accessibility

- Focus ring: 2px `accent` solid outline with 2px offset on all interactive elements (`input`, `button`, `select`, `textarea`, `a`).
- Focus ring visible on both `canvas` and `surface` backgrounds.
- Skip-to-content link as first focusable element on authenticated pages.
- SessionRail nodes: minimum 44×44px touch target on mobile.
- Nav hamburger button: minimum 44×44px touch target.

### SessionRail (restyle specifics)

- Desktop: graphite 1px connector line between nodes. Node circles 20–24px diameter.
- Completed node: small filled circle, `success` fill.
- Next-upcoming node: small filled circle, `accent` fill.
- Future nodes: hollow circle, `graphite` 2px outline, transparent fill.
- Labels: session order in IBM Plex Mono 0.75–0.875rem, title in single sans family 0.875rem.
- Mobile: stacks vertically, same node styling, labels below each node.

### Auth Pages

- Centered card on `canvas` (`#F5F5F4`) background. Card = white `surface` (`#FFFFFF`). No nav shown.
- Logo/wordmark above the form.
- Primary submit: `accent` (`#0D9488`) background, white text. Error text: `danger`. Success message: `success`.
- Fields: `graphite` border, `ink` text, `accent` focus ring (2px solid, 2px offset).

## Complexity Tracking

No constitution violations.
