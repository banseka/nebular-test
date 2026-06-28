-- CreateEnum
CREATE TYPE "AuthAction" AS ENUM ('SIGNUP', 'SIGNIN', 'FAILED_SIGNIN', 'ADMIN_CREATE_USER');

-- CreateEnum
CREATE TYPE "AuthResult" AS ENUM ('SUCCESS', 'FAILURE');

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actorId" TEXT,
    "action" "AuthAction" NOT NULL,
    "result" "AuthResult" NOT NULL,
    "metadata" JSONB,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
