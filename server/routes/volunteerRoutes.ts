import { Router, Request, Response } from "express";
import { db } from "../database/db";

const router = Router();

// 1. Get all volunteers
router.get("/", (req: Request, res: Response) => {
  try {
    const volunteers = db.getVolunteers();
    return res.json({ volunteers });
  } catch (error) {
    console.error("Get Volunteers Error:", error);
    return res.status(500).json({ message: "Failed to retrieve volunteers list." });
  }
});

// 2. Register/Enlist as a new volunteer
router.post("/enlist", (req: Request, res: Response) => {
  const { name, email, phone, role, campaign_id, location, message } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ message: "Name, email, and preferred volunteer role are required." });
  }

  try {
    const newVolunteer = db.addVolunteer({
      name: name.trim(),
      email: email.trim(),
      phone: phone ? phone.trim() : undefined,
      role: role.trim(),
      campaign_id: campaign_id ? parseInt(campaign_id) : null,
      location: location ? location.trim() : "Local Community",
      message: message ? message.trim() : undefined,
    });

    return res.status(201).json({
      message: "Thank you for enlisting! Your volunteer application has been received.",
      volunteer: newVolunteer,
    });
  } catch (error) {
    console.error("Enlist Volunteer Error:", error);
    return res.status(500).json({ message: "Failed to register volunteer application." });
  }
});

export default router;
