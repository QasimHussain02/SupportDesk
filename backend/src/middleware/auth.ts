import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "@/config";
import { AppError } from "@/utils/errorHandler";
import { AuthenticatedUser, AuthenticatedRequest } from "@/types";

export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Authentication required. Please log in.", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as {
      userId: string;
      companyId: string;
      role: string;
    };

    req.user = {
      id: decoded.userId,
      companyId: decoded.companyId,
      email: "", // Will be populated if needed
      role: decoded.role as any,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError("Token expired. Please log in again.", 401);
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError("Invalid token. Please log in again.", 401);
    }
    throw new AppError("Authentication failed.", 401);
  }
};
