-- AlterTable
ALTER TABLE "DailyLog" ADD COLUMN     "sleepGoalHours" INTEGER NOT NULL DEFAULT 7;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "sleepGoalHours" INTEGER NOT NULL DEFAULT 7;
