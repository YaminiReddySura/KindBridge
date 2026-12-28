import { Router, Response } from "express";
import { db } from "../database/db";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

router.get("/summary", authenticateUser, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  try {
    const donations = db.getDonations();
    const campaigns = db.getCampaigns();
    const users = db.getUsers();
    const categories = db.getCategories();

    // 1. Basic Stats Card Numbers
    const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
    const activeCampaignsCount = campaigns.filter((c) => c.status === "active").length;
    const completedCampaignsCount = campaigns.filter((c) => c.status === "completed").length;
    const usersCount = users.filter((u) => u.role === "user").length;

    // 2. Monthly Donation Distribution (For Line/Area Charts)
    // We'll aggregate donations by Month-Year over the last 6 months
    const monthlyDonations: { [key: string]: number } = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Initialize last 6 months with 0
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      monthlyDonations[label] = 0;
    }

    donations.forEach((donation) => {
      const d = new Date(donation.created_at);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      if (monthlyDonations[label] !== undefined) {
        monthlyDonations[label] += donation.amount;
      }
    });

    const monthlyChartData = Object.keys(monthlyDonations).map((month) => ({
      name: month,
      amount: monthlyDonations[month],
    }));

    // 3. Campaign Performance Summary (Goal vs Raised for Recharts Bar Chart)
    const campaignSummary = campaigns.map((c) => ({
      title: c.title.length > 25 ? c.title.substring(0, 22) + "..." : c.title,
      goal: c.goal_amount,
      raised: c.raised_amount,
      percentage: Math.min(100, Math.round((c.raised_amount / c.goal_amount) * 100)),
    }));

    // 4. Category Wise Distribution (For Pie Chart)
    const categoryDistributionMap: { [key: string]: number } = {};
    categories.forEach((cat) => {
      categoryDistributionMap[cat.name] = 0;
    });

    donations.forEach((donation) => {
      const campaign = campaigns.find((c) => c.id === donation.campaign_id);
      if (campaign) {
        const cat = categories.find((c) => c.id === campaign.category_id);
        if (cat) {
          categoryDistributionMap[cat.name] += donation.amount;
        }
      }
    });

    const categoryChartData = Object.keys(categoryDistributionMap).map((catName) => ({
      name: catName,
      value: categoryDistributionMap[catName],
    })).filter((item) => item.value > 0);

    // 5. Top Donors Ranking
    // Group donations by donor email
    const donorGroups: { [email: string]: { name: string; email: string; totalAmount: number; count: number } } = {};
    donations.forEach((d) => {
      if (donorGroups[d.donor_email]) {
        donorGroups[d.donor_email].totalAmount += d.amount;
        donorGroups[d.donor_email].count += 1;
      } else {
        donorGroups[d.donor_email] = {
          name: d.donor_name,
          email: d.donor_email,
          totalAmount: d.amount,
          count: 1,
        };
      }
    });

    const topDonors = Object.values(donorGroups)
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5);

    return res.json({
      summary: {
        totalDonated,
        activeCampaignsCount,
        completedCampaignsCount,
        usersCount,
        monthlyChartData,
        campaignSummary,
        categoryChartData,
        topDonors,
      },
    });
  } catch (error) {
    console.error("Generate Reports Error:", error);
    return res.status(500).json({ message: "Failed to compile analytical reports." });
  }
});

export default router;
