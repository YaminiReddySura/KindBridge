import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { Calendar, Target, ShieldCheck, Heart, ArrowLeft, Users, CreditCard, Sparkles, CheckCircle } from "lucide-react";

export const CampaignDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [campaign, setCampaign] = useState<any | null>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Donation Form States
  const [selectedAmount, setSelectedAmount] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Credit / Debit Card");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    // Populate form if user is logged in
    if (user) {
      setDonorName(user.name);
      setDonorEmail(user.email);
    }
  }, [user]);

  const loadCampaignData = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.campaigns.getById(parseInt(id));
      setCampaign(res.campaign);
      setDonations(res.donations || []);
    } catch (err: any) {
      setError(err.message || "Failed to load campaign details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaignData();
  }, [id]);

  const handleDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !campaign) return;

    const finalAmount = selectedAmount ? selectedAmount : parseFloat(customAmount);
    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      alert("Please enter a valid donation amount.");
      return;
    }

    if (!donorName || !donorEmail) {
      alert("Please fill in donor contact details.");
      return;
    }

    setSubmitLoading(true);

    try {
      const res = await api.donations.create({
        campaign_id: campaign.id,
        user_id: isAnonymous ? null : (user ? user.id : null),
        amount: finalAmount,
        donor_name: isAnonymous ? "Anonymous Supporter" : donorName,
        donor_email: donorEmail,
        payment_method: paymentMethod,
      });

      // Redirect to dynamic receipt success page
      navigate(`/donation-success?id=${res.donation.id}`);
    } catch (err: any) {
      alert(err.message || "Failed to process transaction.");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs text-neutral-500 font-mono">Loading campaign details ledger...</p>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <div className="p-8 bg-red-50 border border-red-200 rounded-3xl max-w-md mx-auto">
          <p className="text-xs text-red-700 font-bold">{error || "Campaign not found."}</p>
        </div>
        <Link to="/campaigns" className="inline-flex items-center gap-1.5 text-xs text-green-600 font-bold">
          <ArrowLeft className="h-4 w-4" /> Back to Campaigns
        </Link>
      </div>
    );
  }

  const percentage = Math.min(100, Math.round((campaign.raised_amount / campaign.goal_amount) * 100));
  const isCompleted = campaign.status === "completed" || percentage >= 100;
  const prebuiltAmounts = [15, 25, 50, 100, 250];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Back Button Link */}
      <Link
        to="/campaigns"
        className="inline-flex items-center gap-2 text-xs font-bold text-neutral-600 hover:text-green-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Campaign Grid
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Campaign Description & Contributor Roll */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Main Campaign Card */}
          <div className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs">
            {/* Main Visual Image Banner */}
            <div className="h-72 overflow-hidden relative bg-gray-100">
              <img
                src={campaign.image_url}
                alt={campaign.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 bg-white/95 text-green-700 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase shadow-xs">
                {campaign.category_name}
              </div>
              {isCompleted && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center">
                  <div className="bg-white text-green-800 px-6 py-3 rounded-2xl font-bold text-xs tracking-widest uppercase shadow-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 fill-green-600 text-green-600" />
                    Campaign Funded!
                  </div>
                </div>
              )}
            </div>

            {/* Title & Basic Meta */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-snug">
                  {campaign.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500 font-mono">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-green-600" />
                    <span>Deadline: {campaign.deadline}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-green-600" />
                    <span className="uppercase text-[10px] tracking-wide font-bold">Status: {campaign.status}</span>
                  </div>
                </div>
              </div>

              {/* Progress Tracker Bar */}
              <div className="bg-gray-50/80 border border-gray-200/80 p-5 rounded-2xl space-y-3">
                <div className="flex justify-between items-end text-xs sm:text-sm">
                  <div>
                    <span className="block text-[10px] text-gray-500 uppercase font-medium">Raised Funds</span>
                    <span className="font-extrabold text-lg text-green-700">${campaign.raised_amount.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-gray-500 uppercase font-medium">Total Target</span>
                    <span className="font-bold text-lg text-gray-800">${campaign.goal_amount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-600 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-xs font-bold text-gray-600">
                  <span>{percentage}% of Goal Raised</span>
                  <span>{100 - percentage > 0 ? `${100 - percentage}% Left` : "Completed"}</span>
                </div>
              </div>

              {/* Description Body */}
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <h3 className="font-bold text-gray-900 text-sm">Campaign Overview</h3>
                <div className="text-xs text-gray-600 space-y-3 leading-relaxed font-medium">
                  <p>{campaign.description}</p>
                  <p>
                    Every contribution processed directly funds material logistics, regional worker salaries, and field equipment leases. We do not channel funds through intermediary commercial layers, guaranteeing your generosity has the maximum physical impact possible.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contributors List Card */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <h3 className="font-bold text-gray-900 text-sm">Recent Contributors ({donations.length})</h3>
            </div>

            {donations.length === 0 ? (
              <p className="text-xs text-gray-400 italic text-center py-6">
                No contributions yet. Be the first to start the circle of hope!
              </p>
            ) : (
              <div className="space-y-3">
                {donations.slice(0, 5).map((donation) => (
                  <div
                    key={donation.id}
                    className="flex justify-between items-center p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-green-50 border border-green-200 rounded-full flex items-center justify-center text-xs font-bold text-green-700">
                        {donation.donor_name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-gray-900">{donation.donor_name}</span>
                        <span className="block text-[10px] text-gray-400 font-mono">
                          {new Date(donation.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200/60 font-mono">
                      +${donation.amount.toLocaleString()}
                    </span>
                  </div>
                ))}

                <div className="pt-2 text-center">
                  <Link
                    to="/donations"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 hover:text-green-800 hover:underline"
                  >
                    View All Donors & Contributions &rarr;
                  </Link>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Embedded Checkout Card Form */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 sm:p-8 shadow-xs relative">
            
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
              <Heart className="h-5 w-5 text-green-600 fill-green-600" />
              <h2 className="text-lg font-bold text-gray-900">Support This Project</h2>
            </div>

            {isCompleted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-green-50 border border-green-200 rounded-full flex items-center justify-center text-green-600 mx-auto">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="font-bold text-gray-900">Funding Goal Reached!</h3>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  This campaign is fully funded! Thank you to all our generous contributors. If you'd like to support other active initiatives, please head to the campaigns directory.
                </p>
                <Link
                  to="/campaigns"
                  className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-4 py-3 rounded-full mt-4 shadow-xs"
                >
                  View Active Campaigns
                </Link>
              </div>
            ) : (
              <form onSubmit={handleDonationSubmit} className="space-y-5">
                
                {/* Prebuilt Amount Selectors */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Select Contribution Amount ($)
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {prebuiltAmounts.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          setCustomAmount("");
                        }}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                          selectedAmount === amt
                            ? "bg-green-600 text-white border-green-600 shadow-xs"
                            : "bg-white border-gray-200 text-gray-700 hover:border-green-300 hover:bg-green-50/50"
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                  </div>

                  {/* Custom Amount Field */}
                  <div className="relative mt-3">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 text-xs font-bold">$</span>
                    <input
                      type="number"
                      placeholder="Or enter custom amount"
                      value={customAmount}
                      onChange={(e) => {
                        setSelectedAmount(null);
                        setCustomAmount(e.target.value);
                      }}
                      className="w-full text-xs pl-8 pr-4 py-2.5 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-medium text-gray-900 shadow-2xs"
                    />
                  </div>
                </div>

                {/* Donor Contact Details */}
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Your Contact Details
                  </label>

                  <div>
                    <input
                      type="text"
                      placeholder="Your Name (e.g. John Doe)"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-medium text-gray-900 shadow-2xs"
                      required
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Your Email (for tax receipt)"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      className="w-full text-xs p-3 bg-white border border-gray-300 focus:border-green-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-600/20 font-medium text-gray-900 shadow-2xs"
                      required
                    />
                  </div>

                  {/* Anonymous Checkbox */}
                  <div className="flex items-center gap-2.5 px-1 py-1">
                    <input
                      type="checkbox"
                      id="isAnonymous"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-600/20 w-4 h-4 accent-green-600"
                    />
                    <label htmlFor="isAnonymous" className="text-xs text-gray-600 font-medium select-none cursor-pointer">
                      Make my donation anonymous on the roll
                    </label>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "Credit / Debit Card", label: "Card", icon: "💳" },
                      { id: "UPI / GPay", label: "UPI / GPay", icon: "📱" },
                      { id: "PayPal", label: "PayPal", icon: "🌐" },
                      { id: "Net Banking", label: "Net Banking", icon: "🏦" },
                    ].map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          paymentMethod === pm.id
                            ? "bg-green-50 border-green-600 text-green-900 shadow-2xs ring-1 ring-green-600"
                            : "bg-white border-gray-200 text-gray-700 hover:border-green-200 hover:bg-green-50/30"
                        }`}
                      >
                        <span>{pm.icon}</span>
                        <span>{pm.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 px-4 py-3.5 rounded-full shadow-md shadow-green-600/20 active:scale-[0.99] transition-all"
                >
                  {submitLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Heart className="h-4 w-4 fill-white" />
                      Complete Donation Of ${selectedAmount ? selectedAmount : customAmount || 0}
                    </>
                  )}
                </button>

                {/* Guarantee label */}
                <div className="text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                    Verified Secure SSL Encryption
                  </span>
                </div>

              </form>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
export default CampaignDetail;
