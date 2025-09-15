-- AlterTable
ALTER TABLE "public"."qr_sessions" ADD COLUMN     "processedAt" TIMESTAMP(3),
ADD COLUMN     "processedForAbsent" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "qr_sessions_processedForAbsent_idx" ON "public"."qr_sessions"("processedForAbsent");
