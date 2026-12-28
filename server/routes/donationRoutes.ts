import { Router, Response } from "express";
import { db } from "../database/db";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// 1. Process and Add Donation (Public or Authenticated)
router.post("/", async (req: AuthenticatedRequest, res: Response) => {
  const { campaign_id, user_id, amount, donor_name, donor_email, payment_method } = req.body;

  if (!campaign_id || !amount || !donor_name || !donor_email || !payment_method) {
    return res.status(400).json({ message: "Missing required donation fields." });
  }

  try {
    const parsedAmount = parseFloat(amount);
    const parsedCampaignId = parseInt(campaign_id);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: "Donation amount must be a positive number." });
    }

    const campaign = db.findCampaignById(parsedCampaignId);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    if (campaign.status !== "active") {
      return res.status(400).json({ message: "This fundraising campaign is no longer accepting donations." });
    }

    // Capture user ID if they are logged in or provide it explicitly
    const finalUserId = user_id ? parseInt(user_id) : null;

    const newDonation = db.addDonation({
      campaign_id: parsedCampaignId,
      user_id: finalUserId,
      amount: parsedAmount,
      donor_name,
      donor_email,
      payment_method,
    });

    return res.status(210).json({
      message: "Thank you for your generous donation! Payment processed successfully.",
      donation: newDonation,
    });
  } catch (error) {
    console.error("Add Donation Error:", error);
    return res.status(500).json({ message: "Failed to process donation payment." });
  }
});

// 2. Get Authenticated User's Donation History (Protected)
router.get("/my-history", authenticateUser, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;

  try {
    const donations = db.getDonations().filter((d) => d.user_id === userId);
    const campaigns = db.getCampaigns();

    // Attach campaign title and image
    const detailedDonations = donations.map((d) => {
      const camp = campaigns.find((c) => c.id === d.campaign_id);
      return {
        ...d,
        campaign_title: camp ? camp.title : "Unknown Campaign",
        campaign_image: camp ? camp.image_url : null,
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return res.json({ donations: detailedDonations });
  } catch (error) {
    return res.status(500).json({ message: "Failed to retrieve donation history." });
  }
});

// 3. Get All System Donations (Admin Only)
router.get("/all", authenticateUser, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  try {
    const donations = db.getDonations();
    const campaigns = db.getCampaigns();

    const detailedDonations = donations.map((d) => {
      const camp = campaigns.find((c) => c.id === d.campaign_id);
      return {
        ...d,
        campaign_title: camp ? camp.title : "Unknown Campaign",
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return res.json({ donations: detailedDonations });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load donation records." });
  }
});

// 3b. Get Public Donation List & Donors Feed (Public)
router.get("/public-list", (req, res) => {
  try {
    const donations = db.getDonations();
    const campaigns = db.getCampaigns();

    const publicList = donations.map((d) => {
      const camp = campaigns.find((c) => c.id === d.campaign_id);
      return {
        id: d.id,
        donor_name: d.donor_name || "Compassionate Donor",
        amount: d.amount,
        campaign_id: d.campaign_id,
        campaign_title: camp ? camp.title : "General Humanitarian Fund",
        campaign_image: camp ? camp.image_url : null,
        payment_method: d.payment_method,
        status: d.status,
        receipt_number: d.receipt_number,
        created_at: d.created_at,
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return res.json({ donations: publicList });
  } catch (error) {
    console.error("Public donations list error:", error);
    return res.status(500).json({ message: "Failed to load public donations list." });
  }
});

// 4. Get Donation Receipt Details (Public - accepts numeric ID or receipt number)
router.get("/receipt/:idOrReceiptNumber", (req, res) => {
  const param = req.params.idOrReceiptNumber;

  try {
    let d: any = null;
    const numId = parseInt(param);
    if (!isNaN(numId) && !param.toUpperCase().startsWith("RCP_")) {
      d = db.findDonationById(numId);
    }
    if (!d) {
      d = db.findDonationByReceiptNumber(param);
    }

    if (!d) {
      return res.status(404).json({ message: "Receipt or donation record not found." });
    }

    const campaign = db.findCampaignById(d.campaign_id);

    return res.json({
      receipt: {
        ...d,
        campaign_title: campaign ? campaign.title : "EcoHeart General Humanitarian Fund",
        organization_name: "EcoHeart NGO Foundation Inc.",
        tax_exempt_id: "EIN-84-938210-TX",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to retrieve receipt details." });
  }
});

// 5. Verify Receipt by Unique Receipt Number (Public)
router.get("/verify/:receiptNumber", (req, res) => {
  const receiptNumber = req.params.receiptNumber ? req.params.receiptNumber.trim() : "";

  if (!receiptNumber) {
    return res.status(400).json({ verified: false, message: "Receipt number is required for verification." });
  }

  try {
    const d = db.findDonationByReceiptNumber(receiptNumber);
    if (!d) {
      return res.status(404).json({
        verified: false,
        message: `No donation record found matching receipt code "${receiptNumber}". Please check the receipt number and verify again.`,
      });
    }

    const campaign = db.findCampaignById(d.campaign_id);

    return res.json({
      verified: true,
      receipt: {
        id: d.id,
        receipt_number: d.receipt_number,
        transaction_id: d.transaction_id,
        donor_name: d.donor_name,
        donor_email: d.donor_email,
        amount: d.amount,
        campaign_id: d.campaign_id,
        campaign_title: campaign ? campaign.title : "EcoHeart General Humanitarian Fund",
        payment_method: d.payment_method,
        status: d.status,
        created_at: d.created_at,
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
