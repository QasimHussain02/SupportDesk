import { z } from "zod";

export const idSchema = z.object({ id: z.uuid() });
export const createUserSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
});
export const updateUserSchema = z.strictObject({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.email().trim().toLowerCase().optional(),
  role: z.enum(["ADMIN", "AGENT"]).optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required");
export const statusSchema = z.strictObject({ isActive: z.boolean() });
