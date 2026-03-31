CREATE TABLE "public"."roles" (
  "id" UUID NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "isSystem" BOOLEAN NOT NULL DEFAULT true,
  "isAssignable" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "roles_code_key" ON "public"."roles"("code");

INSERT INTO "public"."roles" (
  "id", "code", "name", "description", "isSystem", "isAssignable", "createdAt", "updatedAt"
)
VALUES
  (gen_random_uuid(), 'OWNER', 'Owner', 'Papel dono do tenant.', true, false, NOW(), NOW()),
  (gen_random_uuid(), 'ADMIN', 'Administrador', 'Papel administrativo do tenant.', true, true, NOW(), NOW()),
  (gen_random_uuid(), 'USER', 'Usuario', 'Papel operacional padrao do tenant.', true, true, NOW(), NOW())
ON CONFLICT ("code") DO NOTHING;

ALTER TABLE "public"."tenant_memberships"
ADD COLUMN "roleCode" TEXT;

UPDATE "public"."tenant_memberships"
SET "roleCode" = CASE
  WHEN "role"::text = 'OWNER' THEN 'OWNER'
  WHEN "role"::text = 'ADMIN' THEN 'ADMIN'
  WHEN "role"::text = 'USER' THEN 'USER'
  ELSE 'USER'
END;

ALTER TABLE "public"."tenant_memberships"
ALTER COLUMN "roleCode" SET NOT NULL,
ALTER COLUMN "roleCode" SET DEFAULT 'ADMIN';

ALTER TABLE "public"."tenant_memberships"
ADD CONSTRAINT "tenant_memberships_roleCode_fkey"
FOREIGN KEY ("roleCode") REFERENCES "public"."roles"("code")
ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "tenant_memberships_roleCode_idx" ON "public"."tenant_memberships"("roleCode");

ALTER TABLE "public"."tenant_memberships"
DROP COLUMN "role";
