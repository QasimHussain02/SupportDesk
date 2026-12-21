import { Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { AuthenticatedUser } from "@/types";
import { AppError } from "@/utils/errorHandler";

type Role = UserRole;

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user as AuthenticatedUser | undefined;

    if (!user) {
      throw new AppError("Authentication required.", 401);
    }

    if (!allowedRoles.includes(user.role)) {
      throw new AppError(
        "You do not have permission to perform this action.",
        403
      );
    }

    next();
  };
};

export const requireAdmin = authorize(UserRole.ADMIN);
export const requireAgent = authorize(UserRole.ADMIN, UserRole.AGENT);
