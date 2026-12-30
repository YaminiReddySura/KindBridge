import { Router, Request, Response } from "express";
import { pool } from "../database/postgres";

const router = Router();

// 1. Get all volunteers
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, campaign_id, location,
              hours_contributed, status, avatar, message, created_at
       FROM volunteers
       ORDER BY id ASC`
    );
    return res.json({ volunteers: result.rows });
  } catch (error) {
    console.error("Get Volunteers Error:", error);
    return res.status(500).json({ message: "Failed to retrieve volunteers list." });
  }
});

// 2. Register/Enlist as a new volunteer
router.post("/enlist", async (req: Request, res: Response) => {
  const { name, email, phone, role, campaign_id, location, message } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ message: "Name, email, and preferred volunteer role are required." });
  }

  try {
    const parsedCampaignId = campaign_id ? parseInt(campaign_id, 10) : null;
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name.trim())}`;

    const result = await pool.query(
      `INSERT INTO volunteers (name, email, phone, role, campaign_id, location, hours_contributed, status, avatar, message)
       VALUES ($1, $2, $3, $4, $5, $6, 0, 'registered', $7, $8)
       RETURNING id, name, email, phone, role, campaign_id, location, hours_contributed, status, avatar, message, created_at`,
      [
        name.trim(),
        email.trim(),
        phone ? phone.trim() : null,
        role.trim(),
        isNaN(parsedCampaignId as number) ? null : parsedCampaignId,
        location ? location.trim() : "Local Community",
        avatar,
        message ? message.trim() : null,
      ]
    );

    return res.status(201).json({
      message: "Thank you for enlisting! Your volunteer application has been received.",
      volunteer: result.rows[0],
    });
  } catch (error) {
    console.error("Enlist Volunteer Error:", error);
    return res.status(500).json({ message: "Failed to register volunteer application." });
  }
});

export default router;
