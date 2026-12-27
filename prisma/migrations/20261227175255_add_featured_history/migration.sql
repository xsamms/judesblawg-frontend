-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "featured_at" TIMESTAMP(3),
ADD COLUMN     "was_featured" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "posts_was_featured_idx" ON "posts"("was_featured");
