# Research: Docs & Deploy

**Date**: 2026-06-29
**Feature**: 009-docs-deploy

## Decision: Treat Source Files as the Documentation Source of Truth

**Decision**: Build README.md route/script/environment sections from the actual repository: `package.json`, `.env.example`, `prisma/seed.ts`, `src/app`, and current tests.

**Rationale**: The user explicitly asked for documentation that matches what was actually built, not the original case-study proposal. The codebase has accumulated milestone changes, aliases, loading routes, and QA fixes, so source inspection is safer than relying on older specs.

**Alternatives considered**:
- Copy route lists from earlier specs: rejected because some specs describe intended scope or older paths.
- Write high-level setup only: rejected because the done condition requires a new person to run the app without tribal knowledge.

## Decision: Document Deployment as Conditional

**Decision**: README.md and/or handoff notes should state production deployment was not verified unless an actual deployed URL, production env vars, production migration/seed, and deployed auth/enrollment flow are checked.

**Rationale**: The user marked deployment as "plus, not mandatory" and warned not to assume deployed success. Recording skipped deployment honestly is more accurate than making unverifiable claims.

**Alternatives considered**:
- Include generic Vercel deployment steps as if complete: rejected because it would blur local readiness with production verification.
- Omit deployment entirely: rejected because the feature asks for deployment status to be explicit.

## Decision: Seed Verification Uses Existing Single Command

**Decision**: Document `npm.cmd run prisma:seed` / `npm run prisma:seed` as the supported independent seed command, with `npm.cmd exec prisma db seed` as the underlying equivalent where useful.

**Rationale**: `package.json` already exposes `prisma:seed`, and Prisma is configured to run `tsx prisma/seed.ts`. The seed is idempotent through upserts and currently creates a representative local dataset.

**Alternatives considered**:
- Add a new `seed` script: rejected unless implementation discovers a real need, because the current command already works and changing scripts could increase confusion.
- Document direct `tsx prisma/seed.ts` only: rejected because package scripts are friendlier and more stable for new developers.

## Decision: AI Usage Must Name Both Wins and Caught Risks

**Decision**: AI_USAGE.md must describe the actual use of Claude, speckit, and gstack QA, including the Milestone 3 session-validation ambiguity and follow-up QA resolution.

**Rationale**: This project used AI as both generation and QA support. The most trustworthy account includes where it accelerated work and where its output needed correction or more precise testing.

**Alternatives considered**:
- Generic AI disclosure: rejected because it would not satisfy the requested concrete examples.
- Full transcript summary: rejected because the handoff needs concise, relevant provenance rather than every interaction.

## Decision: Product Notes Preserve QA-Surfaced Architecture Decisions

**Decision**: PRODUCT_NOTES.md must explicitly state two decisions: sessions are generated server-side at cohort creation, with count/date/order enforced independently through `updateSessions()` after creation; students may enroll in multiple cohorts under the same program, while duplicate enrollment in the same cohort is blocked.

**Rationale**: Both decisions affect future product behavior and QA expectations. Documenting them prevents future contributors from mistaking them for bugs or accidental side effects.

**Alternatives considered**:
- Hide these decisions in technical docs only: rejected because they also affect product policy and user experience.
- Reopen the decisions: rejected because previous milestones and QA already established the intended behavior.
