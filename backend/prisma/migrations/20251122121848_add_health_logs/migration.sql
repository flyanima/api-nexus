-- CreateTable
CREATE TABLE "HealthCheckLog" (
    "id" TEXT NOT NULL,
    "apiId" TEXT NOT NULL,
    "status" INTEGER NOT NULL,
    "latency" INTEGER NOT NULL,
    "success" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HealthCheckLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "HealthCheckLog" ADD CONSTRAINT "HealthCheckLog_apiId_fkey" FOREIGN KEY ("apiId") REFERENCES "Api"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
