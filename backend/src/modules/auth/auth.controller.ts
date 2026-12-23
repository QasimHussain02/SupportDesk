import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import { RegisterInput, LoginInput } from "./auth.validation";
import { asyncHandler } from "@/utils/errorHandler";
import { config } from "@/config";

const cookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const authController = {
  register: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const input: RegisterInput = req.body;
      const result = await authService.register(input);

      res.cookie("token", result.token, cookieOptions);

      res.status(201).json({
        success: true,
        message: "Registration successful",
        data: {
          user: {
            id: result.user.id,
            companyId: result.user.companyId,
            name: result.user.name,
            email: result.user.email,
            role: result.user.role,
          },
          company: {
            id: result.company.id,
            name: result.company.name,
            email: result.company.email,
          },
        },
      });
    }
  ),

  login: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const input: LoginInput = req.body;
      const result = await authService.login(input);

      res.cookie("token", result.token, cookieOptions);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: result.user.id,
            companyId: result.user.companyId,
            name: result.user.name,
            email: result.user.email,
            role: result.user.role,
          },
          company: {
            id: result.company.id,
            name: result.company.name,
            email: result.company.email,
          },
        },
      });
    }
  ),

  logout: asyncHandler(
    async (_req: Request, res: Response): Promise<void> => {
      res.clearCookie("token", {
        httpOnly: true,
        secure: config.nodeEnv === "production",
        sameSite: "lax",
      });
      res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    }
  ),
};
