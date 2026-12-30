import { Router, Response } from "express";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../database/postgres";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "ngo_donation_jwt_secret_2026_xyz";

// 1. User Registration
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  try {
    // Check if user already exists
    const existingResult = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
      [email]
    );
    if (existingResult.rows.length > 0) {
      return res.status(400).json({ message: "A user with this email already exists." });
    }

    // Hash the password
    const salt = bcryptjs.genSaltSync(10);
    const hashedPassword = bcryptjs.hashSync(password, salt);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;

    // Add user
    const insertResult = await pool.query(
      `INSERT INTO users (name, email, password, role, avatar)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, avatar, created_at`,
      [name, email, hashedPassword, "user", avatar]
    );
    const newUser = insertResult.rows[0];

    // Generate JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(210).json({
      message: "Registration successful!",
      token,
      user: newUser,
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ message: "Internal server error during registration." });
  }
});

// 2. User Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const result = await pool.query(
      "SELECT id, name, email, password, role, avatar, created_at FROM users WHERE LOWER(email) = LOWER($1)",
      [email]
    );
    const user = result.rows[0];
    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = bcryptjs.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userResponse } = user;

    return res.json({
      message: "Login successful!",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Internal server error during login." });
  }
});

// 3. Get Current User Profile (Protected)
router.get("/profile", authenticateUser, (req: AuthenticatedRequest, res: Response) => {
  return res.json({ user: req.user });
});

// 4. Update Profile (Protected)
router.put("/profile/edit", authenticateUser, async (req: AuthenticatedRequest, res: Response) => {
  const { name, email, avatar, password } = req.body;
  const userId = req.user!.id;

  try {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (name) {
      fields.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (avatar) {
      fields.push(`avatar = $${paramIndex++}`);
      values.push(avatar);
    }

    if (email && email.toLowerCase() !== req.user!.email.toLowerCase()) {
      const existingResult = await pool.query(
        "SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id <> $2",
        [email, userId]
      );
      if (existingResult.rows.length > 0) {
        return res.status(400).json({ message: "This email is already in use by another account." });
      }
      fields.push(`email = $${paramIndex++}`);
      values.push(email);
    }

    if (password) {
      const salt = bcryptjs.genSaltSync(10);
      const hashedPassword = bcryptjs.hashSync(password, salt);
      fields.push(`password = $${paramIndex++}`);
      values.push(hashedPassword);
    }

    if (fields.length === 0) {
      return res.json({
        message: "Profile updated successfully!",
        user: req.user,
      });
    }

    values.push(userId);
    const updateResult = await pool.query(
      `UPDATE users SET ${fields.join(", ")} WHERE id = $${paramIndex} RETURNING id, name, email, role, avatar, created_at`,
      values
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({
      message: "Profile updated successfully!",
      user: updateResult.rows[0],
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({ message: "Internal server error updating profile." });
  }
});

// 5. Admin View Users (Admin Only)
router.get("/users", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role, avatar, created_at FROM users ORDER BY id ASC"
    );
    return res.json({ users: result.rows });
  } catch (error) {
    console.error("View Users Error:", error);
    return res.status(500).json({ message: "Internal server error loading users." });
  }
});

// 6. Admin Delete User (Admin Only)
router.delete("/users/:id", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const targetId = parseInt(req.params.id, 10);

  if (isNaN(targetId)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  if (targetId === req.user!.id) {
    return res.status(400).json({ message: "You cannot delete your own admin account." });
  }

  try {
    const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [targetId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ message: "User account deleted successfully." });
  } catch (error) {
    console.error("Delete User Error:", error);
    return res.status(500).json({ message: "Internal server error deleting user." });
  }
});

export default router;
