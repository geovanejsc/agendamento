ALTER TABLE "public"."plans"
ADD COLUMN "stripePriceId" TEXT;

ALTER TABLE "public"."tenant_subscriptions"
ADD COLUMN "externalSubscriptionId" TEXT;

CREATE UNIQUE INDEX "plans_stripePriceId_key"
ON "public"."plans"("stripePriceId");

CREATE UNIQUE INDEX "tenant_subscriptions_externalSubscriptionId_key"
ON "public"."tenant_subscriptions"("externalSubscriptionId");
