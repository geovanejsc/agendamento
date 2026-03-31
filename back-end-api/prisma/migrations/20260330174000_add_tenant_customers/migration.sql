CREATE TABLE "public"."tenant_customers" (
    "id" UUID NOT NULL,
    "tenantId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_customers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tenant_customers_tenantId_phone_key" ON "public"."tenant_customers"("tenantId", "phone");
CREATE INDEX "tenant_customers_tenantId_createdAt_idx" ON "public"."tenant_customers"("tenantId", "createdAt");

ALTER TABLE "public"."tenant_customers"
ADD CONSTRAINT "tenant_customers_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
