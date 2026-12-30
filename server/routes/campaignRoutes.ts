import { Router, Response } from "express";
import { pool } from "../database/postgres";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

function formatCampaign(row: any) {
  return {
    ...row,
    goal_amount: Number(row.goal_amount),
    raised_amount: Number(row.raised_amount ?? 0),
  };
}

// 1. Get All Categories (Public)
router.get("/categories", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, description, created_at FROM categories ORDER BY id ASC"
    );
    return res.json({ categories: result.rows });
  } catch (error) {
    console.error("Get Categories Error:", error);
    return res.status(500).json({ message: "Failed to load categories." });
  }
});

// 2. Get All Campaigns (Public - with Search and Filters)
router.get("/", async (req, res) => {
  const { category, search, status } = req.query;

  try {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (category) {
      const catId = parseInt(category as string, 10);
      if (!isNaN(catId)) {
        conditions.push(`c.category_id = $${paramIndex++}`);
        values.push(catId);
      } else {
        conditions.push(`LOWER(cat.name) = LOWER($${paramIndex++})`);
        values.push(category as string);
      }
    }

     if (status && status !== "all") {
      conditions.push(`LOWER(c.status) = LOWER($${paramIndex++})`);
      values.push(status as string);
    }

    if (search) {
      const searchPattern = `%${search as string}%`;
      conditions.push(
        `(c.title ILIKE $${paramIndex} OR c.description ILIKE $${paramIndex} OR COALESCE(cat.name, '') ILIKE $${paramIndex})`
      );
      values.push(searchPattern);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const result = await pool.query(
      `SELECT c.id, c.title, c.description, c.goal_amount, c.raised_amount,
              c.category_id, c.image_url, TO_CHAR(c.deadline, 'YYYY-MM-DD') AS deadline,
              c.status, c.created_at, COALESCE(cat.name, 'Uncategorized') AS category_name
       FROM campaigns c
       LEFT JOIN categories cat ON c.category_id = cat.id
       ${whereClause}
       ORDER BY c.id ASC`,
      values
    );

    const campaigns = result.rows.map(formatCampaign);
    return res.json({ campaigns });
  } catch (error) {
    console.error("Get Campaigns Error:", error);
    return res.status(500).json({ message: "Failed to load campaigns." });
  }
});

// 3. Get Single Campaign Details (Public)
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(404).json({ message: "Campaign not found." });
  }

  try {
    const campaignResult = await pool.query(
      `SELECT c.id, c.title, c.description, c.goal_amount, c.raised_amount,
              c.category_id, c.image_url, TO_CHAR(c.deadline, 'YYYY-MM-DD') AS deadline,
              c.status, c.created_at, COALESCE(cat.name, 'Uncategorized') AS category_name
       FROM campaigns c
       LEFT JOIN categories cat ON c.category_id = cat.id
       WHERE c.id = $1`,
      [id]
    );

    if (campaignResult.rows.length === 0) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    const donationsResult = await pool.query(
      `SELECT id, amount, donor_name, created_at
       FROM donations
       WHERE campaign_id = $1 AND status = 'success'
       ORDER BY created_at DESC`,
      [id]
    );

    const campaignDonations = donationsResult.rows.map((d) => ({
      ...d,
      amount: Number(d.amount),
    }));

    return res.json({
      campaign: formatCampaign(campaignResult.rows[0]),
      donations: campaignDonations,
    });
  } catch (error) {
    console.error("Get Campaign Details Error:", error);
    return res.status(500).json({ message: "Failed to load campaign details." });
  }
});

// 4. Create Campaign (Admin Only)
router.post("/", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, goal_amount, category_id, image_url, deadline } = req.body;

  if (!title || !description || !goal_amount || !category_id || !deadline) {
    return res.status(400).json({ message: "Please provide all required campaign fields." });
  }

  try {
    const parsedGoal = parseFloat(goal_amount);
    const parsedCategoryId = parseInt(category_id, 10);

    if (isNaN(parsedGoal) || parsedGoal <= 0) {
      return res.status(400).json({ message: "Goal amount must be a positive number." });
    }

    if (isNaN(parsedCategoryId)) {
      return res.status(400).json({ message: "Valid category ID is required." });
    }

    const finalImageUrl =
      image_url || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800&auto=format&fit=crop";

    const result = await pool.query(
      `INSERT INTO campaigns (title, description, goal_amount, raised_amount, category_id, image_url, deadline, status)
       VALUES ($1, $2, $3, 0, $4, $5, $6, 'active')
       RETURNING id, title, description, goal_amount, raised_amount, category_id, image_url,
                 TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline, status, created_at`,
      [title, description, parsedGoal, parsedCategoryId, finalImageUrl, deadline]
    );

    return res.status(210).json({
      message: "Campaign created successfully!",
      campaign: formatCampaign(result.rows[0]),
    });
  } catch (error) {
    console.error("Create Campaign Error:", error);
    return res.status(500).json({ message: "Failed to create campaign." });
  }
});

