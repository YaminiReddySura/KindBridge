import { Router, Response } from "express";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../database/db";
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
    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "A user with this email already exists." });
    }

    // Hash the password
    const salt = bcryptjs.genSaltSync(10);
    const hashedPassword = bcryptjs.hashSync(password, salt);

    // Add user
    const newUser = db.addUser({
      name,
      email,
      password: hashedPassword,
      role: "user",
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    });

    // Generate JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userResponse } = newUser;

    return res.status(210).json({
      message: "Registration successful!",
      token,
      user: userResponse,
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
    const user = db.findUserByEmail(email);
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
    const updates: any = {};
    if (name) updates.name = name;
    if (avatar) updates.avatar = avatar;
    
    if (email && email.toLowerCase() !== req.user!.email.toLowerCase()) {
      const existing = db.findUserByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "This email is already in use by another account." });
      }
      updates.email = email;
    }

    if (password) {
      const salt = bcryptjs.genSaltSync(10);
      updates.password = bcryptjs.hashSync(password, salt);
    }

    const updatedUser = db.updateUser(userId, updates);
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    const { password: _, ...userResponse } = updatedUser;
    return res.json({
      message: "Profile updated successfully!",
      user: userResponse,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({ message: "Internal server error updating profile." });
  }
});

// 5. Admin View Users (Admin Only)
router.get("/users", authenticateUser, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const users = db.getUsers().map(({ password, ...u }) => u);
  return res.json({ users });
});

// 6. Admin Delete User (Admin Only)
router.delete("/users/:id", authenticateUser, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const targetId = parseInt(req.params.id);
  
  if (targetId === req.user!.id) {
    return res.status(400).json({ message: "You cannot delete your own admin account." });
  }

  const deleted = db.deleteUser(targetId);
  if (!deleted) {
    return res.status(404).json({ message: "User not found." });
  }

  return res.json({ message: "User account deleted successfully." });
});

export default router;
