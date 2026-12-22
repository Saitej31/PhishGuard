-- CreateTable
CREATE TABLE "Scan" (
    "id" SERIAL NOT NULL,
    "url" TEXT NOT NULL,
    "prediction" TEXT NOT NULL,
    "predictedClass" INTEGER NOT NULL,
    "riskScore" DOUBLE PRECISION NOT NULL,
    "phishingProbability" DOUBLE PRECISION NOT NULL,
    "legitimateProbability" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Scan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Scan_createdAt_idx" ON "Scan"("createdAt");

-- CreateIndex
CREATE INDEX "Scan_prediction_idx" ON "Scan"("prediction");
