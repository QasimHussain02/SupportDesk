import { Router } from "express";
import { authController } from "./auth.controller";
import { registerSchema, loginSchema } from "./auth.validation";
import { asyncHandler } from "@/utils/errorHandler";
import { authenticate } from "@/middleware/auth";
import { requireAgent } from "@/middleware/role";

const router = Router();

// Validation middleware using Zod
const validate =
  (schema: any) =>
  (req: any, res: any, next: any) => {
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

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.post("/logout", authController.logout);

// Protected test route (authenticated users only)
router.get(
  "/me",
  authenticate,
  requireAgent,
  asyncHandler(async (req: any, res: any): Promise<void> => {
    res.status(200).json({
      success: true,
      message: "Authenticated access successful",
      data: {
        user: req.user,
        company: req.user.company,
      },
    });
  })
);

export default router;
