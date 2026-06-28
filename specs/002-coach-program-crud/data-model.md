# Data Model: Coach Program CRUD

## Enums

### ProgramStatus

| Value | Meaning |
|-------|---------|
| DRAFT | Program is being authored; not visible to students |
| PUBLISHED | Program is visible to students and available for enrollment |
| ARCHIVED | Program is retired; not visible to students |

### Domain

Finance, Consulting, Data, Product, Software Engineering, Marketing,
Entrepreneurship

### Difficulty

BEGINNER, INTERMEDIATE, ADVANCED

## Program Model

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | String (cuid) | @id @default(cuid()) | |
| coachId | String | required | FK to User.id |
| coach | User | @relation | The owning coach |
| title | String | required, max 200 | Unique per coach |
| description | String | required, max 2000 | |
| domain | Domain | required (enum) | |
| targetAudience | String | required, max 500 | |
| difficulty | Difficulty | required (enum) | |
| sessionsCount | Int | required, 2-4 | |
| recommendedCohortSize | Int | required, default 3 | Must be <= maxCohortSize |
| maxCohortSize | Int | required, default value TBD, 1-20 | Must be >= recommendedCohortSize |
| learningOutcomes | String[] | required, min 1 item | |
| status | ProgramStatus | required, default DRAFT | |
| cohorts | Cohort[] | optional relation | Zero or more cohorts |
| createdAt | DateTime | @default(now()) | |
| updatedAt | DateTime | @updatedAt | |

### Indexes

- `@@unique([coachId, title])` — Title unique per coach
- `@@index([status])` — Fast published-only queries

### Relations

- Program N:1 User (coach) — A coach owns many programs
- Program 1:N Cohort (future) — A program has many cohorts

## Prisma Schema Addition

```prisma
enum ProgramStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum Domain {
  FINANCE
  CONSULTING
  DATA
  PRODUCT
  SOFTWARE_ENGINEERING
  MARKETING
  ENTREPRENEURSHIP
}

enum Difficulty {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}

model Program {
  id                   String         @id @default(cuid())
  coachId              String
  coach                User           @relation(fields: [coachId], references: [id])
  title                String
  description          String
  domain               Domain
  targetAudience       String
  difficulty           Difficulty
  sessionsCount        Int
  recommendedCohortSize Int           @default(3)
  maxCohortSize        Int
  learningOutcomes     String[]
  status               ProgramStatus  @default(DRAFT)
  cohorts              Cohort[]
  createdAt            DateTime       @default(now())
  updatedAt            DateTime       @updatedAt

  @@unique([coachId, title])
  @@index([status])
}
```

Update the User model to add the programs relation:

```prisma
model User {
  // ... existing fields
  programs Program[]
}
```

## AuthAction Enum Extension

Add to the existing `AuthAction` enum:

```prisma
enum AuthAction {
  SIGNUP
  SIGNIN
  FAILED_SIGNIN
  ADMIN_CREATE_USER
  PROGRAM_CREATED
  PROGRAM_UPDATED
  PROGRAM_PUBLISHED
  PROGRAM_ARCHIVED
}
```

## Validation Rules (zod)

| Field | Rule |
|-------|------|
| title | z.string().min(1).max(200) |
| description | z.string().min(1).max(2000) |
| domain | z.nativeEnum(Domain) |
| targetAudience | z.string().min(1).max(500) |
| difficulty | z.nativeEnum(Difficulty) |
| sessionsCount | z.number().int().min(2).max(4) |
| recommendedCohortSize | z.number().int().default(3) |
| maxCohortSize | z.number().int().min(1).max(20) |
| learningOutcomes | z.array(z.string().min(1)).min(1) |
| status | z.nativeEnum(ProgramStatus).optional() |

Cross-field validation: `maxCohortSize >= recommendedCohortSize`
