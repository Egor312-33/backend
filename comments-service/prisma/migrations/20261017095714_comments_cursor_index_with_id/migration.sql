-- DropIndex
DROP INDEX "comments_target_created_at_idx";

-- CreateIndex
CREATE INDEX "comments_target_created_at_idx" ON "comments"("target_type", "target_id", "created_at" DESC, "id" DESC);
