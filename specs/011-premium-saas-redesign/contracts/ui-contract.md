# UI Contract: Premium SaaS Redesign

## Scope

This contract describes the visible UI behavior expected after Milestone 11. It applies to:

- `/auth/signin`
- `/auth/signup`
- `/programs`
- `/programs/[id]`
- `/my-programs`
- `/coach/programs`
- `/coach/programs/new`
- `/coach/programs/[id]`
- `/coach/cohorts/[id]` or the existing cohort operational surface if that route is implemented as `/coach/cohorts/[id]/edit`
- `/admin`
- Coach exploration views
- Shared empty, error, loading, and not-found states

## Auth Pages

- Must use the v2 canvas background and surface treatment.
- Must not show authenticated role navigation.
- Must use one sans family for display and body text.
- Must use accent for primary submit actions.
- Must use danger for validation or authentication errors.
- Must expose visible keyboard focus on fields, buttons, and links.

## Authenticated Top Navigation

- Must be a top horizontal shell.
- Brand or logo appears on the left.
- Role-aware links and account action appear on the right or in a mobile collapse pattern.
- Active destination uses v2 accent treatment.
- No left sidebar remains visible at desktop or mobile widths.
- Navigation must not create horizontal overflow at mobile width.

## Shared Page Components

- Page headers, stat cards, forms, tables, panels, filters, and empty states use surface backgrounds and graphite borders.
- Primary actions use accent.
- Secondary actions use surface with graphite border.
- Positive statuses use success.
- Error or destructive states use danger.
- Dates, counts, ids, session orders, and timestamps use mono.

## SessionRail

- Single shared source is required.
- Desktop layout uses a thin graphite connector line.
- Session nodes are small circles.
- Completed nodes are filled success.
- The next-upcoming node is filled accent.
- Future nodes are hollow with graphite outline.
- Mobile layout stacks vertically.
- Labels and dates remain legible without overlap.

## Exploration Views

- Exploration list/detail/create surfaces must use the same v2 page shell and UI primitives as coach program pages.
- Any exploration status, timestamp, id, or result metadata must follow the same token and mono rules.

## Accessibility Contract

- Every keyboard-focusable element must have a visible focus state.
- Focus state color must align with the v2 accent role and remain visible on both canvas and surface backgrounds.
- Text contrast must remain readable for primary, secondary, success, danger, and accent states.
