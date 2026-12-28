import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { generatePdfReceipt } from "../utils/generatePdfReceipt";
import { User, KeyRound, Clock, Receipt, UserSquare, Edit, ShieldAlert, AlertCircle, CheckCircle, Download, ExternalLink } from "lucide-react";

export const Dashboard: React.FC = () => {
  const { user, updateProfile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"history" | "profile">("history");
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Edit Profile Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  // Avatars list simulation
  const avatarPresets = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Sophia",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Daniel",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Emily",
  ];

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    // Load form defaults
    setName(user.name);
    setEmail(user.email);
    setAvatar(user.avatar || "");

    // Load donation history
    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const res = await api.donations.getMyHistory();
        setHistory(res.donations || []);
      } catch (err) {
        console.error("Failed to load donation logs for user", err);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (password && password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setUpdating(true);
    try {
      await updateProfile({
        name,
        email,
        avatar,
        password: password || undefined,
      });
      setFormSuccess("Your account profile was updated successfully!");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setFormError(err.message || "Failed to update profile settings.");
    } finally {
      setUpdating(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Dashboard Top Card */}
      <div className="bg-white border border-gray-200/80 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 transition-all duration-200">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
            alt={user.name}
            className="w-20 h-20 rounded-full border-2 border-green-600 shadow-2xs shrink-0"
          />
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">{user.name}</h1>
            <p className="text-xs text-gray-400 font-medium">{user.email}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span className="text-[10px] bg-green-50 text-green-700 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-green-200">
                Donor Account
              </span>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="text-[10px] bg-gray-100 text-gray-700 hover:bg-gray-200 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-gray-300 flex items-center gap-1 shrink-0"
                >
                  <ShieldAlert className="h-3 w-3 text-green-700" /> Admin Controls
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Aggregate Stats Card */}
        <div className="bg-gray-50/80 border border-gray-200/80 p-4 rounded-xl text-center min-w-[180px]">
          <span className="block text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider">Total Donated</span>
          <span className="block text-2xl font-black text-green-700 mt-1 font-mono">
            ${history.reduce((sum, d) => sum + d.amount, 0).toLocaleString()}
          </span>
          <span className="block text-[10px] text-gray-400 font-bold mt-1 uppercase">Over {history.length} sponsorships</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("history")}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "history"
              ? "border-green-600 text-green-700"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Clock className="h-4.5 w-4.5" />
          Donation Ledger
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`py-3 px-6 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "profile"
              ? "border-green-600 text-green-700"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <UserSquare className="h-4.5 w-4.5" />
          Account Credentials
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === "history" ? (
          <div className="bg-white border border-gray-200/80 shadow-xs rounded-2xl p-6 sm:p-8 space-y-6">
            <h3 className="font-extrabold text-base text-gray-900">My Contribution Records</h3>

            {loadingHistory ? (
              <div className="py-12 text-center">
                <div className="inline-block w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12 space-y-4 max-w-sm mx-auto">
                <p className="text-xs text-gray-400 italic">
                  You haven't made any donations yet. Browse our campaigns to support a project!
                </p>
                <Link
                  to="/campaigns"
                  className="inline-flex items-center gap-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-4 py-2.5 rounded-full shadow-sm"
                >
                  View Live Campaigns
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500 font-mono">
                      <th className="p-4">Receipt / Date</th>
                      <th className="p-4">Campaign Sponsoring</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Charitable Value</th>
                      <th className="p-4 text-right">Tax Receipts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-semibold text-gray-600">
                    {history.map((h) => (
                      <tr key={h.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-4 font-mono">
                          <span className="font-bold text-gray-900 block text-[11px]">{h.receipt_number || `RCP_2026_${String(h.id).padStart(4, "0")}`}</span>
                          <span className="text-[10px] text-gray-400">{new Date(h.created_at).toLocaleDateString()}</span>
                        </td>
                        <td className="p-4">
                          <Link to={`/campaigns/${h.campaign_id}`} className="font-bold text-gray-900 hover:text-green-700 hover:underline">
                            {h.campaign_title}
                          </Link>
                        </td>
                        <td className="p-4 uppercase text-[10px] font-mono tracking-wide">{h.payment_method}</td>
                        <td className="p-4 font-extrabold text-green-700 font-mono">${h.amount.toLocaleString()}</td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            <Link
                              to={`/donation-success?id=${h.id}`}
                              className="inline-flex items-center gap-1 text-[10px] font-extrabold text-green-700 hover:bg-green-50 px-2.5 py-1.5 rounded-full border border-green-200 transition-colors"
                              title="View Official Receipt"
                            >
                              <Receipt className="h-3.5 w-3.5" /> View
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                generatePdfReceipt({
                                  ...h,
                                  organization_name: "EcoHeart NGO Foundation Inc.",
                                  tax_exempt_id: "EIN-84-938210-TX",
                                })
                              }
                              className="inline-flex items-center gap-1 text-[10px] font-extrabold text-gray-700 hover:text-green-700 hover:bg-gray-100 px-2.5 py-1.5 rounded-full border border-gray-200 transition-colors"
                              title="Download PDF Receipt"
                            >
                              <Download className="h-3.5 w-3.5 text-gray-500" /> PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-gray-200/80 shadow-xs rounded-2xl p-6 sm:p-8">
            <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-2xl">
              
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <Edit className="h-4.5 w-4.5 text-green-600" /> Account Modification settings
              </h3>

              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-800 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
                  <CheckCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {/* Vector Preset Avatar Pickers */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Select Visual Avatar
                </label>
                <div className="flex flex-wrap gap-3 items-center">
                  {avatarPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAvatar(preset)}
                      className={`w-14 h-14 rounded-full border-2 p-0.5 overflow-hidden transition-all duration-150 ${
                        avatar === preset ? "border-green-600 scale-105 shadow-xs bg-green-50" : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <img src={preset} alt="preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Standard inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-semibold text-gray-900 shadow-2xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-semibold text-gray-900 shadow-2xs"
                    required
                  />
                </div>
              </div>

              {/* Password overrides */}
              <div className="pt-4 border-t border-gray-200 space-y-4">
                <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4 text-green-600" /> Password Override (Leave blank to keep current)
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-900 shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-900 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Action submission button */}
              <button
                type="submit"
                disabled={updating}
                className="inline-flex items-center justify-center gap-2 font-sans font-semibold text-xs text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 px-6 py-3.5 rounded-full shadow-sm active:scale-[0.99] transition-all"
              >
                {updating ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </button>

            </form>
          </div>
        )}
      </div>

    </div>
  );
};
export default Dashboard;
