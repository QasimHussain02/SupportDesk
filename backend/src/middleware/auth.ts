import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "@/config";
import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/errorHandler";
import "@/types";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : undefined;
  const cookie = req.headers.cookie?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith("token="))?.slice(6);
  const token = bearer || cookie;
  if (!token) throw new AppError("Authentication required. Please log in.", 401);

  let userId: string;
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    if (typeof decoded !== "object" || typeof decoded.userId !== "string") {
      throw new Error("Invalid token payload");
    }
    userId = decoded.userId;
  } catch {
    throw new AppError("Invalid or expired token. Please log in again.", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, companyId: true, name: true, email: true, role: true,
      isActive: true, company: { select: { id: true, name: true, email: true } },
    },
  });
  if (!user || !user.isActive) throw new AppError("Account is inactive or no longer exists.", 401);
  req.user = {
    id: user.id, companyId: user.companyId, name: user.name,
    email: user.email, role: user.role, company: user.company,
  };
  next();
};
