import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../services/api";
import { generatePdfReceipt } from "../utils/generatePdfReceipt";
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Calendar,
  CreditCard,
  Building,
  HeartHandshake,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

export const VerifyReceipt: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [receiptCode, setReceiptCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [verifiedData, setVerifiedData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (codeToVerify?: string) => {
    const code = (codeToVerify || receiptCode).trim();
    if (!code) {
      setError("Please enter a receipt number (e.g., RCP_2026_0001).");
      setVerifiedData(null);
      return;
    }

    setLoading(true);
    setError(null);
    setVerifiedData(null);

    // Keep URL in sync
    setSearchParams({ code });

    try {
      const res = await api.donations.verifyReceipt(code);
      if (res.verified && res.receipt) {
        setVerifiedData(res.receipt);
      } else {
        setError(res.message || "Receipt record could not be verified.");
      }
    } catch (err: any) {
      setError(
        err.message ||
          "No donation record found matching this receipt number. Please check the code and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      handleVerify(initialCode);
    }
  }, []);

  const sampleCodes = ["RCP_2026_0001", "RCP_2026_0002", "RCP_2026_0003"];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header section */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100/70 border border-green-200 rounded-full text-green-700 text-xs font-bold tracking-wide uppercase">
          <ShieldCheck className="h-4 w-4" />
          Public Registry Audit
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          Verify Donation <span className="text-green-600">Receipt</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 font-medium leading-relaxed">
          Verify the authenticity of any official EcoHeart NGO tax receipt. Enter the unique receipt
          number issued with your charitable donation.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white/50 backdrop-blur-md border border-white/60 p-6 sm:p-8 rounded-3xl shadow-xl space-y-4 max-w-2xl mx-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerify();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-neutral-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={receiptCode}
              onChange={(e) => setReceiptCode(e.target.value.toUpperCase())}
              placeholder="e.g. RCP_2026_0001"
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-3 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-mono uppercase tracking-wider font-semibold placeholder:font-normal placeholder:tracking-normal"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg shadow-green-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Verify Receipt
              </>
            )}
          </button>
        </form>

        {/* Quick select sample pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-neutral-500">
          <span className="font-semibold text-neutral-400">Quick Test Samples:</span>
          {sampleCodes.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setReceiptCode(code);
                handleVerify(code);
              }}
              className="px-2.5 py-1 bg-white hover:bg-green-50 border border-neutral-200 hover:border-green-300 rounded-full font-mono text-[11px] font-bold text-neutral-700 hover:text-green-700 transition-colors"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Error state alert */}
      {error && (
        <div className="max-w-2xl mx-auto p-4 bg-red-50/80 border border-red-200 rounded-2xl flex items-start gap-3 text-xs text-red-700 animate-in fade-in duration-200">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold mb-0.5">Verification Failed</p>
            <p className="leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Success Verified Record Card */}
      {verifiedData && (
        <div className="max-w-2xl mx-auto bg-white border border-neutral-200/90 shadow-2xl rounded-3xl p-6 sm:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-3 duration-300">
          {/* Verification Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-green-50/80 border border-green-200/60 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="block font-sans font-extrabold text-sm sm:text-base text-green-900 leading-tight">
                  Authentic Tax Receipt Verified
                </span>
                <span className="block text-[11px] text-green-700 font-medium">
                  Official Record Registered with EcoHeart NGO Foundation Inc.
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block px-2.5 py-1 bg-green-600 text-white rounded-full font-mono font-bold text-[10px] uppercase tracking-wider">
                Status: {verifiedData.status || "VALID"}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-150 space-y-2">
              <span className="block text-[10px] font-mono uppercase text-neutral-400 font-bold">
                Receipt & Transaction
              </span>
              <div className="space-y-1 text-neutral-700">
                <p>
                  Receipt No:{" "}
                  <strong className="text-neutral-900 font-mono">{verifiedData.receipt_number}</strong>
                </p>
                <p>
                  Donation Record:{" "}
                  <strong className="text-neutral-900 font-mono">#{verifiedData.id}</strong>
                </p>
                <p>
                  Transaction ID:{" "}
                  <strong className="text-neutral-900 font-mono">
                    {verifiedData.transaction_id || "N/A"}
                  </strong>
                </p>
                <p>
                  Date Processed:{" "}
                  <strong className="text-neutral-800">
                    {new Date(verifiedData.created_at).toLocaleDateString()} at{" "}
                    {new Date(verifiedData.created_at).toLocaleTimeString()}
                  </strong>
                </p>
              </div>
            </div>

            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-150 space-y-2">
              <span className="block text-[10px] font-mono uppercase text-neutral-400 font-bold">
                Donor & Payment Info
              </span>
              <div className="space-y-1 text-neutral-700">
                <p>
                  Contributor: <strong className="text-neutral-900">{verifiedData.donor_name}</strong>
                </p>
                <p>
                  Email: <strong className="text-neutral-800">{verifiedData.donor_email}</strong>
                </p>
                <p>
                  Payment Mode:{" "}
                  <strong className="text-neutral-800 uppercase">{verifiedData.payment_method}</strong>
                </p>
                <p>
                  Tax Exemption:{" "}
                  <strong className="text-green-700">100% Tax Deductible (501(c)(3))</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Campaign & Value Banner */}
          <div className="p-4 bg-neutral-50/80 border border-neutral-200/70 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="block text-[10px] uppercase font-mono font-bold text-neutral-400">
                Designated Campaign
              </span>
              <span className="block text-sm font-extrabold text-neutral-900 mt-0.5">
                {verifiedData.campaign_title}
              </span>
            </div>
            <div className="text-left sm:text-right">
              <span className="block text-[10px] uppercase font-mono font-bold text-neutral-400">
                Total Donation
              </span>
              <span className="block text-xl font-black text-green-600 font-mono mt-0.5">
                ${Number(verifiedData.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-neutral-150">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => generatePdfReceipt(verifiedData)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-4 py-2.5 rounded-full shadow-md shadow-green-500/20 transition-colors"
              >
                <Download className="h-4 w-4" />
                Download PDF Receipt
              </button>
              <Link
                to={`/donation-success?id=${verifiedData.id}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-bold text-neutral-700 hover:text-green-700 bg-white border border-neutral-200 px-4 py-2.5 rounded-full shadow-sm transition-colors"
              >
                <FileText className="h-4 w-4 text-neutral-500" />
                View Full Receipt
              </Link>
            </div>

            <Link
              to="/campaigns"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-green-600 transition-colors"
            >
              Browse Active Causes
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifyReceipt;
