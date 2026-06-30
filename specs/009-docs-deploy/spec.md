# Feature Specification: Docs & Deploy

**Feature Branch**: `009-docs-deploy`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description: "Milestone 9 — Docs & Deploy. Produce README.md, AI_USAGE.md, PRODUCT_NOTES.md, confirm the seed script remains a single representative command, and optionally verify a Vercel deployment end-to-end."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - New Developer Can Run Locally (Priority: P1)

A person who has never seen the project can clone it, follow README.md exactly, and end up with a migrated, seeded, running local instance without tribal knowledge.

**Why this priority**: This is the core deliverable. If setup instructions are incomplete or inaccurate, the project cannot be evaluated, maintained, or handed off reliably.

**Independent Test**: Start from a clean checkout and follow only README.md through dependency installation, environment setup, migration, seeding, and starting the dev server. The seeded sign-in credentials and route map must match the actual app.

**Acceptance Scenarios**:

1. **Given** a fresh local checkout, **When** a developer reads README.md, **Then** they see the project overview, tech stack, prerequisites, and required environment variables before running setup commands.
2. **Given** a developer has Docker/Postgres available, **When** they follow README.md setup steps in order, **Then** dependencies install, environment variables are configured, migrations run, the seed command completes, and the dev server starts.
3. **Given** the seed command has completed, **When** the developer signs in with documented seed credentials, **Then** the documented student, coach, and admin routes are reachable according to their roles.
4. **Given** README.md lists implemented routes, **When** those routes are compared with `src/app`, **Then** the list reflects the routes actually built across Milestones 1-8, not routes from the original case-study brief that were never implemented.

---

### User Story 2 - AI Build History Is Transparent (Priority: P1)

A reviewer can read AI_USAGE.md and understand which AI tools were used, what they helped with, where they accelerated work, where they produced ambiguity or risk, and how the final code was validated.

**Why this priority**: The project was built with substantial AI assistance. The handoff needs honest provenance so reviewers can trust what was automated, what was checked, and where human attention mattered most.

**Independent Test**: Read AI_USAGE.md and verify it names Claude, speckit, and gstack QA; includes one concrete acceleration example; includes the Milestone 3 session-validation ambiguity as a concrete risk caught by follow-up QA; and explains the QA-per-milestone validation process.

**Acceptance Scenarios**:

1. **Given** a reviewer opens AI_USAGE.md, **When** they read the tool list, **Then** it states that Claude, speckit, and gstack QA were used and describes the purpose of each.
2. **Given** a reviewer reads the acceleration example, **When** they compare it with project history, **Then** the example is concrete, such as speckit-driven milestone scaffolding or auto-schedule logic, not generic boilerplate.
3. **Given** a reviewer reads the risk example, **When** they compare it with the QA reports, **Then** it accurately describes the Milestone 3 ambiguity where the blanket "Session payload is not accepted during cohort creation" error masked whether session count/date/order were independently validated until a targeted follow-up confirmed the architecture.
4. **Given** a reviewer reads the validation section, **When** they inspect the QA reports and tests, **Then** the document explains the milestone-by-milestone QA process and calls out ownership/authorization boundaries plus the concurrent enrollment race condition as the most carefully checked areas.

---

### User Story 3 - Product Decisions Are Explicit (Priority: P1)

A product reviewer can read PRODUCT_NOTES.md and understand what was prioritized, what was intentionally left out, what should improve with one more week, what to measure after launch, and why the app is valuable for Nebula students and coaches.

**Why this priority**: Documentation should explain product judgment, not just setup mechanics. The milestone order and QA findings reveal important decisions that should be preserved for future work.

**Independent Test**: Read PRODUCT_NOTES.md and verify it answers each requested product question with project-specific details and documents the two architecture decisions surfaced during QA as deliberate decisions.

**Acceptance Scenarios**:

