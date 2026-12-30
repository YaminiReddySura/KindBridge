import { Router, Response } from "express";
import crypto from "crypto";
import { pool } from "../database/postgres";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

function formatDonation(row: any) {
  return {
    ...row,
    amount: Number(row.amount),
  };
}

// 1. Process and Add Donation (Public or Authenticated)
router.post("/", async (req: AuthenticatedRequest, res: Response) => {
  const { campaign_id, user_id, amount, donor_name, donor_email, payment_method } = req.body;

  if (!campaign_id || !amount || !donor_name || !donor_email || !payment_method) {
    return res.status(400).json({ message: "Missing required donation fields." });
  }

  const parsedAmount = parseFloat(amount);
  const parsedCampaignId = parseInt(campaign_id, 10);

  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ message: "Donation amount must be a positive number." });
  }

  if (isNaN(parsedCampaignId)) {
    return res.status(404).json({ message: "Campaign not found." });
  }

  const finalUserId = user_id ? parseInt(user_id, 10) : null;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const campaignResult = await client.query(
      "SELECT id, goal_amount, raised_amount, status FROM campaigns WHERE id = $1 FOR UPDATE",
      [parsedCampaignId]
    );

    if (campaignResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Campaign not found." });
    }

    const campaign = campaignResult.rows[0];
    if (campaign.status !== "active") {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "This fundraising campaign is no longer accepting donations." });
    }

    const transactionId = "TXN_" + crypto.randomBytes(5).toString("hex").toUpperCase();

    const insertResult = await client.query(
      `INSERT INTO donations (campaign_id, user_id, amount, donor_name, donor_email, payment_method, transaction_id, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'success')
       RETURNING id`,
      [parsedCampaignId, isNaN(finalUserId as number) ? null : finalUserId, parsedAmount, donor_name, donor_email, payment_method, transactionId]
    );

    const newDonationId = insertResult.rows[0].id;
    const receiptNumber = `RCP_${new Date().getFullYear()}_${String(newDonationId).padStart(4, "0")}`;

    const updatedDonationResult = await client.query(
      "UPDATE donations SET receipt_number = $1 WHERE id = $2 RETURNING *",
      [receiptNumber, newDonationId]
    );

    const newRaisedAmount = Number(campaign.raised_amount ?? 0) + parsedAmount;
    const newStatus = newRaisedAmount >= Number(campaign.goal_amount) ? "completed" : campaign.status;

    await client.query(
      "UPDATE campaigns SET raised_amount = $1, status = $2 WHERE id = $3",
      [newRaisedAmount, newStatus, parsedCampaignId]
    );

    await client.query("COMMIT");

    return res.status(210).json({
      message: "Thank you for your generous donation! Payment processed successfully.",
      donation: formatDonation(updatedDonationResult.rows[0]),
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Add Donation Error:", error);
    return res.status(500).json({ message: "Failed to process donation payment." });
  } finally {
    client.release();
  }
});

// 2. Get Authenticated User's Donation History (Protected)
router.get("/my-history", authenticateUser, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;

  try {
    const result = await pool.query(
      `SELECT d.*, COALESCE(c.title, 'Unknown Campaign') AS campaign_title, c.image_url AS campaign_image
       FROM donations d
       LEFT JOIN campaigns c ON d.campaign_id = c.id
       WHERE d.user_id = $1
       ORDER BY d.created_at DESC`,
      [userId]
    );

    return res.json({ donations: result.rows.map(formatDonation) });
  } catch (error) {
    console.error("Get My Donation History Error:", error);
    return res.status(500).json({ message: "Failed to retrieve donation history." });
  }
});

