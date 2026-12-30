import { fxQuerySchema } from "@/features/analytics/schemas/fx.schema";
import { getRates } from "@/features/analytics/server/fx-source";
import { handleApiRequest } from "@/lib/server/api-route";

export function GET(request: Request) {
  return handleApiRequest(request, fxQuerySchema, ({ currencies, from }) => getRates(currencies, from));
}
