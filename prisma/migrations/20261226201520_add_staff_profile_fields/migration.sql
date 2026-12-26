-- AlterTable
ALTER TABLE "admin_users" ADD COLUMN     "avatar_url" TEXT,
ADD COLUMN     "last_login_at" TIMESTAMP(3),
ADD COLUMN     "title" TEXT;