// 3. Get All System Donations (Admin Only)
router.get("/all", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT d.*, COALESCE(c.title, 'Unknown Campaign') AS campaign_title
       FROM donations d
       LEFT JOIN campaigns c ON d.campaign_id = c.id
       ORDER BY d.created_at DESC`
    );

    return res.json({ donations: result.rows.map(formatDonation) });
  } catch (error) {
    console.error("Get All Donations Error:", error);
    return res.status(500).json({ message: "Failed to load donation records." });
  }
});

// 3b. Get Public Donation List & Donors Feed (Public)
router.get("/public-list", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.id,
              COALESCE(NULLIF(d.donor_name, ''), 'Compassionate Donor') AS donor_name,
              d.amount,
              d.campaign_id,
              COALESCE(c.title, 'General Humanitarian Fund') AS campaign_title,
              c.image_url AS campaign_image,
              d.payment_method,
              d.status,
              d.receipt_number,
              d.created_at
       FROM donations d
       LEFT JOIN campaigns c ON d.campaign_id = c.id
       ORDER BY d.created_at DESC`
    );

    return res.json({ donations: result.rows.map(formatDonation) });
  } catch (error) {
    console.error("Public donations list error:", error);
    return res.status(500).json({ message: "Failed to load public donations list." });
  }
});

// 4. Get Donation Receipt Details (Public - accepts numeric ID or receipt number)
router.get("/receipt/:idOrReceiptNumber", async (req, res) => {
  const param = req.params.idOrReceiptNumber;

  try {
    let row: any = null;
    const numId = parseInt(param, 10);

    if (!isNaN(numId) && !param.toUpperCase().startsWith("RCP_")) {
      const byIdResult = await pool.query(
        `SELECT d.*, COALESCE(c.title, 'EcoHeart General Humanitarian Fund') AS campaign_title
         FROM donations d
         LEFT JOIN campaigns c ON d.campaign_id = c.id
         WHERE d.id = $1`,
        [numId]
      );
      row = byIdResult.rows[0] || null;
    }

    if (!row) {
      const byReceiptResult = await pool.query(
        `SELECT d.*, COALESCE(c.title, 'EcoHeart General Humanitarian Fund') AS campaign_title
         FROM donations d
         LEFT JOIN campaigns c ON d.campaign_id = c.id
         WHERE UPPER(TRIM(d.receipt_number)) = UPPER(TRIM($1))`,
        [param]
      );
      row = byReceiptResult.rows[0] || null;
    }

    if (!row) {
      return res.status(404).json({ message: "Receipt or donation record not found." });
    }

    return res.json({
      receipt: {
        ...formatDonation(row),
        organization_name: "EcoHeart NGO Foundation Inc.",
        tax_exempt_id: "EIN-84-938210-TX",
      },
    });
  } catch (error) {
    console.error("Get Receipt Details Error:", error);
    return res.status(500).json({ message: "Failed to retrieve receipt details." });
  }
});

// 5. Verify Receipt by Unique Receipt Number (Public)
router.get("/verify/:receiptNumber", async (req, res) => {
  const receiptNumber = req.params.receiptNumber ? req.params.receiptNumber.trim() : "";

  if (!receiptNumber) {
    return res.status(400).json({ verified: false, message: "Receipt number is required for verification." });
  }

  try {
    const result = await pool.query(
      `SELECT d.id, d.receipt_number, d.transaction_id, d.donor_name, d.donor_email,
              d.amount, d.campaign_id, COALESCE(c.title, 'EcoHeart General Humanitarian Fund') AS campaign_title,
              d.payment_method, d.status, d.created_at
       FROM donations d
       LEFT JOIN campaigns c ON d.campaign_id = c.id
       WHERE UPPER(TRIM(d.receipt_number)) = UPPER(TRIM($1))`,
      [receiptNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        verified: false,
        message: `No donation record found matching receipt code "${receiptNumber}". Please check the receipt number and verify again.`,
      });
    }

    return res.json({
      verified: true,
      receipt: {
        ...formatDonation(result.rows[0]),
        organization_name: "EcoHeart NGO Foundation Inc.",
        tax_exempt_id: "EIN-84-938210-TX",
      },
    });
  } catch (error) {
    console.error("Verify Receipt Error:", error);
    return res.status(500).json({ verified: false, message: "Server error occurred while verifying receipt." });
  }
});

export default router;
