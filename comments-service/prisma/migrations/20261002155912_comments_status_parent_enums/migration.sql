-- CreateEnum
CREATE TYPE "CommentStatus" AS ENUM ('ACTIVE', 'HIDDEN', 'DELETED');

-- CreateEnum
CREATE TYPE "TargetType" AS ENUM ('cms_streamer_photo', 'cms_epoch_photo', 'cms_squad_photo');

-- AlterTable: приводим существующие данные без потери
ALTER TABLE "comments"
  ALTER COLUMN "target_type" TYPE "TargetType" USING "target_type"::"TargetType",
  ALTER COLUMN "target_id"   TYPE TEXT         USING "target_id"::text;

-- AlterTable: новые колонки
ALTER TABLE "comments"
  ADD COLUMN "status"    "CommentStatus" NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "parent_id" TEXT;

-- CreateIndex
CREATE INDEX "comments_parent_id_idx" ON "comments"("parent_id");

-- AddForeignKey
ALTER TABLE "comments"
  ADD CONSTRAINT "comments_parent_id_fkey"
  FOREIGN KEY ("parent_id") REFERENCES "comments"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;