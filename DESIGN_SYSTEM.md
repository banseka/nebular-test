# Nebula — Visual Design System (v2)

Grounded in the product's real mechanic: a cohort is a fixed period (start → end date) with 2–4 sessions distributed across it. That rhythm — a short, fixed runway with clear checkpoints — is the source of the signature element below, not a decorative add-on.

## Color (v2 — use these exact hex values; no other colors introduced)

| Token      | Hex       | Use                                                                                    |
|------------|-----------|----------------------------------------------------------------------------------------|
| `canvas`   | `#F5F5F4` | Page background — neutral light, no warm tint                                          |
| `surface`  | `#FFFFFF` | Cards, panels, nav bar, form fields, modal backgrounds                                 |
| `ink`      | `#111827` | Primary text, headings, nav brand mark                                                 |
| `graphite` | `#6B7280` | Secondary text, placeholders, borders, dividers, inactive states, neutral rail line    |
| `accent`   | `#0D9488` | Primary actions (buttons, links), next-upcoming session marker, active nav state       |
| `success`  | `#16A34A` | Published, open, completed-session states, success badges                              |
| `danger`   | `#DC2626` | Errors, closed states, destructive actions, validation failures                        |

**Removed v1 tokens** — these hex values MUST NOT appear anywhere in the codebase after the redesign:
`#14213D` (ink/v1), `#FAF8F4` (paper), `#E8A33D` (signal), `#5B6472` (slate), `#4F7A5B` (moss), `#B3492F` (rust).

Avoid: purple-to-blue gradients, near-black backgrounds with a single neon accent, warm-tinted off-white backgrounds, or anything resembling a generic "AI startup" hero. The name "Nebula" is a brand name, not a design brief — don't illustrate it literally with cosmic/space visuals.

## Type

- **Display + Body** (page titles, headings, nav, forms, tables, descriptions): `Geist` or `General Sans` — one single sans family, hierarchy through weight (400 body, 500 medium labels, 600 semibold headings, 700 bold display) and size, not through multiple families.
- **Utility / data** (dates, session order numbers, ids, timestamps, counts): `IBM Plex Mono` — gives schedule data a "manifest" feel that matches the subject (a roster, a sequence).

Type scale: restrained — 3–4 heading sizes, one body size, one small/caption size. No more.

## Layout

- **Top navigation bar**, persistent across all authenticated pages: `surface` background, hairline `graphite` bottom border, logo/product mark on the left, role-aware links right-aligned, account actions (sign-out) rightmost.
- No left sidebar. Content fills the full width below the top nav.
- Content area on `canvas` background, cards/panels on `surface` with subtle `graphite`-tinted borders (no heavy shadows).
- Tables/rosters: dense, scannable, mono type for dates/counts.

## Signature element: the Session Rail (v2)

A horizontal sequence of numbered nodes connected by a thin `graphite` line, one node per session, positioned proportionally along the cohort's actual date range (not evenly spaced visually unless the dates happen to be even). Each node shows session order (mono type), a short label, and its date.

Node states:
- **Completed**: small filled circle, `success` fill
- **Next upcoming**: small filled circle, `accent` fill
- **Future**: hollow circle, `graphite` outline

Use this same component in three places, sourced from the same underlying data/logic each time — do not reimplement it three different ways:
- `/programs/[id]` — showing a cohort's session schedule to a prospective student
- `/my-programs` — showing an enrolled student's own cohort progress
- `/coach/cohorts/[id]` — showing the coach the same rail, with roster below it

This is the one place to spend visual energy. Everything else (forms, tables, dashboard stat cards) should be quiet, consistent, and unstyled-by-comparison — restrained, not competing with the rail for attention.

## Restraint checklist

- No animation beyond simple hover states and a brief transition on the session-rail node that becomes "current."
- Visible keyboard focus states on all interactive elements (required, not optional); use `accent` outline.
- Mobile: top nav collapses or wraps deliberately; session rail goes vertical (stacked nodes) rather than horizontal scroll.
- Empty/error states use the v2 type/color system — a designed, deliberate state, not a fallback.
