import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db, User } from "../database/db";

const JWT_SECRET = process.env.JWT_SECRET || "ngo_donation_jwt_secret_2026_xyz";

// Extend Request type to include user information
export interface AuthenticatedRequest extends Request {
  user?: Omit<User, "password">;
}

export function authenticateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required. Please provide a Bearer token." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string; role: string };
    
    // Find user in db
    const user = db.findUserById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: "User associated with token no longer exists." });
    }

    // Attach user to request (omit password for security)
    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;
    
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
