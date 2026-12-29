ALTER TYPE "public"."timeframe" ADD VALUE '1M';--> statement-breakpoint
ALTER TYPE "public"."chart_type" ADD VALUE 'hollow_candle' BEFORE 'bar';--> statement-breakpoint
ALTER TYPE "public"."drawing_tool" ADD VALUE 'extended_line' BEFORE 'horizontal_line';--> statement-breakpoint
ALTER TYPE "public"."drawing_tool" ADD VALUE 'horizontal_ray' BEFORE 'vertical_line';--> statement-breakpoint
ALTER TYPE "public"."drawing_tool" ADD VALUE 'arrow' BEFORE 'parallel_channel';--> statement-breakpoint
ALTER TYPE "public"."drawing_tool" ADD VALUE 'brush' BEFORE 'fib_retracement';--> statement-breakpoint
ALTER TYPE "public"."drawing_tool" ADD VALUE 'date_price_range' BEFORE 'long_position';