/*
  Warnings:

  - You are about to drop the column `name` on the `category_translations` table. All the data in the column will be lost.
  - Added the required column `title` to the `category_translations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "category_translations" RENAME COLUMN "name" TO "title";