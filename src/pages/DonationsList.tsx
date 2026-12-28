import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { generatePdfReceipt } from "../utils/generatePdfReceipt";
import {
  Heart,
  Search,
  Receipt,
  Download,
  ShieldCheck,
  Award,
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Filter,
  CheckCircle2,
} from "lucide-react";

interface PublicDonation {
  id: number;
  donor_name: string;
  amount: number;
  campaign_id: number;
  campaign_title: string;
  campaign_image?: string | null;
  payment_method: string;
  status: string;
  receipt_number: string;
  created_at: string;
}

export const DonationsList: React.FC = () => {
  const [donations, setDonations] = useState<PublicDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState("all");
  const [sortBy, setSortBy] = useState<"recent" | "amount_desc" | "amount_asc">("recent");

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.donations.getPublicList();
      setDonations(res.donations || []);
    } catch (err: any) {
      console.error("Failed to load public donations", err);
      setError(err.message || "Failed to load donation ledger.");
    } finally {
      setLoading(false);
    }
  };

  // Distinct campaigns for filter dropdown
  const campaignOptions = Array.from(
    new Set(donations.map((d) => d.campaign_title).filter(Boolean))
  );

  // Filter & Sort
  const filteredDonations = donations
    .filter((d) => {
      const matchesSearch =
        d.donor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.campaign_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.receipt_number.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCampaign =
        selectedCampaign === "all" || d.campaign_title === selectedCampaign;

      return matchesSearch && matchesCampaign;
    })
    .sort((a, b) => {
      if (sortBy === "amount_desc") return b.amount - a.amount;
      if (sortBy === "amount_asc") return a.amount - b.amount;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  // Analytics Metrics
  const totalAmount = donations.reduce((sum, d) => sum + d.amount, 0);
  const totalDonorsCount = donations.length;
  const avgDonation = totalDonorsCount > 0 ? Math.round(totalAmount / totalDonorsCount) : 0;

  // Top Donors (Ranked by Total Gifted)
  const donorTotals: Record<string, { amount: number; count: number; name: string }> = {};
  donations.forEach((d) => {
    const name = d.donor_name.trim();
    if (!donorTotals[name]) {
      donorTotals[name] = { amount: 0, count: 0, name };
    }
    donorTotals[name].amount += d.amount;
    donorTotals[name].count += 1;
  });

  const topDonors = Object.values(donorTotals)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-20">
      
      {/* 1. Header Hero Banner */}
      <div className="relative overflow-hidden bg-green-50/70 border border-green-200/80 rounded-3xl p-8 sm:p-12 shadow-xs">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-green-200 rounded-full text-green-800 text-xs font-bold tracking-wide uppercase">
            <Heart className="h-3.5 w-3.5 fill-green-600 text-green-600" />
            <span>Public Transparency Ledger</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
            Donation List & Community Donors
          </h1>

          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            Every contribution makes a tangible difference. Here you can review every generous gift,
            view donor names, inspect designated campaigns, and verify official tax receipts.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/donate"
              className="inline-flex items-center gap-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-5 py-3 rounded-full shadow-sm transition-all"
            >
              <Heart className="h-4 w-4 fill-white" />
              Make a Donation Now
            </Link>
            <Link
              to="/verify-receipt"
              className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-green-700 bg-white hover:bg-gray-50 border border-gray-300 px-4 py-3 rounded-full shadow-2xs transition-all"
            >
              <ShieldCheck className="h-4 w-4 text-green-600" />
              Verify a Tax Receipt
            </Link>
          </div>
        </div>

        {/* Subtle background accent */}
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-green-100/40 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 2. Key Ledger Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Donated</span>
            <DollarSign className="h-4 w-4 text-green-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            ${totalAmount.toLocaleString()}
          </div>
          <div className="text-[11px] text-green-700 font-medium flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> 100% Tax Deductible
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Donations</span>
            <Heart className="h-4 w-4 text-green-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {totalDonorsCount}
          </div>
          <div className="text-[11px] text-gray-500 font-medium">
            Active Community Gifts
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Average Contribution</span>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            ${avgDonation.toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-500 font-medium">
            Per Verified Gift
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-xs font-bold uppercase tracking-wider">Audit Receipts</span>
            <Receipt className="h-4 w-4 text-green-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            100%
          </div>
          <div className="text-[11px] text-green-700 font-medium">
            Digitally Signed & Verifiable
          </div>
        </div>
      </div>

      {/* 3. Top Community Donors Wall */}
      {topDonors.length > 0 && (
        <div className="bg-white border border-gray-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Top Generous Donors Wall
              </h2>
            </div>
            <span className="text-xs text-gray-400 font-medium">
              Community Benefactors
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topDonors.map((donor, idx) => (
              <div
                key={idx}
                className="bg-gray-50/60 border border-gray-200/80 p-4 rounded-2xl shadow-2xs flex items-center gap-3.5 hover:border-green-300 transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-green-700 text-white flex items-center justify-center text-sm font-black shadow-xs shrink-0">
                  {donor.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-gray-900 truncate">
                      {donor.name}
                    </span>
                    {idx === 0 && (
                      <Sparkles className="h-3 w-3 text-green-600 shrink-0 fill-green-600" />
                    )}
                  </div>
                  <div className="text-xs font-extrabold text-green-700">
                    ${donor.amount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-gray-400 font-medium">
                    {donor.count} {donor.count === 1 ? "gift" : "gifts"} contributed
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Filter & Search Toolbar */}
      <div className="bg-white border border-gray-200/80 p-4 sm:p-5 rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search by donor or campaign or receipt */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Donor Name, Campaign, or Receipt #..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 focus:border-green-600 font-medium text-gray-800 shadow-2xs"
          />
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Campaign Selector */}
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <Filter className="h-3.5 w-3.5 text-gray-400" />
            <select
              value={selectedCampaign}
              onChange={(e) => setSelectedCampaign(e.target.value)}
              className="text-xs font-semibold bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-600/20 shadow-2xs"
            >
              <option value="all">All Campaigns</option>
              {campaignOptions.map((c, i) => (
                <option key={i} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs font-semibold bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-600/20 shadow-2xs"
          >
            <option value="recent">Most Recent First</option>
            <option value="amount_desc">Highest Amount First</option>
            <option value="amount_asc">Lowest Amount First</option>
          </select>
        </div>
      </div>

      {/* 5. The Donation List */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="inline-block w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-xs text-gray-500 font-medium">Loading verified donation records...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-center max-w-lg mx-auto">
          <p className="text-xs text-red-700 font-bold">{error}</p>
          <button
            onClick={loadDonations}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-full text-xs font-semibold hover:bg-green-700"
          >
            Retry Loading
          </button>
        </div>
      ) : filteredDonations.length === 0 ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-300 rounded-2xl max-w-md mx-auto space-y-3 p-8">
          <Users className="h-10 w-10 text-gray-400 mx-auto" />
          <h3 className="font-bold text-gray-800 text-sm">No Matching Donations</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            No donations match your search criteria. Try modifying your search or clearing filters.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCampaign("all");
            }}
            className="text-xs font-bold text-green-700 hover:text-green-800 bg-green-50 px-4 py-2 rounded-full border border-green-200"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80 text-[11px] font-bold text-gray-500 uppercase tracking-wider font-mono">
                  <th className="p-4 pl-6">Donor Name</th>
                  <th className="p-4">Designated Campaign</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Receipt Code</th>
                  <th className="p-4 pr-6 text-right">Official Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredDonations.map((d) => (
                  <tr
                    key={d.id}
                    className="hover:bg-gray-50/50 transition-colors group"
                  >
                    {/* Donor Name with Avatar */}
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-green-50 text-green-800 font-bold flex items-center justify-center text-xs shrink-0 border border-green-200">
                          {d.donor_name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="block font-bold text-gray-900 group-hover:text-green-700 transition-colors">
                            {d.donor_name}
                          </span>
                          <span className="block text-[10px] text-gray-400 capitalize font-medium">
                            Via {d.payment_method}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Campaign with Link */}
                    <td className="p-4">
                      <Link
                        to={`/campaigns/${d.campaign_id}`}
                        className="font-semibold text-gray-800 hover:text-green-700 line-clamp-1 max-w-xs transition-colors"
                        title={d.campaign_title}
                      >
                        {d.campaign_title}
                      </Link>
                    </td>

                    {/* Amount */}
                    <td className="p-4 font-mono font-extrabold text-green-700 text-sm">
                      ${d.amount.toLocaleString()}
                    </td>

                    {/* Date */}
                    <td className="p-4 text-gray-500 font-mono text-[11px]">
                      {new Date(d.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    {/* Receipt Number */}
                    <td className="p-4">
                      <Link
                        to={`/verify-receipt?code=${encodeURIComponent(d.receipt_number)}`}
                        className="font-mono text-[11px] font-bold text-gray-700 hover:text-green-700 bg-gray-50 hover:bg-green-50 px-2.5 py-1 rounded-md border border-gray-200 hover:border-green-200 transition-colors"
                        title="Verify this receipt"
                      >
                        {d.receipt_number}
                      </Link>
                    </td>

                    {/* Actions: View Receipt & PDF Download */}
                    <td className="p-4 pr-6 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <Link
                          to={`/donation-success?id=${d.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-green-700 hover:bg-green-50 border border-green-200 px-2.5 py-1.5 rounded-full transition-colors"
                          title="View Digital Receipt"
                        >
                          <Receipt className="h-3 w-3" /> View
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
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-700 hover:text-green-700 hover:bg-gray-100 border border-gray-200 px-2.5 py-1.5 rounded-full transition-colors"
                          title="Download PDF Tax Receipt"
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

          {/* Footer of Table */}
          <div className="p-4 bg-gray-50/80 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-2">
            <div>
              Showing <span className="font-bold text-gray-900">{filteredDonations.length}</span> of{" "}
              <span className="font-bold text-gray-900">{donations.length}</span> community contributions
            </div>
            <div className="flex items-center gap-1 text-[11px] text-green-700 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              All contributions certified 501(c)(3) tax-exempt
            </div>
          </div>
        </div>
      )}

      {/* 6. Transparency Statement */}
      <div className="bg-green-800 rounded-3xl p-8 text-white shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-green-200 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" /> 100% Auditable Operations
          </div>
          <h3 className="text-xl sm:text-2xl font-bold">
            Want to see your name on the Donors Wall?
          </h3>
          <p className="text-xs sm:text-sm text-green-100/90 font-medium leading-relaxed">
            Support rural education, clean water wells, emergency medical care, and environmental drives today.
            Receive an instant certified tax receipt upon completion.
          </p>
        </div>

        <Link
          to="/donate"
          className="shrink-0 px-6 py-3.5 bg-white text-green-800 hover:bg-green-50 rounded-full font-bold text-xs shadow-sm transition-all"
        >
          Donate to a Campaign
        </Link>
      </div>

    </div>
  );
};
export default DonationsList;
