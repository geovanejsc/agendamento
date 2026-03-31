ALTER TYPE "public"."AppointmentStatus" RENAME TO "AppointmentStatus_old";

CREATE TYPE "public"."AppointmentStatus" AS ENUM (
    'PENDING',
    'CONFIRMED',
    'COMPLETED',
    'CANCELED',
    'NO_SHOW'
);

ALTER TABLE "public"."tenant_appointments"
ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "public"."tenant_appointments"
ALTER COLUMN "status" TYPE "public"."AppointmentStatus"
USING (
    CASE "status"::text
        WHEN 'SCHEDULED' THEN 'PENDING'
        WHEN 'COMPLETED' THEN 'COMPLETED'
        WHEN 'CANCELED' THEN 'CANCELED'
        ELSE 'PENDING'
    END
)::"public"."AppointmentStatus";

ALTER TABLE "public"."tenant_appointments"
ALTER COLUMN "status" SET DEFAULT 'PENDING';

DROP TYPE "public"."AppointmentStatus_old";
