ALTER TABLE "public"."tenants"
ADD COLUMN "stripeCustomerId" TEXT;

CREATE UNIQUE INDEX "tenants_stripeCustomerId_key"
ON "public"."tenants"("stripeCustomerId");