// 5. Update Campaign (Admin Only)
router.put("/:id", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const campaignId = parseInt(req.params.id, 10);
  const { title, description, goal_amount, category_id, image_url, deadline, status } = req.body;

  if (isNaN(campaignId)) {
    return res.status(404).json({ message: "Campaign not found." });
  }

  try {
    const existingResult = await pool.query("SELECT id FROM campaigns WHERE id = $1", [campaignId]);
    if (existingResult.rows.length === 0) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (title) {
      fields.push(`title = $${paramIndex++}`);
      values.push(title);
    }
    if (description) {
      fields.push(`description = $${paramIndex++}`);
      values.push(description);
    }
    if (image_url) {
      fields.push(`image_url = $${paramIndex++}`);
      values.push(image_url);
    }
    if (deadline) {
      fields.push(`deadline = $${paramIndex++}`);
      values.push(deadline);
    }
    if (status) {
      fields.push(`status = $${paramIndex++}`);
      values.push(status);
    }

    if (goal_amount) {
      const parsedGoal = parseFloat(goal_amount);
      if (isNaN(parsedGoal) || parsedGoal <= 0) {
        return res.status(400).json({ message: "Goal amount must be a positive number." });
      }
      fields.push(`goal_amount = $${paramIndex++}`);
      values.push(parsedGoal);
    }

    if (category_id) {
      const parsedCategoryId = parseInt(category_id, 10);
      if (!isNaN(parsedCategoryId)) {
        fields.push(`category_id = $${paramIndex++}`);
        values.push(parsedCategoryId);
      }
    }

    if (fields.length === 0) {
      const current = await pool.query(
        `SELECT id, title, description, goal_amount, raised_amount, category_id, image_url,
                TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline, status, created_at
         FROM campaigns WHERE id = $1`,
        [campaignId]
      );
      return res.json({
        message: "Campaign updated successfully!",
        campaign: formatCampaign(current.rows[0]),
      });
    }

    values.push(campaignId);
    const updateResult = await pool.query(
      `UPDATE campaigns
       SET ${fields.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, title, description, goal_amount, raised_amount, category_id, image_url,
                 TO_CHAR(deadline, 'YYYY-MM-DD') AS deadline, status, created_at`,
      values
    );

    return res.json({
      message: "Campaign updated successfully!",
      campaign: formatCampaign(updateResult.rows[0]),
    });
  } catch (error) {
    console.error("Update Campaign Error:", error);
    return res.status(500).json({ message: "Failed to update campaign." });
  }
});

// 6. Delete Campaign (Admin Only)
router.delete("/:id", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const campaignId = parseInt(req.params.id, 10);

  if (isNaN(campaignId)) {
    return res.status(404).json({ message: "Campaign not found." });
  }

  try {
    // Prevent accidental deletion of campaigns that have donation history
    const donationCheck = await pool.query(
      "SELECT COUNT(*)::int AS count FROM donations WHERE campaign_id = $1",
      [campaignId]
    );
    if (donationCheck.rows[0].count > 0) {
      return res.status(400).json({
        message: "Cannot delete a campaign that has existing donation history. Please pause or mark it completed instead.",
      });
    }

    const result = await pool.query("DELETE FROM campaigns WHERE id = $1 RETURNING id", [campaignId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Campaign not found." });
    }
    return res.json({ message: "Campaign deleted successfully." });
  } catch (error: any) {
    if (error?.code === "23503") {
      return res.status(400).json({
        message: "Cannot delete a campaign that has existing donation history.",
      });
    }
    console.error("Delete Campaign Error:", error);
    return res.status(500).json({ message: "Failed to delete campaign." });
  }
});

export default router;
