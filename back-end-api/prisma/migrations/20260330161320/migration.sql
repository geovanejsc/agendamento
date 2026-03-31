DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'tenant_professionals'
  ) THEN
    ALTER TABLE "public"."tenant_professionals"
    ALTER COLUMN "id" DROP DEFAULT,
    ALTER COLUMN "updatedAt" DROP DEFAULT;
  END IF;
END $$;
