/*
  Warnings:

  - A unique constraint covering the columns `[facultyId]` on the table `faculty` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `facultyId` to the `faculty` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "announcements" DROP CONSTRAINT "announcements_facultyId_fkey";

-- DropForeignKey
ALTER TABLE "courses" DROP CONSTRAINT "courses_faculty_id_fkey";

-- DropForeignKey
ALTER TABLE "qr_sessions" DROP CONSTRAINT "qr_sessions_facultyId_fkey";

-- AlterTable
ALTER TABLE "admins" ADD COLUMN     "promoted_at" TIMESTAMP(3),
ADD COLUMN     "promoted_by" UUID;

-- AlterTable
ALTER TABLE "faculty" ADD COLUMN     "facultyId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "admin_activities" (
    "id" UUID NOT NULL,
    "admin_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "details" JSONB,
    "timestamp" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_activities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admin_activities_admin_id_idx" ON "admin_activities"("admin_id");

-- CreateIndex
CREATE INDEX "admin_activities_action_idx" ON "admin_activities"("action");

-- CreateIndex
CREATE INDEX "admin_activities_timestamp_idx" ON "admin_activities"("timestamp");

-- CreateIndex
CREATE INDEX "Batch_departmentId_idx" ON "Batch"("departmentId");

-- CreateIndex
CREATE INDEX "departments_name_idx" ON "departments"("name");

-- CreateIndex
CREATE INDEX "departments_code_idx" ON "departments"("code");

-- CreateIndex
CREATE UNIQUE INDEX "faculty_facultyId_key" ON "faculty"("facultyId");

-- AddForeignKey
ALTER TABLE "admin_activities" ADD CONSTRAINT "admin_activities_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admins"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_faculty_id_fkey" FOREIGN KEY ("faculty_id") REFERENCES "faculty"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "faculty"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "qr_sessions" ADD CONSTRAINT "qr_sessions_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "faculty"("id") ON DELETE SET NULL ON UPDATE NO ACTION;
