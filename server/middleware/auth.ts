import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../database/postgres";

const JWT_SECRET = process.env.JWT_SECRET || "ngo_donation_jwt_secret_2026_xyz";

export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar?: string | null;
  created_at: string;
}

// Extend Request type to include user information
export interface AuthenticatedRequest extends Request {
  user?: User;
}

export async function authenticateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required. Please provide a Bearer token." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string; role: string };

    // Find user in PostgreSQL
    const result = await pool.query(
      "SELECT id, name, email, role, avatar, created_at FROM users WHERE id = $1",
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User associated with token no longer exists." });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired session token." });
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required." });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access forbidden. Admin authorization required." });
  }

  next();
}
