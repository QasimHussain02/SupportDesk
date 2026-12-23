import { Prisma, PrismaClient, UserRole } from "@prisma/client";
import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/errorHandler";
import {
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerQueryInput,
} from "./customers.validation";

const customerSelect = {
  id: true,
  companyId: true,
  fullName: true,
  email: true,
  phone: true,
  organization: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: { tickets: true },
  },
} satisfies Prisma.CustomerSelect;

function actor(req: { user?: { companyId: string } }) {
  if (!req.user) throw new AppError("Authentication required.", 401);
  return req.user;
}

export const customerService = {
  async createCustomer(
    input: CreateCustomerInput,
    companyId: string,
  ) {
    try {
      const customer = await prisma.customer.create({
        data: {
          companyId,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone ?? null,
          organization: input.organization ?? null,
          notes: input.notes ?? null,
        },
        select: customerSelect,
      });
      return customer;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(
          "A customer with this email already exists in your company.",
          409,
        );
      }
      throw error;
    }
  },

  async getCustomers(
    companyId: string,
    query: CustomerQueryInput,
  ) {
    const { page, limit, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {
      companyId,
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { phone: { contains: search, mode: "insensitive" } },
              { organization: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        select: customerSelect,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      customers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  async getCustomerById(customerId: string, companyId: string) {
    const customer = await prisma.customer.findFirst({
      where: { id: customerId, companyId },
      select: customerSelect,
    });
    if (!customer) throw new AppError("Customer not found.", 404);
    return customer;
  },

  async updateCustomer(
    customerId: string,
    input: UpdateCustomerInput,
    companyId: string,
  ) {
    const existing = await prisma.customer.findFirst({
      where: { id: customerId, companyId },
      select: { id: true },
    });
    if (!existing) throw new AppError("Customer not found.", 404);

    try {
      const customer = await prisma.customer.update({
        where: { id: customerId },
        data: {
          ...(input.fullName !== undefined && { fullName: input.fullName }),
          ...(input.email !== undefined && { email: input.email }),
          ...(input.phone !== undefined && { phone: input.phone }),
          ...(input.organization !== undefined && {
            organization: input.organization,
          }),
          ...(input.notes !== undefined && { notes: input.notes }),
        },
        select: customerSelect,
      });
      return customer;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(
          "A customer with this email already exists in your company.",
          409,
        );
      }
      throw error;
    }
  },

  async deleteCustomer(customerId: string, companyId: string) {
    const existing = await prisma.customer.findFirst({
      where: { id: customerId, companyId },
      select: { id: true, _count: { select: { tickets: true } } },
    });
    if (!existing) throw new AppError("Customer not found.", 404);

    if (existing._count.tickets > 0) {
      throw new AppError(
        "Cannot delete customer with existing tickets. Please resolve or reassign tickets first.",
        409,
      );
    }

    await prisma.customer.delete({
      where: { id: customerId },
    });
    return { message: "Customer deleted successfully." };
  },
};
