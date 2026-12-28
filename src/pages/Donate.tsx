import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { Heart, ShieldCheck, CheckCircle2 } from "lucide-react";

export const Donate: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Exact fields requested by user:
  // 1. Select Campaign
  // 2. Donation Amount
  // 3. Name
  // 4. Gmail / Email
  // 5. Payment Method
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Credit / Debit Card");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const res = await api.campaigns.getAll({ status: "active" });
        const activeList = res.campaigns || [];
        setCampaigns(activeList);

        // Pre-select campaign from URL query parameter ?campaign=ID if available, else first
        const paramId = searchParams.get("campaign");
        if (paramId && activeList.some((c: any) => String(c.id) === paramId)) {
          setSelectedCampaignId(paramId);
        } else if (activeList.length > 0) {
          setSelectedCampaignId(String(activeList[0].id));
        }
      } catch (err) {
        console.error("Failed to load campaigns", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();

    if (user) {
      setDonorName(user.name || "");
      setDonorEmail(user.email || "");
    }
  }, [user, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedCampaignId) {
      setErrorMessage("Please select a campaign to support.");
      return;
    }

    const finalAmount = selectedAmount !== null ? selectedAmount : parseFloat(customAmount);
    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      setErrorMessage("Please select or enter a valid donation amount.");
      return;
    }

    if (!donorName.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }

    if (!donorEmail.trim() || !donorEmail.includes("@")) {
      setErrorMessage("Please enter a valid Gmail / Email address to receive your official donation receipt.");
      return;
    }

    setSubmitLoading(true);

    try {
      const res = await api.donations.create({
        campaign_id: parseInt(selectedCampaignId),
        user_id: user ? user.id : null,
        amount: finalAmount,
        donor_name: donorName.trim(),
        donor_email: donorEmail.trim(),
        payment_method: paymentMethod,
      });

      // Navigate to the official receipt page
      navigate(`/donation-success?id=${res.donation.id}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to process donation. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const presetAmounts = [10, 25, 50, 100, 250];

  const paymentOptions = [
    { id: "Credit / Debit Card", label: "Credit / Debit Card", icon: "💳" },
    { id: "UPI / GPay", label: "UPI / GPay", icon: "📱" },
    { id: "PayPal", label: "PayPal", icon: "🌐" },
    { id: "Net Banking", label: "Net Banking", icon: "🏦" },
  ];

  const currentAmount = selectedAmount !== null ? selectedAmount : (parseFloat(customAmount) || 0);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 border border-green-200 rounded-full text-green-700 text-xs font-bold tracking-wide">
          <Heart className="h-3.5 w-3.5 fill-green-600 text-green-600" />
          <span>Verified Secure Giving</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Support a Campaign
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 font-medium">
          Quick, transparent donation with an immediate digital tax receipt.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-xs text-gray-500 font-medium">Loading campaigns...</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200/80 shadow-xs rounded-2xl p-6 sm:p-8">
          
          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex items-start gap-2">
              <span className="font-bold text-sm leading-none">⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. SELECT CAMPAIGN */}
            <div className="space-y-2">
              <label htmlFor="campaignSelect" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                1. Select Campaign <span className="text-red-500">*</span>
              </label>
              <select
                id="campaignSelect"
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(e.target.value)}
                className="w-full text-sm font-medium p-3.5 bg-white hover:bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-900 transition-colors shadow-2xs"
                required
              >
                <option value="" disabled>Choose a campaign to support...</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} (${c.raised_amount.toLocaleString()} raised of ${c.goal_amount.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. DONATION AMOUNT */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                2. Donation Amount ($) <span className="text-red-500">*</span>
              </label>

              {/* Preset buttons */}
              <div className="grid grid-cols-5 gap-2">
                {presetAmounts.map((amt) => {
                  const isSelected = selectedAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount("");
                      }}
                      className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all border ${
                        isSelected
                          ? "bg-green-600 text-white border-green-600 shadow-xs"
                          : "bg-white text-gray-700 border-gray-200 hover:border-green-300 hover:bg-green-50/50"
                      }`}
                    >
                      ${amt}
                    </button>
                  );
                })}
              </div>

              {/* Custom amount input */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 font-bold text-sm">
                  $
                </span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  placeholder="Or enter custom amount (e.g. 75)"
                  value={customAmount}
                  onChange={(e) => {
                    setSelectedAmount(null);
                    setCustomAmount(e.target.value);
                  }}
                  className={`w-full text-xs sm:text-sm pl-8 pr-4 py-2.5 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-semibold text-gray-900 transition-colors shadow-2xs ${
                    selectedAmount === null && customAmount
                      ? "border-green-600 ring-2 ring-green-600/20"
                      : "border-gray-300 focus:border-green-600"
                  }`}
                />
              </div>
            </div>

            {/* 3. NAME */}
            <div className="space-y-2">
              <label htmlFor="donorNameInput" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                3. Your Name <span className="text-red-500">*</span>
              </label>
              <input
                id="donorNameInput"
                type="text"
                placeholder="Enter your full name"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                className="w-full text-sm font-medium p-3 bg-white hover:bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-900 transition-colors shadow-2xs"
                required
              />
            </div>

            {/* 4. GMAIL / EMAIL */}
            <div className="space-y-2">
              <label htmlFor="donorEmailInput" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                4. Gmail / Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="donorEmailInput"
                type="email"
                placeholder="e.g. yourname@gmail.com"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                className="w-full text-sm font-medium p-3 bg-white hover:bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-900 transition-colors shadow-2xs"
                required
              />
              <p className="text-[11px] text-gray-500 font-medium">
                Your official receipt will be issued to this email.
              </p>
            </div>

            {/* 5. PAYMENT METHOD */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                5. Payment Method <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {paymentOptions.map((opt) => {
                  const isSelected = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                        isSelected
                          ? "bg-green-50 border-green-600 text-green-900 shadow-2xs ring-1 ring-green-600"
                          : "bg-white text-gray-700 border-gray-200 hover:border-green-200 hover:bg-green-50/30"
                      }`}
                    >
                      <span className="text-xl">{opt.icon}</span>
                      <span className="text-center">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-gray-200 space-y-3">
              <button
                type="submit"
                disabled={submitLoading || currentAmount <= 0}
                className="w-full py-3.5 px-6 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-full font-bold text-sm shadow-md shadow-green-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
              >
                {submitLoading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Heart className="h-4 w-4 fill-white" />
                    Complete Donation of ${currentAmount}
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-gray-500 font-medium text-center pt-1">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                  <span>SSL 256-Bit Encrypted</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                  <span>Instant Verified Tax Receipt</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>501(c)(3) Tax Exempt</span>
                </div>
              </div>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};
export default Donate;
