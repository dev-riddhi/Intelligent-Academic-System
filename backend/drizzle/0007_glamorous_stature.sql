CREATE TABLE "buildings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"code" varchar(20) NOT NULL,
	"address" varchar(255),
	"floors" integer DEFAULT 1 NOT NULL,
	"description" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rooms" (
	"id" uuid PRIMARY KEY NOT NULL,
	"building_id" uuid NOT NULL,
	"name" varchar(100) NOT NULL,
	"room_number" varchar(30) NOT NULL,
	"floor" integer DEFAULT 1 NOT NULL,
	"capacity" integer DEFAULT 30 NOT NULL,
	"room_type" varchar(50) DEFAULT 'CLASSROOM' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "semesters_name_idx";--> statement-breakpoint
DROP INDEX "semesters_number_idx";--> statement-breakpoint
ALTER TABLE "semesters" ADD COLUMN "batch_id" uuid;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_building_id_buildings_id_fk" FOREIGN KEY ("building_id") REFERENCES "public"."buildings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "buildings_code_idx" ON "buildings" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "rooms_building_number_idx" ON "rooms" USING btree ("building_id","room_number");--> statement-breakpoint
CREATE INDEX "rooms_building_id_idx" ON "rooms" USING btree ("building_id");--> statement-breakpoint
ALTER TABLE "semesters" ADD CONSTRAINT "semesters_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "semesters_batch_id_idx" ON "semesters" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "semesters_name_idx" ON "semesters" USING btree ("name");--> statement-breakpoint
CREATE INDEX "semesters_number_idx" ON "semesters" USING btree ("number");