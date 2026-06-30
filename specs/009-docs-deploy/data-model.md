# Data Model: Docs & Deploy

**Date**: 2026-06-29
**Feature**: 009-docs-deploy

## Summary

No new application data entities or schema changes are required. This milestone documents existing project behavior and verifies the existing seed dataset.

## Documentation Artifacts

| Artifact | Purpose | Required Content |
| --- | --- | --- |
| README.md | New developer setup and route handoff | Overview, tech stack, prerequisites, env vars, setup commands, test commands, seed command, implemented routes by role |
| AI_USAGE.md | AI provenance and validation history | Tools used, concrete acceleration example, concrete caught-risk example, QA-per-milestone validation, carefully checked areas |
| PRODUCT_NOTES.md | Product reasoning and next-step context | Priorities, intentional omissions, one-more-week improvements, launch metrics, Nebula-specific value, architecture decisions |

## Existing Seed Dataset

The current seed script is `prisma/seed.ts`, invoked by the Prisma seed configuration in `package.json`.

| Seed Area | Current Representative Records |
| --- | --- |
| Users | 1 ADMIN (`admin@nebula.dev`), 2 COACH (`coach.product@nebula.dev`, `coach.data@nebula.dev`), 3 STUDENT (`student.one@nebula.dev`, `student.two@nebula.dev`, `student.three@nebula.dev`) |
| Programs | 3 programs across two coaches: 2 PUBLISHED and 1 DRAFT |
| Cohorts | 2 OPEN cohorts under published programs |
| Sessions | 5 sessions matching their program `sessionsCount` and cohort date ranges |
| Explorations | 2 explorations linked to seeded programs/sessions |
| Enrollments | 3 enrollments with no duplicate student/cohort pairs and no over-capacity cohort |

## Documentation Validation Rules

- README.md route summaries must be derived from implemented `src/app` routes.
- README.md setup commands must match `package.json` scripts and `.env.example`.
- AI_USAGE.md must reference real build/QA history rather than generic AI statements.
- PRODUCT_NOTES.md must preserve the two QA-surfaced architecture decisions.
- Deployment verification must be explicitly marked verified or not verified.

## State Transitions

Documentation state is binary for this milestone:

1. Draft docs exist but are not validated.
2. Docs are validated against source files, seed script, and command checks.
3. If production deployment is performed, deployment notes move from "not verified" to "verified" only after real deployed auth and enrollment checks pass.
