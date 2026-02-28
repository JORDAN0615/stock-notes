-- CreateTable
CREATE TABLE "StockNote" (
    "stockCode" TEXT NOT NULL PRIMARY KEY,
    "stockName" TEXT,
    "noteText" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL
);
