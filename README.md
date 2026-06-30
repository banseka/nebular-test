# Nebula Job Immersion Platform

Nebula is a role-based job immersion platform for students, coaches, and admins.
Students browse published programs and enroll in cohorts. Coaches create and
manage programs, cohorts, and session schedules. Admins monitor the platform and
create coach/admin accounts.

This README reflects the routes and behavior currently implemented in the repo,
not the original case-study wish list.

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript 5
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- next-auth credentials auth
- zod validation
- Vitest

## Prerequisites

- Node.js 20.x recommended
- npm
- PostgreSQL reachable from `DATABASE_URL`
- Docker is optional but recommended for local PostgreSQL if you do not already
  have Postgres installed

Example local Postgres with Docker:

```bash
docker run --name nebula-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nebula_dev -p 5432:5432 -d postgres:16
```

If that container already exists, start it instead:

```bash
docker start nebula-postgres
```

## Local Setup

1. Clone the repository and enter it:

   ```bash
   git clone <repo-url>
   cd nebula-app
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` from `.env.example`:

   ```bash
   copy .env.example .env
   ```

   On macOS/Linux:

   ```bash
   cp .env.example .env
   ```

4. Confirm `.env` contains these required values:

   | Variable | Required | Purpose | Local example |
   | --- | --- | --- | --- |
   | `DATABASE_URL` | Yes | PostgreSQL connection used by Prisma | `postgresql://postgres:postgres@localhost:5432/nebula_dev?schema=public` |
   | `NEXTAUTH_URL` | Yes | Base URL used by NextAuth callbacks | `http://127.0.0.1:3000` |
   | `NEXTAUTH_SECRET` | Yes | Secret used by NextAuth session/auth internals | Use a long random string |
   | `DEV_SEED_PASSWORD` | No | Overrides the default seeded account password | `NebulaDev123!` |

5. Run database migrations:

   ```bash
   npm run prisma:migrate
   ```

6. Seed deterministic development data:

   ```bash
   npm run prisma:seed
   ```

7. Start the dev server:

   ```bash
   npm run dev
   ```

8. Open the app:

   ```text
   http://127.0.0.1:3000
   ```

## Seeded Accounts

All seeded users use `DEV_SEED_PASSWORD` from `.env`, or `NebulaDev123!` if the
variable is not set.

| Role | Email | Default password |
| --- | --- | --- |
| Admin | `admin@nebula.dev` | `NebulaDev123!` |
| Coach | `coach.product@nebula.dev` | `NebulaDev123!` |
| Coach | `coach.data@nebula.dev` | `NebulaDev123!` |
| Student | `student.one@nebula.dev` | `NebulaDev123!` |
| Student | `student.two@nebula.dev` | `NebulaDev123!` |
| Student | `student.three@nebula.dev` | `NebulaDev123!` |

The seed script is idempotent. It uses stable IDs and upserts, so running it
more than once updates the same seed records instead of creating duplicates.

## Seed Dataset

`npm run prisma:seed` runs Prisma's configured seed command:

```text
tsx prisma/seed.ts
```

It creates a representative local dataset:

- 1 admin, 2 coaches, and 3 students
- 3 programs across both coaches
- 2 published programs and 1 draft program
- 2 open cohorts under published programs
- 5 sessions that match each program's `sessionsCount`
- 2 explorations linked to seeded programs/sessions
- 3 enrollments with no duplicate student/cohort pairs and no overfilled cohort

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Build production Next.js app |
| `npm run start` | Start built production app |
| `npm run lint` | Run Next lint |
| `npm test` | Run Vitest suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run prisma:validate` | Validate Prisma schema |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run local Prisma migration flow |
| `npm run prisma:seed` | Run the seed script independently |
| `npm exec vitest run -- --coverage` | Run Vitest with coverage |

## Implemented Routes

### Visitor and Auth

| Route | Access | Notes |
| --- | --- | --- |
| `/` | Public | Landing/home page |
| `/auth/signin` | Public | Styled sign-in page |
| `/auth/signup` | Public | Styled public student signup page |
| `/signin` | Public | Redirects to `/auth/signin` |
| `/signup` | Public | Redirects to `/auth/signup` |
| `/api/auth/[...nextauth]` | Internal API | NextAuth route |

### Student

| Route | Access | Notes |
| --- | --- | --- |
| `/programs` | Any authenticated role can read | Lists only published programs; supports title, domain, and coach filters |
| `/programs/[id]` | Any authenticated role can read | Shows only published program details and cohorts; students can enroll in open cohorts |
| `/my-programs` | Student only | Lists enrolled cohorts with program, coach, participants, and full session schedule |

### Coach

| Route | Access | Notes |
| --- | --- | --- |
| `/coach/programs` | Coach only | Lists the coach's own programs |
| `/coach/programs/new` | Coach only | Create program form |
| `/coach/programs/[id]` | Owning coach only | Edit program, publish/archive, view cohorts, create cohorts for published programs |
| `/coach/cohorts/[id]/edit` | Owning coach only | Edit cohort session schedule and open/close cohort |

Exploration domain/server-action support exists under `src/app/coach/explorations/actions.ts`
and `src/lib/domain/explorations.ts`, but there is no implemented
`/coach/explorations` page in `src/app` at the time of this README.

### Admin

| Route | Access | Notes |
| --- | --- | --- |
| `/admin` | Admin only | Dashboard counts, upcoming sessions, latest enrollments |
| `/admin/coaches` | Admin only | List coach accounts |
| `/admin/coaches/new` | Admin only | Create coach account; can also create admin via explicit checkbox |

## Important Business Rules

- Public signup always creates a `STUDENT`, regardless of client-supplied role.
- Coach/admin accounts are created by admins only.
- Coach program/cohort/session mutation paths enforce ownership server-side.
- Public program browsing only shows `PUBLISHED` programs.
- Cohorts can only be created for published programs.
- Cohort sessions are generated server-side at cohort creation.
- Session count/date/order invariants are enforced when sessions are edited.
- Students can enroll in multiple cohorts under the same program.
- Duplicate enrollment in the same cohort is blocked.
- Full cohorts reject new enrollments with `Cohort is full`.
- When the final seat is filled, the cohort status flips to `FULL` in the same transaction as the enrollment.

## Validation

Useful final checks:

```bash
npm run prisma:validate
npm test
npm run lint
npm run build
npm exec vitest run -- --coverage
```

## Deployment Status

Production deployment has not been verified in this workspace. No Vercel URL,
production environment-variable check, production migration/seed check, or
deployed auth/enrollment QA result is recorded here.

If deploying to Vercel, verify all of the following against the real deployed
instance before marking production ready:

- `DATABASE_URL` points at the production database
- `NEXTAUTH_SECRET` is set to a production-safe secret
- `NEXTAUTH_URL` matches the deployed URL
- Production migrations have run
- Production seed/test data exists if needed for review
- Sign-in works on the deployed URL
- A student can complete a basic enrollment flow on the deployed URL
