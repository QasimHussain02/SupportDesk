import { PrismaClient, UserRole } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "@/config";
import { AppError } from "@/utils/errorHandler";
import { RegisterInput, LoginInput } from "./auth.validation";

const connectionString = config.databaseUrl;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export interface AuthUser {
  id: string;
  companyId: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: AuthUser;
  company: { id: string; name: string; email: string | null };
  token: string;
}

const generateToken = (user: AuthUser): string => {
  return jwt.sign(
    { userId: user.id, companyId: user.companyId, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn as string } as jwt.SignOptions
  );
};

const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(config.bcryptSaltRounds);
  return bcrypt.hash(password, salt);
};

const verifyPassword = async (
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

export const authService = {
  async register(input: RegisterInput): Promise<AuthResponse> {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.adminEmail },
    });

    if (existingUser) {
      throw new AppError("Email already registered", 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(input.password);

    // Create company and admin user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: input.companyName,
        },
      });

      const user = await tx.user.create({
        data: {
          name: input.adminName,
          email: input.adminEmail,
          password: hashedPassword,
          role: UserRole.ADMIN,
          companyId: company.id,
        },
        include: {
          company: true,
        },
      });

      return { user, company };
    });

    const authUser: AuthUser = {
      id: result.user.id,
      companyId: result.user.companyId,
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
    };

    const token = generateToken(authUser);

    return {
      user: authUser,
      company: {
        id: result.company.id,
        name: result.company.name,
        email: result.company.email,
      },
      token,
    };
  },

  async login(input: LoginInput): Promise<AuthResponse> {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        company: true,
      },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    // Check if account is active
    if (!user.isActive) {
      throw new AppError("Account is deactivated. Please contact support.", 403);
    }

    // Verify password
    if (!user.password) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await verifyPassword(input.password, user.password);

    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    const authUser: AuthUser = {
      id: user.id,
      companyId: user.companyId,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(authUser);

    return {
      user: authUser,
      company: {
        id: user.company.id,
        name: user.company.name,
        email: user.company.email,
      },
      token,
    };
  },
};
