CREATE TYPE "public"."ScheduleBlockType" AS ENUM (
    'VACATION',
    'DAY_OFF',
    'TRAINING',
    'LUNCH',
    'MEETING'
);

CREATE TABLE "public"."tenant_schedule_blocks" (
    "id" UUID NOT NULL,
    "tenantId" UUID NOT NULL,
    "blockType" "public"."ScheduleBlockType" NOT NULL,
    "appliesToAllProfessionals" BOOLEAN NOT NULL DEFAULT false,
    "isRecurringWeekly" BOOLEAN NOT NULL DEFAULT false,
    "recurrenceDays" "public"."Weekday"[] NOT NULL DEFAULT ARRAY[]::"public"."Weekday"[],
    "startDate" TEXT NOT NULL,
    "endDate" TEXT,
    "startTime" TEXT,
    "endTime" TEXT,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_schedule_blocks_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."schedule_block_professionals" (
    "blockId" UUID NOT NULL,
    "professionalId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "schedule_block_professionals_pkey" PRIMARY KEY ("blockId", "professionalId")
);

CREATE INDEX "tenant_schedule_blocks_tenantId_startDate_endDate_idx"
ON "public"."tenant_schedule_blocks"("tenantId", "startDate", "endDate");

CREATE INDEX "schedule_block_professionals_professionalId_idx"
ON "public"."schedule_block_professionals"("professionalId");

ALTER TABLE "public"."tenant_schedule_blocks"
ADD CONSTRAINT "tenant_schedule_blocks_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."schedule_block_professionals"
ADD CONSTRAINT "schedule_block_professionals_blockId_fkey"
FOREIGN KEY ("blockId") REFERENCES "public"."tenant_schedule_blocks"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."schedule_block_professionals"
ADD CONSTRAINT "schedule_block_professionals_professionalId_fkey"
FOREIGN KEY ("professionalId") REFERENCES "public"."tenant_professionals"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
