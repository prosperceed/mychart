import { z } from "zod";

export const userRoleSchema = z.enum(["trader", "admin"]);

export const sessionSchema = z.object({
  userId: z.string().min(1),
  email: z.email(),
  displayName: z.string().min(1),
  image: z.string().nullable(),
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type AuthSession = z.infer<typeof sessionSchema>;
