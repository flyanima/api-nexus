/*
  Warnings:

  - A unique constraint covering the columns `[apiKey]` on the table `Api` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `apiKey` to the `Api` table without a default value. This is not possible if the table is not empty.

*/
-- Step 1: Add apiKey column as nullable first
ALTER TABLE "Api" ADD COLUMN "apiKey" TEXT;

-- Step 2: Generate API keys for existing records
UPDATE "Api"
SET "apiKey" = 'sk-' || substring(md5(random()::text || clock_timestamp()::text || id::text) from 1 for 32)
WHERE "apiKey" IS NULL;

-- Step 3: Make apiKey NOT NULL
ALTER TABLE "Api" ALTER COLUMN "apiKey" SET NOT NULL;

-- Step 4: Create unique index
CREATE UNIQUE INDEX "Api_apiKey_key" ON "Api"("apiKey");
