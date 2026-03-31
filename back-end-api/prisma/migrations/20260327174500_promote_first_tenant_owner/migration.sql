WITH ranked_admins AS (
    SELECT
        id,
        ROW_NUMBER() OVER (PARTITION BY "tenantId" ORDER BY "createdAt" ASC, id ASC) AS position
    FROM "public"."tenant_memberships"
    WHERE role = 'ADMIN'
)
UPDATE "public"."tenant_memberships"
SET role = 'OWNER'
WHERE id IN (
    SELECT id
    FROM ranked_admins
    WHERE position = 1
);
