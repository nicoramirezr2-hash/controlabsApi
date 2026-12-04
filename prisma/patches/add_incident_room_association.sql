ALTER TABLE "incidents"
  ALTER COLUMN "equipment_id" DROP NOT NULL;

ALTER TABLE "incidents"
  ADD COLUMN IF NOT EXISTS "room_id" UUID REFERENCES "rooms"("id") ON DELETE RESTRICT;

ALTER TABLE "incidents"
  DROP CONSTRAINT IF EXISTS "incidents_target_check";

ALTER TABLE "incidents"
  ADD CONSTRAINT "incidents_target_check"
  CHECK (("equipment_id" IS NOT NULL) <> ("room_id" IS NOT NULL));

CREATE INDEX IF NOT EXISTS "idx_incidents_room_status"
  ON "incidents" ("room_id", "estado");
