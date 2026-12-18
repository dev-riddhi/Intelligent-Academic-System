ALTER TABLE "timetables" ADD COLUMN "room_id" uuid;--> statement-breakpoint
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "timetables_room_day_idx" ON "timetables" USING btree ("room_id","day_of_week");