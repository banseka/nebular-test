# Nebula — Visual Design System

Grounded in the product's real mechanic: a cohort is a fixed period (start → end date) with 2-4 sessions distributed across it. That rhythm — a short, fixed runway with clear checkpoints — is the one thing that's actually specific to this product, so it's the source of the signature element below, not a decorative add-on.

## Color (use these exact hex values — no other colors introduced)

| Token | Hex | Use |
|---|---|---|
| `ink` | `#14213D` | Primary nav background, headings, primary text on light surfaces |
| `paper` | `#FAF8F4` | Page background — warm off-white, not stark white |
| `signal` | `#E8A33D` | Primary action / "ready to go" accent — enroll buttons, publish action, active session marker |
| `slate` | `#5B6472` | Secondary text, borders, dividers, inactive states |
| `moss` | `#4F7A5B` | Success / Published / Open / completed-session states |
| `rust` | `#B3492F` | Error / Closed / destructive actions |

Avoid: purple-to-blue gradients, near-black backgrounds with a single neon accent, or anything resembling a generic "AI startup" hero. The name "Nebula" is a brand name, not a design brief — don't illustrate it literally with cosmic/space visuals.

## Type

- **Display** (page titles, program titles): `Fraunces` — has real character, used sparingly (h1/h2 only)
- **Body** (everything else — forms, tables, descriptions): `Inter` or `IBM Plex Sans`
- **Utility/data** (dates, session order numbers, ids, timestamps): `IBM Plex Mono` — gives schedule data a "manifest" feel that matches the subject (a roster, a sequence)

Type scale: keep it restrained — 3-4 sizes for headings, one body size, one small/caption size. No more.

## Layout

- Persistent left nav, role-aware (different links for Student/Coach/Admin), background `ink`, text in `paper`/`slate`.
- Content area on `paper` background, cards with subtle `slate`-tinted borders (no heavy shadows).
- Tables/rosters: dense, scannable, mono type for dates/counts.

## Signature element: the Session Rail

A horizontal sequence of numbered nodes connected by a line, one node per session, positioned proportionally along the cohort's actual date range (not evenly spaced visually unless the dates happen to be even). Each node shows session order (mono type), a short label, and its date. Past sessions render in `moss`, the next upcoming session in `signal`, future sessions in `slate`.

Use this same component in three places, sourced from the same underlying data/logic each time — don't reimplement it three different ways:
- `/programs/[id]` — showing a cohort's session schedule to a prospective student
- `/my-programs` — showing an enrolled student's own cohort progress
- `/coach/cohorts/[id]` — showing the coach the same rail, with roster below it

This is the one place to spend visual energy. Everything else (forms, tables, dashboard stat cards) should be quiet, consistent, and unstyled-by-comparison — restrained, not competing with the rail for attention.

## Restraint checklist

- No animation beyond simple hover states and a brief transition on the session-rail node that becomes "current."
- Visible keyboard focus states on all interactive elements (required, not optional).
- Mobile: nav collapses, session rail goes vertical (stacked nodes) rather than horizontal scroll.
- Empty/error states use this same type/color system — an empty `/my-programs` page should look like a deliberate, designed state, not a fallback.
