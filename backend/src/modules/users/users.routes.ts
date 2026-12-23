import { Router, Response } from "express";
import { Prisma, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/config/prisma";
import { config } from "@/config";
import { authenticate } from "@/middleware/auth";
import { requireAdmin, requireAgent } from "@/middleware/role";
import { AuthenticatedRequest, AuthenticatedUser } from "@/types";
import { AppError, asyncHandler } from "@/utils/errorHandler";
import { createUserSchema, idSchema, statusSchema, updateUserSchema } from "./users.validation";

const router = Router();
const publicUser = {
  id: true, companyId: true, name: true, email: true, role: true,
  isActive: true, createdAt: true, updatedAt: true,
  _count: { select: { assignedTickets: true } },
} satisfies Prisma.UserSelect;

function actor(req: AuthenticatedRequest): AuthenticatedUser {
  if (!req.user) throw new AppError("Authentication required.", 401);
  return req.user;
}

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new AppError(result.error.issues.map((issue) => issue.message).join("; "), 400);
  return result.data;
}

function handlePrismaConflict(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new AppError("Email already registered.", 409);
  }
  throw error;
}

router.use(authenticate, requireAgent);

router.get("/", asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const users = await prisma.user.findMany({
    where: { companyId: actor(req).companyId },
    select: publicUser,
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: users });
}));

router.post("/", requireAdmin, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const input = parse(createUserSchema, req.body);
  const password = await bcrypt.hash(input.password, config.bcryptSaltRounds);
  try {
    const user = await prisma.user.create({
      data: {
        companyId: actor(req).companyId, name: input.name, email: input.email,
        password, role: UserRole.AGENT,
      },
      select: publicUser,
    });
    res.status(201).json({ success: true, data: user });
  } catch (error) { handlePrismaConflict(error); }
}));

router.get("/:id", asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = parse(idSchema, req.params);
  const user = await prisma.user.findFirst({
    where: { id, companyId: actor(req).companyId }, select: publicUser,
  });
  if (!user) throw new AppError("Team member not found.", 404);
  res.json({ success: true, data: user });
}));

router.patch("/:id", requireAdmin, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = parse(idSchema, req.params);
  const input = parse(updateUserSchema, req.body);
  const admin = actor(req);
  if (id === admin.id && input.role && input.role !== UserRole.ADMIN) {
    throw new AppError("You cannot remove your own admin access.", 403);
  }
  const existing = await prisma.user.findFirst({ where: { id, companyId: admin.companyId }, select: { id: true } });
  if (!existing) throw new AppError("Team member not found.", 404);
  try {
    const user = await prisma.user.update({
      where: { companyId_id: { companyId: admin.companyId, id } },
      data: input,
      select: publicUser,
    });
    res.json({ success: true, data: user });
  } catch (error) { handlePrismaConflict(error); }
}));

router.patch("/:id/status", requireAdmin, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = parse(idSchema, req.params);
  const { isActive } = parse(statusSchema, req.body);
  const admin = actor(req);
  if (id === admin.id && !isActive) throw new AppError("You cannot deactivate yourself.", 403);
  const existing = await prisma.user.findFirst({ where: { id, companyId: admin.companyId }, select: { id: true } });
  if (!existing) throw new AppError("Team member not found.", 404);
  const user = await prisma.user.update({
    where: { companyId_id: { companyId: admin.companyId, id } },
    data: { isActive }, select: publicUser,
  });
  res.json({ success: true, data: user });
}));

export default router;
