-- DropForeignKey
ALTER TABLE "ApiVersion" DROP CONSTRAINT "ApiVersion_apiId_fkey";

-- DropForeignKey
ALTER TABLE "HealthCheckLog" DROP CONSTRAINT "HealthCheckLog_apiId_fkey";

-- AddForeignKey
ALTER TABLE "ApiVersion" ADD CONSTRAINT "ApiVersion_apiId_fkey" FOREIGN KEY ("apiId") REFERENCES "Api"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthCheckLog" ADD CONSTRAINT "HealthCheckLog_apiId_fkey" FOREIGN KEY ("apiId") REFERENCES "Api"("id") ON DELETE CASCADE ON UPDATE CASCADE;
