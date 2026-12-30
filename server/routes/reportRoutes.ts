import { Router, Response } from "express";
import { pool } from "../database/postgres";
import { authenticateUser, requireAdmin, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

router.get("/summary", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const [
      totalsResult,
      campaignStatsResult,
      usersCountResult,
      donationsDatesResult,
      campaignsResult,
      categoryChartResult,
      topDonorsResult,
    ] = await Promise.all([
      pool.query("SELECT COALESCE(SUM(amount), 0) AS total_donated FROM donations"),
      pool.query(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'active')::int AS active_count,
           COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_count
         FROM campaigns`
      ),
      pool.query("SELECT COUNT(*)::int AS users_count FROM users WHERE role = 'user'"),
      pool.query("SELECT amount, created_at FROM donations"),
      pool.query("SELECT title, goal_amount, raised_amount FROM campaigns ORDER BY id ASC"),
      pool.query(
        `SELECT cat.name, COALESCE(SUM(d.amount), 0) AS value
         FROM categories cat
         LEFT JOIN campaigns c ON c.category_id = cat.id
         LEFT JOIN donations d ON d.campaign_id = c.id
         GROUP BY cat.id, cat.name
         HAVING COALESCE(SUM(d.amount), 0) > 0
         ORDER BY cat.id ASC`
      ),
      pool.query(
        `SELECT MAX(donor_name) AS name,
                donor_email AS email,
                SUM(amount) AS total_amount,
                COUNT(*)::int AS count
         FROM donations
         GROUP BY donor_email
         ORDER BY total_amount DESC
         LIMIT 5`
      ),
    ]);

    // 1. Basic Stats Card Numbers
    const totalDonated = Number(totalsResult.rows[0]?.total_donated ?? 0);
    const activeCampaignsCount = campaignStatsResult.rows[0]?.active_count ?? 0;
    const completedCampaignsCount = campaignStatsResult.rows[0]?.completed_count ?? 0;
    const usersCount = usersCountResult.rows[0]?.users_count ?? 0;

    // 2. Monthly Donation Distribution (For Line/Area Charts)
    const monthlyDonations: { [key: string]: number } = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      monthlyDonations[label] = 0;
    }

    donationsDatesResult.rows.forEach((donation) => {
      const d = new Date(donation.created_at);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      if (monthlyDonations[label] !== undefined) {
        monthlyDonations[label] += Number(donation.amount);
      }
    });

    const monthlyChartData = Object.keys(monthlyDonations).map((month) => ({
      name: month,
      amount: monthlyDonations[month],
    }));

    // 3. Campaign Performance Summary (Goal vs Raised for Recharts Bar Chart)
    const campaignSummary = campaignsResult.rows.map((c) => {
      const goal = Number(c.goal_amount);
      const raised = Number(c.raised_amount ?? 0);
      return {
        title: c.title.length > 25 ? c.title.substring(0, 22) + "..." : c.title,
        goal,
        raised,
        percentage: goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0,
      };
    });

    // 4. Category Wise Distribution (For Pie Chart)
    const categoryChartData = categoryChartResult.rows.map((row) => ({
      name: row.name,
      value: Number(row.value),
    }));

    // 5. Top Donors Ranking
    const topDonors = topDonorsResult.rows.map((row) => ({
      name: row.name,
      email: row.email,
      totalAmount: Number(row.total_amount),
      count: row.count,
    }));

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
