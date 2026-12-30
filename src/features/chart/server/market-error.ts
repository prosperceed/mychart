import { ApiError } from "@/lib/server/api-error";

export class MarketDataError extends ApiError {
  constructor(message: string, status: number) {
    super(message, status);
    this.name = "MarketDataError";
  }
}
