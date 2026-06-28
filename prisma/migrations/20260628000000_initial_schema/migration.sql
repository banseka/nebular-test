CREATE TYPE "Role" AS ENUM ('STUDENT', 'COACH', 'ADMIN');
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
CREATE TYPE "ProgramStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "CohortStatus" AS ENUM ('OPEN', 'FULL', 'CLOSED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "role" "Role" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Program" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "targetAudience" TEXT NOT NULL,
  "difficulty" "Difficulty" NOT NULL,
  "sessionsCount" INTEGER NOT NULL,
  "recommendedCohortSize" INTEGER NOT NULL DEFAULT 3,
  "maxCohortSize" INTEGER NOT NULL,
  "learningOutcomes" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "status" "ProgramStatus" NOT NULL,
  "coachId" TEXT NOT NULL,
  CONSTRAINT "Program_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Cohort" (
  "id" TEXT NOT NULL,
  "programId" TEXT NOT NULL,
  "startDate" TIMESTAMP(3) NOT NULL,
  "endDate" TIMESTAMP(3) NOT NULL,
  "maxParticipants" INTEGER NOT NULL,
  "status" "CohortStatus" NOT NULL DEFAULT 'OPEN',
  CONSTRAINT "Cohort_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Session" (
  "id" TEXT NOT NULL,
  "cohortId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "dateTime" TIMESTAMP(3) NOT NULL,
  "durationMinutes" INTEGER NOT NULL DEFAULT 45,
  "order" INTEGER NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Enrollment" (
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "cohortId" TEXT NOT NULL,
  "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Exploration" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "dueDate" TIMESTAMP(3),
  "programId" TEXT,
  "sessionId" TEXT,
  CONSTRAINT "Exploration_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ExplorationSubmission" (
  "id" TEXT NOT NULL,
  "explorationId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "responseText" TEXT NOT NULL,
  "feedback" TEXT,
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ExplorationSubmission_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "Program_coachId_idx" ON "Program"("coachId");
CREATE INDEX "Cohort_programId_idx" ON "Cohort"("programId");
CREATE UNIQUE INDEX "Session_cohortId_order_key" ON "Session"("cohortId", "order");
CREATE INDEX "Session_cohortId_idx" ON "Session"("cohortId");
CREATE UNIQUE INDEX "Enrollment_studentId_cohortId_key" ON "Enrollment"("studentId", "cohortId");
CREATE INDEX "Enrollment_cohortId_idx" ON "Enrollment"("cohortId");
CREATE INDEX "Exploration_programId_idx" ON "Exploration"("programId");
CREATE INDEX "Exploration_sessionId_idx" ON "Exploration"("sessionId");
CREATE UNIQUE INDEX "ExplorationSubmission_explorationId_studentId_key" ON "ExplorationSubmission"("explorationId", "studentId");
CREATE INDEX "ExplorationSubmission_studentId_idx" ON "ExplorationSubmission"("studentId");

ALTER TABLE "Program" ADD CONSTRAINT "Program_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Cohort" ADD CONSTRAINT "Cohort_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Session" ADD CONSTRAINT "Session_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "Cohort"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "Cohort"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Exploration" ADD CONSTRAINT "Exploration_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Exploration" ADD CONSTRAINT "Exploration_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExplorationSubmission" ADD CONSTRAINT "ExplorationSubmission_explorationId_fkey" FOREIGN KEY ("explorationId") REFERENCES "Exploration"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExplorationSubmission" ADD CONSTRAINT "ExplorationSubmission_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
