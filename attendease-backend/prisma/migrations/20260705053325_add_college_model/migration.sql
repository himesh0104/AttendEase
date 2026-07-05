-- AlterTable
ALTER TABLE "public"."admins" ADD COLUMN     "collegeId" UUID;

-- AlterTable
ALTER TABLE "public"."departments" ADD COLUMN     "collegeId" UUID;

-- AlterTable
ALTER TABLE "public"."faculty" ADD COLUMN     "collegeId" UUID;

-- AlterTable
ALTER TABLE "public"."students" ADD COLUMN     "collegeId" UUID;

-- CreateTable
CREATE TABLE "public"."colleges" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "contact" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "colleges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "colleges_name_key" ON "public"."colleges"("name");

-- CreateIndex
CREATE INDEX "admins_collegeId_idx" ON "public"."admins"("collegeId");

-- CreateIndex
CREATE INDEX "departments_collegeId_idx" ON "public"."departments"("collegeId");

-- CreateIndex
CREATE INDEX "faculty_collegeId_idx" ON "public"."faculty"("collegeId");

-- CreateIndex
CREATE INDEX "students_collegeId_idx" ON "public"."students"("collegeId");

-- AddForeignKey
ALTER TABLE "public"."departments" ADD CONSTRAINT "departments_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "public"."colleges"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."students" ADD CONSTRAINT "students_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "public"."colleges"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."faculty" ADD CONSTRAINT "faculty_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "public"."colleges"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."admins" ADD CONSTRAINT "admins_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "public"."colleges"("id") ON DELETE SET NULL ON UPDATE CASCADE;
