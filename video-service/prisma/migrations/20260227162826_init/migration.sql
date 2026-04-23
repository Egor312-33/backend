-- CreateEnum
CREATE TYPE "accesses" AS ENUM ('PUBLIC', 'PRIVATE', 'BYLINK');

-- CreateEnum
CREATE TYPE "status" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateTable
CREATE TABLE "videos" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "access" "accesses" NOT NULL DEFAULT 'BYLINK',
    "status" "status" NOT NULL DEFAULT 'PENDING',
    "slug" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "path" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "videos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "videos_slug_key" ON "videos"("slug");
