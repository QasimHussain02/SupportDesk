import { Request, Response } from "express";
import { z } from "zod";
import { customerService } from "./customers.service";
import { asyncHandler, AppError } from "@/utils/errorHandler";
import { AuthenticatedRequest } from "@/types";
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerQuerySchema,
  idSchema,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerQueryInput,
} from "./customers.validation";

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new AppError(
      result.error.issues.map((issue: any) => issue.message).join("; "),
      400,
    );
  }
  return result.data;
}

export const customerController = {
  createCustomer: asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const input: CreateCustomerInput = parse(createCustomerSchema, req.body);
      const customer = await customerService.createCustomer(
        input,
        req.user!.companyId,
      );
      res.status(201).json({ success: true, data: customer });
    }
  ),

  getCustomers: asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const query: CustomerQueryInput = parse(
        customerQuerySchema,
        req.query,
      );
      const result = await customerService.getCustomers(
        req.user!.companyId,
        query,
      );
      res.json({ success: true, data: result });
    }
  ),

  getCustomerById: asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const { id }: { id: string } = parse(idSchema, req.params);
      const customer = await customerService.getCustomerById(
        id,
        req.user!.companyId,
      );
      res.json({ success: true, data: customer });
    }
  ),

  updateCustomer: asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const { id }: { id: string } = parse(idSchema, req.params);
      const input: UpdateCustomerInput = parse(
        updateCustomerSchema,
        req.body,
      );
      const customer = await customerService.updateCustomer(
        id,
        input,
        req.user!.companyId,
      );
      res.json({ success: true, data: customer });
    }
  ),

  deleteCustomer: asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const { id }: { id: string } = parse(idSchema, req.params);
      await customerService.deleteCustomer(id, req.user!.companyId);
      res.json({ success: true, message: "Customer deleted successfully." });
    }
  ),
};
