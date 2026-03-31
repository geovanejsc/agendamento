CREATE TYPE "public"."ServiceStatus" AS ENUM ('ACTIVE', 'INACTIVE');

CREATE TABLE "public"."tenant_services" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "durationInMinutes" INTEGER NOT NULL,
  "priceInCents" INTEGER NOT NULL,
  "status" "public"."ServiceStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "tenant_services_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tenant_services_tenantId_name_key"
ON "public"."tenant_services"("tenantId", "name");

CREATE INDEX "tenant_services_tenantId_createdAt_idx"
ON "public"."tenant_services"("tenantId", "createdAt");

ALTER TABLE "public"."tenant_services"
ADD CONSTRAINT "tenant_services_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
