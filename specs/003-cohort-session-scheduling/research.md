# Research Notes: Cohort & Session Scheduling

## Existing Patterns (Milestones 1 & 2)

All technical context is already established. No new technologies or patterns
are required. Key research anchors:

### Authorization Pattern (from M1/M2)
- Server Actions check `getServerSession(authOptions)` for authentication
- Ownership enforced via domain functions (e.g., `requireProgramOwner`)
- Coach role checked at page level and in Server Actions
- Admin create-coach pattern from M1 for reference

### Domain Layer Pattern (from M2)
- `src/lib/domain/programs.ts`: CRUD functions calling Prisma directly with
  inline authorization
- `src/lib/validation/programs.ts`: zod schemas with cross-field refinement
- Audit logging via `logAuthEvent` with AuthAction enum

### Session Model Considerations
- Session dates stored as DateTime (PostgreSQL timestamptz)
- Order values are small integers (1..sessionsCount)
- durationMinutes defaults to 45, stored as Int
- Session `order` + `cohortId` need a compound unique constraint to prevent
  duplicates within a cohort

### Auto-Schedule Algorithm
- For N sessions over D days (endDate - startDate):
  - If N = 1: session date = startDate
  - If N > 1: interval = D / (N - 1); session i = startDate + i * interval
- All dates rounded to start of day (00:00:00) as default proposals
- Coach can override each date/time individually after proposal
- Algorithm lives in a pure function for easy testing

### CohortStatus Enum
- Extend existing CohortStatus enum with FULL (for future enrollment milestone)
- At this milestone: coach sets OPEN ↔ CLOSED manually; FULL added now to avoid
  schema migration later
- Status transitions validated server-side

### Prisma Schema Changes
- Add `FULL` to existing CohortStatus enum in schema.prisma
- Session model already exists with basic fields — verify it has:
  - `order Int`
  - `durationMinutes Int @default(45)`
  - `@@unique([cohortId, order])` for duplicate prevention
- Add `cohorts Cohort[]` relation to Program model if missing
- Session already belongs to Cohort via `session.cohortId` foreign key
