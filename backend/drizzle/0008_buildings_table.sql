-- 0008_buildings_table.sql
-- Adds buildings table and links rooms.building_id -> buildings.id

CREATE TABLE IF NOT EXISTS "buildings" (
  "id" uuid PRIMARY KEY NOT NULL,
  "name" varchar(150) NOT NULL,
  "code" varchar(20) NOT NULL,
  "address" text,
  "total_floors" integer DEFAULT 1 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "buildings_total_floors_positive_check" CHECK ("total_floors" > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS "buildings_name_uq_idx" ON "buildings" USING btree ("name");
CREATE UNIQUE INDEX IF NOT EXISTS "buildings_code_uq_idx" ON "buildings" USING btree ("code");
CREATE INDEX IF NOT EXISTS "buildings_is_active_idx" ON "buildings" USING btree ("is_active");

ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "building_id" uuid REFERENCES "public"."buildings"("id") ON DELETE restrict;
ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "floor" integer;
CREATE INDEX IF NOT EXISTS "rooms_building_id_idx" ON "rooms" USING btree ("building_id");
