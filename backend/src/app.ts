import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import authRoutes from "@/modules/auth/auth.routes";
import { errorHandler } from "@/utils/errorHandler";

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());

// CORS middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  credentials: true,
}));

// Logging middleware
app.use(morgan("dev"));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "ai-customer-support-backend" });
});

// API routes
app.use("/api/auth", authRoutes);

// Centralized error handling (must be last)
app.use(errorHandler);

export default app;
