import { Router, Response } from "express";
import { prisma } from "@/config/prisma";
import { authenticate } from "@/middleware/auth";
import { AuthenticatedRequest } from "@/types";
import { asyncHandler } from "@/utils/errorHandler";

const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const companyId = req.user!.companyId;
  const [total, open, inProgress, resolved, recentTickets, members] = await Promise.all([
    prisma.ticket.count({ where: { companyId } }),
    prisma.ticket.count({ where: { companyId, status: "OPEN" } }),
    prisma.ticket.count({ where: { companyId, status: "IN_PROGRESS" } }),
    prisma.ticket.count({ where: { companyId, status: "RESOLVED" } }),
    prisma.ticket.findMany({
      where: { companyId }, orderBy: { updatedAt: "desc" }, take: 5,
      select: {
        id: true, subject: true, priority: true, status: true, updatedAt: true,
        customer: { select: { fullName: true } },
        assignedTo: { select: { name: true } },
      },
    }),
    prisma.user.findMany({
      where: { companyId, isActive: true }, orderBy: { createdAt: "asc" }, take: 4,
      select: { id: true, name: true, role: true, _count: { select: { assignedTickets: true } } },
    }),
  ]);
  res.json({ success: true, data: { metrics: { total, open, inProgress, resolved }, recentTickets, members } });
}));
export default router;
