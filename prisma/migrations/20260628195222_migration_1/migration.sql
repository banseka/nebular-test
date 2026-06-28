/*
  Warnings:

  - A unique constraint covering the columns `[coachId,title]` on the table `Program` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `domain` on the `Program` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Domain" AS ENUM ('FINANCE', 'CONSULTING', 'DATA', 'PRODUCT', 'SOFTWARE_ENGINEERING', 'MARKETING', 'ENTREPRENEURSHIP');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuthAction" ADD VALUE 'PROGRAM_CREATED';
ALTER TYPE "AuthAction" ADD VALUE 'PROGRAM_UPDATED';
ALTER TYPE "AuthAction" ADD VALUE 'PROGRAM_PUBLISHED';
ALTER TYPE "AuthAction" ADD VALUE 'PROGRAM_ARCHIVED';

-- AlterTable
ALTER TABLE "Program" DROP COLUMN "domain",
ADD COLUMN     "domain" "Domain" NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'DRAFT';

-- CreateIndex
CREATE INDEX "Program_status_idx" ON "Program"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Program_coachId_title_key" ON "Program"("coachId", "title");
