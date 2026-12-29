import { z } from "zod";

export const userRoleSchema = z.enum(["trader", "admin"]);

export const signInSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(60, "Display name must be 60 characters or fewer"),
});

export const sessionSchema = z.object({
  userId: z.string().min(1),
  email: z.email(),
  displayName: z.string().min(1),
  role: userRoleSchema.default("trader"),
  issuedAt: z.number().int().positive(),
  expiresAt: z.number().int().positive(),
  mode: z.enum(["mock", "neon"]),
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type AuthSession = z.infer<typeof sessionSchema>;
