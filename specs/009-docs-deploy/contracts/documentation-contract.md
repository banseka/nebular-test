# Documentation Contract: Docs & Deploy

**Date**: 2026-06-29
**Feature**: 009-docs-deploy

## README.md Contract

README.md must include these sections:

- Project overview
- Tech stack
- Prerequisites
  - Node.js version expectation
  - PostgreSQL/Docker expectation
- Local setup
  - Clone repository
  - Install dependencies
  - Create `.env`
  - Required environment variables listed explicitly
  - Run migrations
  - Run seed command
  - Run dev server
- Commands
  - Tests
  - Lint
  - Build
  - Prisma validation
  - Coverage, if supported
  - Independent seed command
- Seeded accounts and dataset
- Implemented routes by role
  - Visitor/auth routes
  - Student routes
  - Coach routes
  - Admin routes
  - Shared authenticated routes
- Deployment status

## AI_USAGE.md Contract

AI_USAGE.md must answer:

- Which AI tools were used: Claude, speckit, gstack QA
- What each tool was used for
- One concrete acceleration example
- One concrete wrong/incomplete/risky example
- How final code was reviewed and validated
- Which areas were checked most carefully

Required specific risk example:

- Milestone 3 session-validation ambiguity: the blanket "Session payload is not accepted during cohort creation" error masked whether session count/date/order were independently validated; targeted follow-up QA confirmed the real architecture.

Required careful-check areas:

- Ownership/authorization boundaries
- Concurrent enrollment race condition

## PRODUCT_NOTES.md Contract

PRODUCT_NOTES.md must answer:

- What was prioritized and why
- What was intentionally not built
- What one more week would improve
- What to measure after launch
- What makes the product valuable for Nebula students and coaches
- Architectural decision A: sessions are server-generated at cohort creation, with independent count/date/order enforcement at edit time through the session update path
- Architectural decision B: students may enroll in multiple cohorts under the same program; only duplicate enrollment in the same cohort is blocked

## Seed Contract

The documented seed command must:

- Be a single package-supported command
- Produce representative local data across all roles and major entities
- Be idempotent
- Match README.md claims

## Deployment Contract

If deployed, verification notes must include:

- Production URL
- Confirmation that `DATABASE_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` are set for production
- Production migration status
- Production seed/test account status
- Deployed auth flow result
- Deployed enrollment flow result

If not deployed, notes must explicitly say production deployment was not verified.
