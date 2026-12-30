CREATE TYPE "public"."ai_report_kind" AS ENUM('weekly', 'trade');--> statement-breakpoint
CREATE TYPE "public"."ai_usage_feature" AS ENUM('weekly_review', 'trade_review', 'chat');--> statement-breakpoint
CREATE TYPE "public"."ai_usage_status" AS ENUM('ok', 'error', 'cached', 'limited', 'refused');--> statement-breakpoint
CREATE TABLE "ai_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"feature" "ai_usage_feature" NOT NULL,
	"status" "ai_usage_status" NOT NULL,
	"model" text,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"estimated_cost_usd" numeric(12, 6),
	"latency_ms" integer,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "stop_changes" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_reports" ADD COLUMN "kind" "ai_report_kind" DEFAULT 'weekly' NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_reports" ADD COLUMN "cache_key" text;--> statement-breakpoint
ALTER TABLE "ai_reports" ADD COLUMN "trade_id" text;--> statement-breakpoint
ALTER TABLE "ai_reports" ADD COLUMN "content" jsonb;--> statement-breakpoint
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_usage_profile_created_idx" ON "ai_usage" USING btree ("profile_id","created_at");--> statement-breakpoint
CREATE INDEX "ai_usage_created_idx" ON "ai_usage" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "ai_reports_profile_cache_key_idx" ON "ai_reports" USING btree ("profile_id","cache_key");