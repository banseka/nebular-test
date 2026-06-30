# Research: Premium SaaS Redesign

## Decision: V2 Tokens Live in Tailwind and Global CSS

**Decision**: Replace the existing v1 Tailwind color tokens and global CSS defaults with v2 tokens for canvas, surface, ink, graphite, accent, success, and danger. Keep token names semantic rather than page-specific.

**Rationale**: The app already uses Tailwind token classes heavily through shared UI primitives. Updating the token layer first lets most components move consistently and gives grep-able completion criteria for removing old hex values.

**Alternatives considered**:

- Per-page class rewrites: rejected because it risks inconsistent colors and scattered ad hoc values.
- CSS variables only without Tailwind theme tokens: rejected because current components already depend on Tailwind token classes.

## Decision: Update DESIGN_SYSTEM.md to V2 During Implementation

**Decision**: Treat `DESIGN_SYSTEM.md` as a required artifact to update because the current repository copy still describes v1.

**Rationale**: The user described v2 as the intended direction in `DESIGN_SYSTEM.md`, but local inspection shows the file still contains v1 tokens and layout language. The implementation needs a durable v2 source of truth.

**Alternatives considered**:

- Ignore `DESIGN_SYSTEM.md` and follow only the prompt: rejected because future QA explicitly references the file.
- Keep both v1 and v2 in the file: rejected because completion requires no leftover v1 hex values.

## Decision: Single Sans Family for Display and Body

**Decision**: Use one sans family (Geist or General Sans) for both display and body content, with hierarchy expressed through weight, size, spacing, and case. Retain IBM Plex Mono for dates, order numbers, ids, timestamps, and count-like schedule/roster data.

**Rationale**: This directly satisfies the premium SaaS direction and removes the Fraunces/Inter editorial pairing. The user explicitly called out Geist or General Sans as the intended direction. Keeping mono for data preserves the product's schedule and roster readability.

**Alternatives considered**:

- Keep Fraunces for titles: rejected by the spec.
- Use Inter as the single sans family: rejected — Inter was the body font in v1 paired with Fraunces; the v2 direction requires a clearly different typographic identity.
- Introduce multiple sans families for display and body: rejected because the spec asks for a single sans-family approach.

## Decision: Convert Existing NavBar to Top Navigation

**Decision**: Refactor the existing role-aware `NavBar` into a top navigation shell used by `src/app/layout.tsx`, preserving the existing role link configuration while changing presentation from sidebar to top bar.

**Rationale**: The current navigation already centralizes role-aware links. Reusing it minimizes behavior risk and ensures all authenticated pages move together.

**Alternatives considered**:

- Add a second top nav component beside the sidebar: rejected because the old left nav must disappear.
- Implement separate student/coach/admin navs: rejected because it would duplicate role logic.

## Decision: Restyle SessionRail In Place

**Decision**: Restyle `src/components/schedule/SessionRail.tsx` directly and keep existing imports in `/programs/[id]`, `/my-programs`, and the coach cohort operational surface.

**Rationale**: QA requires one shared SessionRail component. Restyling in place makes duplication easier to avoid and keeps behavior sourced from the same schedule data query.

**Alternatives considered**:

- Build separate compact rail variants for each page: rejected because the spec forbids forking.
- Hide SessionRail on mobile: rejected because mobile must show a vertical stacked layout.

## Decision: Treat `/coach/cohorts/[id]` as a Route Surface Risk

**Decision**: During planning, treat the coach cohort requirement as applying to the existing `/coach/cohorts/[id]/edit` operational page unless tasks choose to add a read-only `/coach/cohorts/[id]` page to match the route literally.

**Rationale**: Current project inspection shows `src/app/coach/cohorts/[id]/edit/page.tsx` but no `src/app/coach/cohorts/[id]/page.tsx`. Prior visual QA showed the exact route returned not-found. The implementation plan needs to expose this as a concrete task decision rather than silently missing the requested route.

**Alternatives considered**:

- Ignore the exact route: rejected because the spec explicitly names `/coach/cohorts/[id]`.
- Add the route now during planning: rejected because planning should not implement code.

## Decision: Visual QA is a First-Class Completion Check

**Decision**: Completion checks must include grep for old hex values, import scan for SessionRail, build/lint/test, screenshots at desktop/mobile widths, and keyboard focus traversal.

**Rationale**: The previous visual QA caught route and focus issues that code review alone did not prove. This milestone is visual and accessibility-sensitive, so rendered output is required evidence.

**Alternatives considered**:

- Rely only on unit tests and lint: rejected because they cannot prove visual token usage, nav layout, or focus states.
