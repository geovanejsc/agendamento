CREATE TYPE "public"."ProfessionalStatus" AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE "public"."Weekday" AS ENUM (
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY'
);

CREATE TABLE "public"."tenant_professionals" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "workDays" "public"."Weekday"[] NOT NULL,
  "workStartTime" TEXT NOT NULL,
  "workEndTime" TEXT NOT NULL,
  "breakStartTime" TEXT,
  "breakEndTime" TEXT,
  "status" "public"."ProfessionalStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "tenant_professionals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."professional_services" (
  "professionalId" UUID NOT NULL,
  "serviceId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "professional_services_pkey" PRIMARY KEY ("professionalId", "serviceId")
);

CREATE UNIQUE INDEX "tenant_professionals_tenantId_name_key"
ON "public"."tenant_professionals"("tenantId", "name");

CREATE INDEX "tenant_professionals_tenantId_createdAt_idx"
ON "public"."tenant_professionals"("tenantId", "createdAt");

CREATE INDEX "professional_services_serviceId_idx"
ON "public"."professional_services"("serviceId");

ALTER TABLE "public"."tenant_professionals"
ADD CONSTRAINT "tenant_professionals_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."professional_services"
ADD CONSTRAINT "professional_services_professionalId_fkey"
FOREIGN KEY ("professionalId") REFERENCES "public"."tenant_professionals"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."professional_services"
ADD CONSTRAINT "professional_services_serviceId_fkey"
FOREIGN KEY ("serviceId") REFERENCES "public"."tenant_services"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
