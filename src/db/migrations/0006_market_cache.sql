CREATE TABLE "market_cache" (
	"key" text PRIMARY KEY NOT NULL,
	"payload" jsonb NOT NULL,
	"fetched_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provider_credits" (
	"provider" text NOT NULL,
	"window" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"credits" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "provider_credits_provider_window_window_start_pk" PRIMARY KEY("provider","window","window_start")
);
--> statement-breakpoint
CREATE INDEX "market_cache_fetched_idx" ON "market_cache" USING btree ("fetched_at");