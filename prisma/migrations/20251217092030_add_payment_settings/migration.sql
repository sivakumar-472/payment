-- CreateTable
CREATE TABLE "PaymentSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "hide_cod_for_subscription" BOOLEAN NOT NULL,
    "rename_bogus_for_otp" BOOLEAN NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentSettings_shop_key" ON "PaymentSettings"("shop");
