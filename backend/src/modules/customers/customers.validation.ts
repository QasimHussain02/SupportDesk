import { z } from "zod";

export const idSchema = z.object({ id: z.uuid() });

export const createCustomerSchema = z.strictObject({
  fullName: z.string().trim().min(2).max(100),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().max(50).optional().nullable(),
  organization: z.string().trim().max(100).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const updateCustomerSchema = z.strictObject({
  fullName: z.string().trim().min(2).max(100).optional(),
  email: z.email().trim().toLowerCase().optional(),
  phone: z.string().trim().max(50).optional().nullable(),
  organization: z.string().trim().max(100).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const customerQuerySchema = z.object({
  page: z.string().optional().transform((val) => parseInt(val || "1", 10)),
  limit: z.string().optional().transform((val) => parseInt(val || "20", 10)),
  search: z.string().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerQueryInput = z.infer<typeof customerQuerySchema>;