1. **Given** a reviewer reads the priorities section, **When** they compare it with the milestone order, **Then** the notes explain that auth, ownership, and core data integrity were prioritized before higher-level features.
2. **Given** a reviewer reads the out-of-scope section, **When** they compare it with the implemented app, **Then** it explicitly excludes items such as real-time notifications, payment/billing, and anything beyond the milestone scope.
3. **Given** a reviewer reads the "one more week" section, **When** they evaluate the proposed improvements, **Then** the ideas are realistic next steps for polish, QA, and deployment hardening.
4. **Given** a reviewer reads the metrics section, **When** they plan launch measurement, **Then** they see concrete metrics such as enrollment conversion from program detail, cohort fill rate, and coach time-to-first-published-program.
5. **Given** a reviewer reads the architecture decisions, **When** they compare them with Milestone 3 and 4 behavior, **Then** the notes state that sessions are server-generated at cohort creation with count/date/order enforced independently at edit time, and that students may enroll in multiple cohorts under the same program while same-cohort duplicates are blocked.

---

### User Story 4 - Seed Command Matches Documentation (Priority: P1)

A developer can run a single documented seed command and get a representative dataset across roles, programs, cohorts, sessions, explorations, and enrollments.

**Why this priority**: README.md setup is only trustworthy if the seed script actually produces the data it promises.

**Independent Test**: Run the documented seed command independently after migration and verify the resulting dataset includes all roles and the representative records required for local QA.

**Acceptance Scenarios**:

1. **Given** a migrated local database, **When** the developer runs the documented seed command, **Then** it creates or updates one admin, two coaches, and three students with documented development credentials.
2. **Given** the seed command completes, **When** seeded content is inspected, **Then** it includes published and draft programs across both coaches, open cohorts, sessions matching each program's session count, explorations, and two to three enrollments.
3. **Given** the seed command is run more than once, **When** the database is inspected, **Then** the seed remains idempotent and does not create duplicate seed users, programs, cohorts, sessions, explorations, or enrollments.

---

### User Story 5 - Optional Production Deployment Is Verified (Priority: P2)

If the project is deployed to Vercel, a reviewer can confirm that production environment variables, database migration/seed state, authentication, and a basic enrollment flow work against the real deployed URL.

**Why this priority**: Deployment is useful but explicitly optional for this milestone. If it happens, it must be verified end-to-end rather than inferred from a successful build.

**Independent Test**: Against the production URL, sign in using production seed or test credentials, browse published programs, enroll in an open cohort, and verify the resulting state in the production database.

**Acceptance Scenarios**:

1. **Given** a Vercel deployment is performed, **When** production configuration is reviewed, **Then** `DATABASE_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` are set to production-safe values.
2. **Given** a production deployment is performed, **When** the production database is inspected, **Then** migrations and seed data have been applied to that database.
3. **Given** the deployed URL is available, **When** a tester signs in and enrolls in an available cohort, **Then** the auth flow and basic enrollment flow work against the deployed instance.
4. **Given** no Vercel deployment is performed, **When** the milestone is closed, **Then** the documentation clearly states deployment was not verified rather than implying it passed.

---

### Edge Cases

