import { z } from "zod";

export const registerSchema = z.object({
  companyName: z
    .string({ message: "Company name is required" })
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must not exceed 100 characters"),
  adminName: z
    .string({ message: "Admin name is required" })
    .min(2, "Admin name must be at least 2 characters")
    .max(100, "Admin name must not exceed 100 characters"),
  adminEmail: z
    .string({ message: "Admin email is required" })
    .email("Invalid email format"),
  password: z
    .string({ message: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must not exceed 128 characters"),
});

export const loginSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .email("Invalid email format"),
  password: z.string({ message: "Password is required" }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
