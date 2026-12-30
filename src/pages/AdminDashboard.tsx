import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { generatePdfReceipt } from "../utils/generatePdfReceipt";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  TrendingUp,
  BarChart2,
  PieChart as PieIcon,
  Plus,
  Trash2,
  Edit2,
  Users,
  Heart,
  Calendar,
  DollarSign,
  Briefcase,
  Layers,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Receipt,
  Download,
  ShieldCheck,
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"reports" | "campaigns" | "users" | "donations">("reports");

  // Loaded database state
  const [stats, setStats] = useState<any | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [donationsList, setDonationsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Campaign Form State (CRUD)
  const [editingCampaignId, setEditingCampaignId] = useState<number | null>(null);
  const [campTitle, setCampTitle] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [campGoal, setCampGoal] = useState("");
  const [campCategoryId, setCampCategoryId] = useState("");
  const [campImage, setCampImage] = useState("");
  const [campDeadline, setCampDeadline] = useState("");
  const [campStatus, setCampStatus] = useState("active");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Search & Filters inside admin tables
  const [campaignSearch, setCampaignSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [donationSearch, setDonationSearch] = useState("");

  const loadAllAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, campRes, catRes, usersRes, donRes] = await Promise.all([
        api.reports.getSummary(),
        api.campaigns.getAll({ status: "all" }),
        api.campaigns.getCategories(),
        api.auth.getUsers(),
        api.donations.getAll(),
      ]);

      setStats(statsRes.summary);
      setCampaigns(campRes.campaigns || []);
      setCategories(catRes.categories || []);
      setUsersList(usersRes.users || []);
      setDonationsList(donRes.donations || []);
    } catch (err: any) {
      setError(err.message || "Failed to retrieve administration registries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!isAdmin) {
      navigate("/dashboard");
      return;
    }

    loadAllAdminData();
  }, [user, isAdmin]);

  const handleCampaignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!campTitle || !campDesc || !campGoal || !campCategoryId || !campDeadline) {
      setFormError("Please fill in all campaign fields.");
      return;
    }

    setSubmitting(true);
    const payload = {
      title: campTitle,
      description: campDesc,
      goal_amount: parseFloat(campGoal),
      category_id: parseInt(campCategoryId),
      image_url: campImage || undefined,
      deadline: campDeadline,
      status: campStatus,
    };

    try {
      if (editingCampaignId) {
        await api.campaigns.update(editingCampaignId, payload);
        setFormSuccess("Campaign record has been updated successfully.");
      } else {
        await api.campaigns.create(payload);
        setFormSuccess("New campaign successfully registered.");
      }

      // Reset Form
      resetCampaignForm();
      // Reload Data
      await loadAllAdminData();
    } catch (err: any) {
      setFormError(err.message || "Failed to submit campaign details.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetCampaignForm = () => {
    setEditingCampaignId(null);
    setCampTitle("");
    setCampDesc("");
    setCampGoal("");
    setCampCategoryId("");
    setCampImage("");
    setCampDeadline("");
    setCampStatus("active");
  };

  const handleEditCampaignClick = (camp: any) => {
    setEditingCampaignId(camp.id);
    setCampTitle(camp.title);
    setCampDesc(camp.description);
    setCampGoal(String(camp.goal_amount));
    setCampCategoryId(String(camp.category_id));
    setCampImage(camp.image_url);
    setCampDeadline(camp.deadline);
    setCampStatus(camp.status);
    setActiveTab("campaigns"); // auto switch to view edit form
    // scroll to form
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  const handleDeleteCampaign = async (id: number) => {
    if (!confirm("Are you absolutely sure you want to delete this campaign? This action is irreversible.")) return;

    try {
      await api.campaigns.delete(id);
      await loadAllAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to delete campaign.");
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this user account?")) return;

    try {
      await api.auth.deleteUser(id);
      await loadAllAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to delete user.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs text-neutral-500 font-mono">Compiling administrative databases...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-8 bg-red-50 border border-red-200 rounded-3xl">
          <p className="text-xs text-red-700 font-bold">{error || "Failed to load database stats."}</p>
        </div>
        <button onClick={loadAllAdminData} className="px-4 py-2 bg-green-600 text-white rounded-full text-xs font-bold">
          Retry Loading
        </button>
      </div>
    );
  }

  // Analytical Chart Colors
  const COLORS = ["#16a34a", "#f97316", "#2563eb", "#8b5cf6", "#ec4899"];

  // Filter lists based on state search inputs
  const filteredCampaigns = campaigns.filter(
    (c) =>
      c.title.toLowerCase().includes(campaignSearch.toLowerCase()) ||
      c.category_name.toLowerCase().includes(campaignSearch.toLowerCase())
  );

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredDonations = donationsList.filter(
    (d) =>
      d.donor_name.toLowerCase().includes(donationSearch.toLowerCase()) ||
      d.donor_email.toLowerCase().includes(donationSearch.toLowerCase()) ||
      d.receipt_number.toLowerCase().includes(donationSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-none">
            NGO Admin <span className="text-green-700">Operations Panel</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1.5 font-medium">
            Database querying, campaign audits, fundraising performance analytics, and user registers
          </p>
        </div>
        <button
          onClick={loadAllAdminData}
          className="text-xs font-bold text-green-700 hover:text-green-800 bg-green-50 hover:bg-green-100/70 border border-green-200 px-4 py-2 rounded-full transition-colors"
        >
          Refresh Ledger
        </button>
      </div>

      {/* Grid of Card statistics counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: "Aggregate Donations", value: `$${stats.totalDonated.toLocaleString()}`, sub: "Processed successfully", icon: DollarSign, color: "text-green-700 bg-green-50 border border-green-200" },
          { label: "Active Initiatives", value: stats.activeCampaignsCount, sub: "Receiving live sponsorships", icon: Briefcase, color: "text-green-700 bg-green-50 border border-green-200" },
          { label: "Goal Deliveries", value: stats.completedCampaignsCount, sub: "Successfully finalized funds", icon: CheckCircle, color: "text-green-700 bg-green-50 border border-green-200" },
          { label: "Donor Registrations", value: stats.usersCount, sub: "Excluding root administrative accounts", icon: Users, color: "text-green-700 bg-green-50 border border-green-200" },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="bg-white border border-gray-200/80 shadow-xs p-5 rounded-2xl flex items-center gap-4">
              <div className={`p-3 rounded-xl shrink-0 ${item.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-semibold">{item.label}</span>
                <span className="block text-lg sm:text-2xl font-black text-gray-900 mt-0.5">{item.value}</span>
                <span className="block text-[10px] text-gray-400 mt-0.5 font-medium">{item.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Subtabs */}
      <div className="flex flex-wrap border-b border-gray-200">
        {[
          { id: "reports", label: "Fundraising Intelligence", icon: TrendingUp },
          { id: "campaigns", label: "Campaign Manager", icon: Layers },
          { id: "users", label: "User Directory", icon: Users },
          { id: "donations", label: "Donation Audit Logs", icon: Heart },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? "border-green-600 text-green-700"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Panels */}
      <div>
        
        {/* TAB 1: Analytical Reports (Recharts) */}
        {activeTab === "reports" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top row charts: Area trend & Goal bars */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Monthly Trend Area Chart */}
              <div className="bg-white border border-gray-200/80 p-6 rounded-2xl shadow-xs space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                    <TrendingUp className="h-4.5 w-4.5 text-green-600" /> Monthly Trend Matrix ($)
                  </h3>
                  <span className="text-[10px] bg-green-50 text-green-700 font-bold px-2.5 py-0.5 rounded-full border border-green-200 uppercase font-mono">Realtime</span>
                </div>
                <div className="h-64 text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#9ca3af" tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "11px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }} />
                      <Area type="monotone" dataKey="amount" stroke="#16a34a" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAmt)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Campaign Performance Bar Chart */}
              <div className="bg-white border border-gray-200/80 p-6 rounded-2xl shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                  <BarChart2 className="h-4.5 w-4.5 text-green-600" /> Campaign Target Milestones ($)
                </h3>
                <div className="h-64 text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.campaignSummary} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="title" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#9ca3af" tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "11px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }} />
                      <Bar dataKey="raised" fill="#16a34a" radius={[6, 6, 0, 0]}>
                        {stats.campaignSummary.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                      <Bar dataKey="goal" fill="#e5e7eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Bottom Row: Category breakdown pie & Top Donor tables */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Category Pie Chart (5 columns) */}
              <div className="lg:col-span-5 bg-white border border-gray-200/80 p-6 rounded-2xl shadow-xs space-y-4 flex flex-col justify-between">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                  <PieIcon className="h-4.5 w-4.5 text-green-600" /> Category Allocation Volumes
                </h3>
                <div className="h-56 relative flex items-center justify-center">
                  {stats.categoryChartData.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No category volumes recorded yet</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.categoryChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {stats.categoryChartData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "11px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Legend list */}
                <div className="space-y-1.5">
                  {stats.categoryChartData.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-[10px] font-bold text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                        <span className="truncate max-w-[150px]">{item.name}</span>
                      </div>
                      <span className="font-mono text-gray-900">${item.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Donors Ranking (7 columns) */}
              <div className="lg:col-span-7 bg-white border border-gray-200/80 p-6 rounded-2xl shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-gray-900">Top Strategic Philanthropists</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase font-mono tracking-wider">
                        <th className="pb-3">Rank No</th>
                        <th className="pb-3">Donor Profile</th>
                        <th className="pb-3">Payments Count</th>
                        <th className="pb-3 text-right">Cumulative Support</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-semibold text-gray-600">
                      {stats.topDonors.map((donor: any, idx: number) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="py-3 font-mono">#0{idx + 1}</td>
                           <td className="py-3">
                             <span className="block text-xs font-bold text-gray-900">{donor.name}</span>
                             <span className="block text-[10px] text-gray-400 font-mono font-medium">{donor.email}</span>
                           </td>
                           <td className="py-3 font-mono">{donor.count} donations</td>
                          <td className="py-3 text-right font-extrabold text-green-700 font-mono">${donor.totalAmount.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Campaigns CRUD Manager */}
        {activeTab === "campaigns" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top: Campaign Add/Edit Form Panel */}
            <div className="bg-white border border-gray-200/80 p-6 sm:p-8 rounded-2xl shadow-xs">
              <h3 className="font-extrabold text-sm text-gray-900 mb-4 flex items-center gap-2">
                <Plus className="h-4.5 w-4.5 text-green-600" />
                {editingCampaignId ? "Edit Campaign Registries" : "Register New Donation Campaign"}
              </h3>

              <form onSubmit={handleCampaignSubmit} className="space-y-4">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2.5 text-xs font-semibold">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-2.5 text-xs font-semibold">
                    <CheckCircle className="h-4.5 w-4.5 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Campaign Title</label>
                    <input
                      type="text"
                      value={campTitle}
                      onChange={(e) => setCampTitle(e.target.value)}
                      placeholder="e.g. Flood Relief for Lowlands"
                      className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 shadow-2xs"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Target Goal ($)</label>
                      <input
                        type="number"
                        value={campGoal}
                        onChange={(e) => setCampGoal(e.target.value)}
                        placeholder="Goal"
                        className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 shadow-2xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Category Designation</label>
                      <select
                        value={campCategoryId}
                        onChange={(e) => setCampCategoryId(e.target.value)}
                        className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-semibold text-gray-700 shadow-2xs"
                        required
                      >
                        <option value="">Choose category...</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Featured Image Banner (URL)</label>
                    <input
                      type="url"
                      value={campImage}
                      onChange={(e) => setCampImage(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Deadline (Date)</label>
                      <input
                        type="date"
                        value={campDeadline}
                        onChange={(e) => setCampDeadline(e.target.value)}
                        className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-semibold text-gray-700 shadow-2xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Operational Status</label>
                      <select
                        value={campStatus}
                        onChange={(e) => setCampStatus(e.target.value)}
                        className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-semibold text-gray-700 shadow-2xs"
                      >
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="paused">Paused</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Project Detailed Brief</label>
                  <textarea
                    value={campDesc}
                    onChange={(e) => setCampDesc(e.target.value)}
                    placeholder="Describe fundraising initiatives, targets, deliverables..."
                    rows={4}
                    className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 resize-none shadow-2xs"
                    required
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  {editingCampaignId && (
                    <button
                      type="button"
                      onClick={resetCampaignForm}
                      className="px-5 py-2.5 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-5 py-2.5 rounded-full shadow-xs transition-colors"
                  >
                    {submitting ? (
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      editingCampaignId ? "Save Modifications" : "Publish Campaign"
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Bottom: List of campaigns with filters and Delete/Edit actions */}
            <div className="bg-white border border-gray-200/80 p-6 sm:p-8 rounded-2xl shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h3 className="font-extrabold text-sm text-gray-900">System Fundraising Ledger</h3>
                
                {/* Search query */}
                <div className="relative w-full sm:w-64">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={campaignSearch}
                    onChange={(e) => setCampaignSearch(e.target.value)}
                    placeholder="Filter campaigns..."
                    className="w-full text-xs pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-600/20 focus:border-green-600 shadow-2xs"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
                      <th className="p-4">Campaign Details</th>
                      <th className="p-4">Category Designation</th>
                      <th className="p-4">Target Goal</th>
                      <th className="p-4">Raised Funds</th>
                      <th className="p-4">Operational Status</th>
                      <th className="p-4 text-right">Database Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-semibold text-gray-600">
                    {filteredCampaigns.map((camp) => (
                      <tr key={camp.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-4 max-w-xs">
                          <span className="block font-bold text-gray-900 truncate">{camp.title}</span>
                          <span className="block text-[10px] text-gray-400 font-mono">Deadline: {camp.deadline}</span>
                        </td>
                        <td className="p-4">{camp.category_name}</td>
                        <td className="p-4 font-mono text-gray-700">${camp.goal_amount.toLocaleString()}</td>
                        <td className="p-4 font-extrabold text-green-700 font-mono">${camp.raised_amount.toLocaleString()}</td>
                        <td className="p-4 uppercase text-[10px] tracking-wide">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            camp.status === "active" ? "bg-green-50 text-green-700 border-green-200" :
                            camp.status === "completed" ? "bg-gray-100 text-gray-700 border-gray-200" :
                            "bg-amber-50 text-amber-700 border-amber-200"
                          }`}>
                            {camp.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditCampaignClick(camp)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white hover:text-green-700 hover:bg-green-50 rounded-lg border border-gray-200 hover:border-green-300 transition-colors whitespace-nowrap"
                            >
                              <Edit2 className="h-3.5 w-3.5 shrink-0" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCampaign(camp.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50/50 hover:text-white hover:bg-red-600 rounded-lg border border-red-200 hover:border-red-600 transition-colors whitespace-nowrap"
                            >
                              <Trash2 className="h-3.5 w-3.5 shrink-0" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: User Management */}
        {activeTab === "users" && (
          <div className="bg-white border border-gray-200/80 p-6 sm:p-8 rounded-2xl shadow-xs space-y-4 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h3 className="font-extrabold text-sm text-gray-900">Registered Accounts ({usersList.length})</h3>
              
              <div className="relative w-full sm:w-64">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filter users..."
                  className="w-full text-xs pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-600/20 focus:border-green-600 shadow-2xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
                    <th className="p-4">User Details</th>
                    <th className="p-4">Registered Email</th>
                    <th className="p-4">Authorization Role</th>
                    <th className="p-4">Registration Date</th>
                    <th className="p-4 text-right">Database Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-semibold text-gray-600">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <img src={u.avatar} alt="avatar" className="w-7 h-7 rounded-full border border-gray-200" />
                          <span className="font-bold text-gray-900">{u.name}</span>
                        </div>
                      </td>
                      <td className="p-4 font-mono">{u.email}</td>
                      <td className="p-4 uppercase text-[10px] tracking-wide font-mono">
                        <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold ${
                          u.role === "admin" ? "bg-green-50 text-green-800 border-green-200" : "bg-gray-50 text-gray-600 border-gray-200"
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 font-mono">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={u.id === user.id}
                          className="p-1.5 text-red-500 hover:text-white hover:bg-red-600 rounded-full border border-gray-200 hover:border-red-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Donations Master List (Audit) */}
        {activeTab === "donations" && (
          <div className="bg-white border border-gray-200/80 p-6 sm:p-8 rounded-2xl shadow-xs space-y-4 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h3 className="font-extrabold text-sm text-gray-900">Master Financial Ledger ({donationsList.length})</h3>
              
              <div className="relative w-full sm:w-64">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={donationSearch}
                  onChange={(e) => setDonationSearch(e.target.value)}
                  placeholder="Filter transactions..."
                  className="w-full text-xs pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-600/20 focus:border-green-600 shadow-2xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
                    <th className="p-4">Receipt Code</th>
                    <th className="p-4">Contributor Coordinates</th>
                    <th className="p-4">Sponsoring Campaign</th>
                    <th className="p-4">Payment Method</th>
                    <th className="p-4">Charitable Value</th>
                    <th className="p-4">Transaction Date</th>
                    <th className="p-4 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-semibold text-gray-600">
                  {filteredDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-gray-900">{d.receipt_number}</td>
                      <td className="p-4">
                        <span className="block text-xs font-bold text-gray-900">{d.donor_name}</span>
                        <span className="block text-[10px] text-gray-400 font-mono font-medium">{d.donor_email}</span>
                      </td>
                      <td className="p-4 truncate max-w-[200px] font-bold text-gray-800">{d.campaign_title}</td>
                      <td className="p-4 uppercase text-[10px] font-mono tracking-wide">{d.payment_method}</td>
                      <td className="p-4 font-extrabold text-green-700 font-mono">${d.amount.toLocaleString()}</td>
                      <td className="p-4 font-mono">{new Date(d.created_at).toLocaleString()}</td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <Link
                            to={`/donation-success?id=${d.id}`}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-green-700 hover:bg-green-50 border border-green-200 px-2.5 py-1.5 rounded-full transition-colors"
                            title="Audit Receipt"
                          >
                            <Receipt className="h-3 w-3" /> Audit
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              generatePdfReceipt({
                                ...d,
                                organization_name: "EcoHeart NGO Foundation Inc.",
                                tax_exempt_id: "EIN-84-938210-TX",
                              })
                            }
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-700 hover:text-green-700 hover:bg-gray-100 border border-gray-200 px-2.5 py-1.5 rounded-full transition-colors"
                            title="Download Official PDF"
                          >
                            <Download className="h-3 w-3 text-gray-500" /> PDF
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
export default AdminDashboard;