- What happens if a developer does not have Docker installed? README.md must either provide an alternative Postgres connection option or clearly state Docker/Postgres as a prerequisite.
- What happens if `.env` is missing a required value? README.md must list each required variable explicitly so the failure can be diagnosed without searching source code.
- What happens if the seed script has changed since earlier QA? README.md and PRODUCT_NOTES.md must describe the current seed script behavior, not old assumptions.
- What happens if production deployment is skipped? The milestone must record it as skipped/not verified, not as a success.
- What happens if generated documentation conflicts with actual routes or scripts? The actual codebase wins, and documentation must be corrected.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: README.md MUST include a project overview written for a new developer or reviewer.
- **FR-002**: README.md MUST list the actual technology stack used by the project.
- **FR-003**: README.md MUST list prerequisites, including Node.js version expectations and Postgres/Docker setup expectations.
- **FR-004**: README.md MUST provide step-by-step local setup instructions covering clone, install, environment setup, migration, seed, and dev server startup.
- **FR-005**: README.md MUST list required environment variables explicitly, including `DATABASE_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL`, plus any documented development seed password override.
- **FR-006**: README.md MUST explain how to run the test suite, lint/build checks, Prisma validation, and coverage if available.
- **FR-007**: README.md MUST explain how to run the seed script independently using the project-supported command.
- **FR-008**: README.md MUST summarize implemented routes by role using the routes actually present in the application after Milestones 1-8.
- **FR-009**: AI_USAGE.md MUST name Claude, speckit, and gstack QA and explain what each was used for.
- **FR-010**: AI_USAGE.md MUST include one concrete acceleration example from this project.
- **FR-011**: AI_USAGE.md MUST include one concrete wrong/incomplete/risky AI-assisted outcome from this project, specifically the Milestone 3 session-validation ambiguity and follow-up QA resolution.
- **FR-012**: AI_USAGE.md MUST explain how final code was reviewed and validated, including the QA-per-milestone process.
- **FR-013**: AI_USAGE.md MUST state that ownership/authorization boundaries and concurrent enrollment race behavior were among the most carefully checked areas.
- **FR-014**: PRODUCT_NOTES.md MUST explain what was prioritized and why, using the milestone order as evidence.
- **FR-015**: PRODUCT_NOTES.md MUST explain what was intentionally not built, including real-time notifications, payment/billing, and features beyond explicit milestone scope.
- **FR-016**: PRODUCT_NOTES.md MUST describe what one more week would improve.
- **FR-017**: PRODUCT_NOTES.md MUST list post-launch metrics, including program-view-to-enrollment conversion, cohort fill rate, and coach time-to-first-published-program.
- **FR-018**: PRODUCT_NOTES.md MUST explain what makes the product valuable for Nebula students and coaches specifically.
- **FR-019**: PRODUCT_NOTES.md MUST document as deliberate decisions that sessions are server-generated at cohort creation and that session count/date/order invariants are independently enforced at edit time via the session update path.
- **FR-020**: PRODUCT_NOTES.md MUST document as a deliberate decision that a student may enroll in multiple cohorts under the same program and only same-cohort duplicate enrollments are blocked.
- **FR-021**: The seed documentation MUST match the actual seed script and describe the representative dataset it produces across roles, programs, cohorts, sessions, explorations, and enrollments.
- **FR-022**: The seed script MUST remain runnable through a single documented command and idempotent for repeated local setup.
- **FR-023**: If Vercel deployment is performed, documentation or verification notes MUST record the production URL, required environment variables, migration/seed status, and deployed auth/enrollment verification result.
- **FR-024**: If Vercel deployment is not performed, documentation MUST explicitly state that production deployment was not verified.

### Key Entities *(include if feature involves data)*

- **Project Documentation**: README.md, AI_USAGE.md, and PRODUCT_NOTES.md. These are the primary handoff artifacts for setup, provenance, and product reasoning.
- **Seed Dataset**: The representative local data created by the seed command, currently including one admin, two coaches, three students, published and draft programs, cohorts, sessions, explorations, and enrollments.
- **Deployment Verification Record**: Conditional documentation of production URL, environment readiness, database migration/seed status, and deployed flow checks if deployment is performed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new developer can follow README.md from a clean checkout to a running, seeded local instance without asking for missing setup information.
- **SC-002**: README.md explicitly documents 100% of required environment variables needed for local startup.
- **SC-003**: README.md route tables match 100% of the implemented role-facing routes present in the app after Milestones 1-8.
- **SC-004**: The documented seed command produces the representative local dataset and remains safe to run repeatedly without duplicate seed records.
- **SC-005**: AI_USAGE.md contains at least one concrete acceleration example and at least one concrete caught-risk example from the actual build history.
- **SC-006**: PRODUCT_NOTES.md documents both QA-surfaced architecture decisions and at least three launch metrics.
- **SC-007**: If deployment is performed, the deployed URL is verified with both sign-in and enrollment; if deployment is not performed, the docs explicitly say it was not verified.

## Assumptions

- The documentation should describe the current local development workflow, not introduce new application features.
- The project uses the existing package scripts and Prisma seed configuration unless implementation later changes them deliberately.
- The default seed password is the existing development password from the codebase unless overridden by environment configuration.
- Vercel deployment is optional for the milestone and should not block the documentation deliverables when no production environment is available.
- Documentation may include technical setup commands because the primary user is a developer or project reviewer.
