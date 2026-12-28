import { Router, Response } from "express";
import { db } from "../database/db";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// 1. Get All Categories (Public)
router.get("/categories", (req, res) => {
  try {
    const categories = db.getCategories();
    return res.json({ categories });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load categories." });
  }
});

// 2. Get All Campaigns (Public - with Search and Filters)
router.get("/", (req, res) => {
  const { category, search, status } = req.query;

  try {
    let campaigns = db.getCampaigns();
    const categories = db.getCategories();

    // Attach category name to each campaign
    let campaignsWithCategory = campaigns.map((c) => {
      const cat = categories.find((cat) => cat.id === c.category_id);
      return {
        ...c,
        category_name: cat ? cat.name : "Uncategorized",
      };
    });

    // Apply category filter (can be id or category name)
    if (category) {
      const catId = parseInt(category as string);
      if (!isNaN(catId)) {
        campaignsWithCategory = campaignsWithCategory.filter((c) => c.category_id === catId);
      } else {
        campaignsWithCategory = campaignsWithCategory.filter(
          (c) => c.category_name.toLowerCase() === (category as string).toLowerCase()
        );
      }
    }

    // Apply status filter
    if (status) {
      campaignsWithCategory = campaignsWithCategory.filter(
        (c) => c.status === (status as string).toLowerCase()
      );
    }

    // Apply text search filter
    if (search) {
      const query = (search as string).toLowerCase();
      campaignsWithCategory = campaignsWithCategory.filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.category_name.toLowerCase().includes(query)
      );
    }

    return res.json({ campaigns: campaignsWithCategory });
  } catch (error) {
    console.error("Get Campaigns Error:", error);
    return res.status(500).json({ message: "Failed to load campaigns." });
  }
});

// 3. Get Single Campaign Details (Public)
router.get("/:id", (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const campaign = db.findCampaignById(id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    const categories = db.getCategories();
    const cat = categories.find((c) => c.id === campaign.category_id);

    // Get donations for this specific campaign, sorted newest first
    const campaignDonations = db.getDonations()
      .filter((d) => d.campaign_id === id && d.status === "success")
      .map(({ id, amount, donor_name, created_at }) => ({ id, amount, donor_name, created_at }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return res.json({
      campaign: {
        ...campaign,
        category_name: cat ? cat.name : "Uncategorized",
      },
      donations: campaignDonations,
    });
  } catch (error) {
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
    const parsedCategoryId = parseInt(category_id);

    if (isNaN(parsedGoal) || parsedGoal <= 0) {
      return res.status(400).json({ message: "Goal amount must be a positive number." });
    }

    const newCampaign = db.addCampaign({
      title,
      description,
      goal_amount: parsedGoal,
      category_id: parsedCategoryId,
      image_url: image_url || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800&auto=format&fit=crop",
      deadline,
      status: "active",
    });

    return res.status(210).json({
      message: "Campaign created successfully!",
      campaign: newCampaign,
    });
  } catch (error) {
    console.error("Create Campaign Error:", error);
    return res.status(500).json({ message: "Failed to create campaign." });
  }
});

// 5. Update Campaign (Admin Only)
router.put("/:id", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const campaignId = parseInt(req.params.id);
  const { title, description, goal_amount, category_id, image_url, deadline, status } = req.body;

  try {
    const campaign = db.findCampaignById(campaignId);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    const updates: any = {};
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (image_url) updates.image_url = image_url;
    if (deadline) updates.deadline = deadline;
    if (status) updates.status = status;

    if (goal_amount) {
      const parsedGoal = parseFloat(goal_amount);
      if (isNaN(parsedGoal) || parsedGoal <= 0) {
        return res.status(400).json({ message: "Goal amount must be a positive number." });
      }
      updates.goal_amount = parsedGoal;
    }

    if (category_id) {
      updates.category_id = parseInt(category_id);
    }

    const updatedCampaign = db.updateCampaign(campaignId, updates);
    return res.json({
      message: "Campaign updated successfully!",
      campaign: updatedCampaign,
    });
  } catch (error) {
    console.error("Update Campaign Error:", error);
    return res.status(500).json({ message: "Failed to update campaign." });
  }
});

// 6. Delete Campaign (Admin Only)
router.delete("/:id", authenticateUser, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const campaignId = parseInt(req.params.id);

  try {
    const deleted = db.deleteCampaign(campaignId);
    if (!deleted) {
      return res.status(404).json({ message: "Campaign not found." });
    }
    return res.json({ message: "Campaign deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete campaign." });
  }
});

export default router;
