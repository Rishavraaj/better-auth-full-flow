/*
  Warnings:

  - You are about to drop the column `memberId` on the `teamMember` table. All the data in the column will be lost.
  - Added the required column `userId` to the `teamMember` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "teamMember" DROP COLUMN "memberId",
ADD COLUMN     "userId" TEXT NOT NULL;
