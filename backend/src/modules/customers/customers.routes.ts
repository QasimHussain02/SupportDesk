import { Router } from "express";
import { customerController } from "./customers.controller";
import { authenticate } from "@/middleware/auth";
import { requireAdmin, requireAgent } from "@/middleware/role";
import { AuthenticatedRequest } from "@/types";
import { asyncHandler } from "@/utils/errorHandler";
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerQuerySchema,
  idSchema,
} from "./customers.validation";

const router = Router();

const parse =
  (schema: any) =>
  (req: AuthenticatedRequest, res: any, next: any) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors?.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })) || error.message,
      });
    }
  };

const parseParams =
  (schema: any) =>
  (req: AuthenticatedRequest, res: any, next: any) => {
    try {
      schema.parse(req.params);
      next();
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors?.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })) || error.message,
      });
    }
  };

const parseQuery =
  (schema: any) =>
  (req: AuthenticatedRequest, res: any, next: any) => {
    try {
      schema.parse(req.query);
      next();
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors?.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })) || error.message,
      });
    }
  };

router.use(authenticate, requireAgent);

router.get("/", parseQuery(customerQuerySchema), customerController.getCustomers);
router.post("/", parse(createCustomerSchema), customerController.createCustomer);
router.get("/:id", parseParams(idSchema), customerController.getCustomerById);
router.patch(
  "/:id",
  parseParams(idSchema),
  parse(updateCustomerSchema),
  customerController.updateCustomer,
);
router.delete("/:id", parseParams(idSchema), customerController.deleteCustomer);

export default router;
