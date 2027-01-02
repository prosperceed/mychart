import "server-only";
import type { z } from "zod";
import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import { getSession } from "@/features/auth/server/session";
import { ApiError } from "./api-error";

export async function handleApiRequest<S extends z.ZodType>(
  request: Request,
  schema: S,
  run: (query: z.infer<S>, session: AuthSession) => Promise<unknown>,
): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = schema.safeParse(params);
  if (!parsed.success) {
    return Response.json({ error: "That request was not valid." }, { status: 400 });
  }

  try {
    return Response.json(await run(parsed.data, session));
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("api request failed", error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

const MAX_BODY_BYTES = 256_000;

export async function handleJsonPost<S extends z.ZodType>(
  request: Request,
  schema: S,
  run: (body: z.infer<S>, session: AuthSession) => Promise<unknown>,
  maxBytes = MAX_BODY_BYTES,
): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  const text = await request.text();
  if (text.length > maxBytes) {
    return Response.json({ error: "That request is too large." }, { status: 413 });
  }
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "That request was not valid." }, { status: 400 });
  }
  try {
    const result = await run(parsed.data, session);
    return result instanceof Response ? result : Response.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("api request failed", error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
