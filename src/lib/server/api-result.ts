import { ApiError } from "./api-error";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; status: number };

export async function capture<T>(run: () => Promise<T>): Promise<ApiResult<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message, status: error.status };
    }
    console.error("data source failed", error);
    return { ok: false, message: "The data source is unavailable right now.", status: 502 };
  }
}

export function unwrap<T>(result: ApiResult<T>): T {
  if (result.ok) return result.data;
  throw new ApiError(result.message, result.status);
}
