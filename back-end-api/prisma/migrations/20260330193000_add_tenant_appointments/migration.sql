CREATE TYPE "public"."AppointmentStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELED');

CREATE TABLE "public"."tenant_appointments" (
    "id" UUID NOT NULL,
    "tenantId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "serviceId" UUID NOT NULL,
    "professionalId" UUID NOT NULL,
    "appointmentDate" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "status" "public"."AppointmentStatus" NOT NULL DEFAULT 'SCHEDULED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_appointments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "tenant_appointments_tenantId_appointmentDate_professionalId_idx"
ON "public"."tenant_appointments"("tenantId", "appointmentDate", "professionalId");

CREATE INDEX "tenant_appointments_tenantId_appointmentDate_customerId_idx"
ON "public"."tenant_appointments"("tenantId", "appointmentDate", "customerId");

ALTER TABLE "public"."tenant_appointments"
ADD CONSTRAINT "tenant_appointments_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."tenant_appointments"
ADD CONSTRAINT "tenant_appointments_customerId_fkey"
FOREIGN KEY ("customerId") REFERENCES "public"."tenant_customers"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."tenant_appointments"
ADD CONSTRAINT "tenant_appointments_serviceId_fkey"
FOREIGN KEY ("serviceId") REFERENCES "public"."tenant_services"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."tenant_appointments"
ADD CONSTRAINT "tenant_appointments_professionalId_fkey"
FOREIGN KEY ("professionalId") REFERENCES "public"."tenant_professionals"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
