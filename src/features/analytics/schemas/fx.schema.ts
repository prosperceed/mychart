import { z } from "zod";

const code = z.string().regex(/^[A-Z0-9]{2,10}$/);

export const fxQuerySchema = z.object({
  currencies: z
    .string()
    .transform((value) => value.split(",").filter(Boolean))
    .pipe(z.array(code).max(30)),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const fxResponseSchema = z.object({
  rates: z.record(z.string(), z.array(z.tuple([z.string(), z.number()]))),
  unsupported: z.array(z.string()),
});
