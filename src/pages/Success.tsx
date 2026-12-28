import React, { useState, useEffect } from "react";
import { useSearchParams, useParams, Link } from "react-router-dom";
import { api } from "../services/api";
import { generatePdfReceipt } from "../utils/generatePdfReceipt";
import {
  Check,
  Printer,
  Download,
  Sparkles,
  Receipt,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  Calendar,
  CreditCard,
  Building,
  HeartHandshake,
} from "lucide-react";

export const Success: React.FC = () => {
  const [searchParams] = useSearchParams();
  const params = useParams<{ id?: string }>();
  const queryId = searchParams.get("id") || searchParams.get("receipt");
  const donationId = params.id || queryId;

  const [receipt, setReceipt] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchReceipt = async () => {
      if (!donationId) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.donations.getReceipt(donationId);
        setReceipt(res.receipt);
      } catch (err: any) {
        setError(err.message || "Failed to load donation receipt.");
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [donationId]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (!receipt) return;
    setDownloading(true);
    try {
      generatePdfReceipt(receipt);
    } catch (err) {
      console.error("PDF generation error:", err);
      alert("Error generating PDF. You can also click 'Print Receipt' and choose 'Save as PDF'.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs text-neutral-500 font-mono">Generating official tax receipt details...</p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-8 bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl">
          <Receipt className="h-10 w-10 text-neutral-400 mx-auto mb-3" />
          <p className="text-sm font-bold text-red-600 mb-1">{error || "No donation transaction found."}</p>
          <p className="text-xs text-neutral-500">
            Please make sure you have a valid donation link or receipt number.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link
            to="/verify-receipt"
            className="inline-flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 px-4 py-2 rounded-full font-bold"
          >
            Verify a Receipt Code
          </Link>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-600 hover:text-green-600 font-bold px-3 py-2"
          >
            <ArrowLeft className="h-4 w-4" /> Browse Campaigns
          </Link>
        </div>
      </div>
    );
  }

  const formattedDateTime = new Date(receipt.created_at).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8 relative">
      {/* Top success message */}
      <div className="text-center space-y-3 print:hidden">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto shadow-md">
          <Check className="h-8 w-8 stroke-[3]" />
        </div>
        <div className="flex justify-center items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-orange-500 fill-orange-500" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-800 tracking-tight">
            Donation Received! Thank You!
          </h1>
          <Sparkles className="h-4 w-4 text-orange-500 fill-orange-500" />
        </div>
        <p className="text-xs sm:text-sm text-neutral-600 max-w-lg mx-auto font-medium leading-relaxed">
          Your support makes a direct, life-changing impact. An official tax-deductible receipt has been generated below for your records.
        </p>
      </div>

      {/* Action Buttons Bar Above Receipt (Print & Download) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden bg-white/60 backdrop-blur-md border border-neutral-200/70 p-3.5 sm:p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-4 py-2.5 rounded-full shadow-md shadow-green-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Preparing PDF..." : "Download Receipt (PDF)"}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700 hover:text-green-700 bg-white border border-neutral-200 hover:border-green-300 px-4 py-2.5 rounded-full shadow-sm transition-all"
          >
            <Printer className="h-4 w-4 text-neutral-500" />
            Print Receipt
          </button>
        </div>

        <Link
          to={`/verify-receipt?code=${receipt.receipt_number}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 hover:text-green-600 transition-colors"
        >
          <ShieldCheck className="h-4 w-4 text-green-600" />
          Verify Receipt Authenticity
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {/* Printable Official Receipt Card */}
      <div
        id="receipt-card"
        className="bg-white border border-neutral-200/90 shadow-2xl rounded-3xl p-6 sm:p-10 space-y-7 relative overflow-hidden print:border-0 print:shadow-none print:p-0 print:m-0"
      >
        {/* Top green accent strip */}
        <div className="h-2 w-full bg-gradient-to-r from-green-600 to-green-400 absolute top-0 left-0 right-0 print:hidden" />

        {/* Receipt Header with NGO info and identifiers */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-green-600 to-green-500 rounded-xl flex items-center justify-center text-white shadow-md print:border print:border-green-600">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-sans font-black text-xl tracking-tight text-neutral-900 leading-tight">
                {receipt.organization_name || "EcoHeart NGO Foundation Inc."}
              </h2>
              <span className="block text-[10px] text-green-700 font-mono tracking-widest uppercase font-bold mt-0.5">
                501(c)(3) Public Charity • Tax-Exempt
              </span>
              <span className="block text-[10px] text-neutral-400 font-mono">
                Tax Registration ID: <strong className="text-neutral-600">{receipt.tax_exempt_id || "EIN-84-938210-TX"}</strong>
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right font-mono text-[11px] text-neutral-500 bg-neutral-50 sm:bg-transparent p-3 sm:p-0 rounded-xl w-full sm:w-auto border sm:border-0 border-neutral-100">
            <div className="inline-block px-2.5 py-0.5 bg-green-100 text-green-800 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1">
              Official Tax Receipt
            </div>
            <p className="mt-1">
              Receipt No: <span className="font-bold text-neutral-900">{receipt.receipt_number}</span>
            </p>
            <p>
              Donation ID: <span className="font-bold text-neutral-900">#{receipt.id}</span>
            </p>
            <p>
              Transaction ID: <span className="font-bold text-neutral-900">{receipt.transaction_id || "TXN_PENDING"}</span>
            </p>
          </div>
        </div>

        {/* Contributor & Transaction Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-semibold text-neutral-500">
          <div className="bg-neutral-50/70 rounded-2xl p-4 border border-neutral-150">
            <p className="font-mono text-[10px] uppercase font-bold text-neutral-400 mb-2 flex items-center gap-1.5">
              <Building className="h-3.5 w-3.5 text-neutral-400" />
              Charity Head Office
            </p>
            <p className="text-neutral-900 font-bold">{receipt.organization_name || "EcoHeart NGO Foundation Inc."}</p>
            <p className="text-neutral-600">123 EcoHeart Way, Suite 400</p>
            <p className="text-neutral-600">Metropolis, NY 10001, United States</p>
            <p className="text-neutral-600 font-mono text-[11px] mt-1">support@ecoheart.org • (800) 555-HEART</p>
          </div>

          <div className="bg-neutral-50/70 rounded-2xl p-4 border border-neutral-150">
            <p className="font-mono text-[10px] uppercase font-bold text-neutral-400 mb-2 flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-neutral-400" />
              Donor / Contributor Details
            </p>
            <p className="text-neutral-900 font-bold text-sm">{receipt.donor_name}</p>
            <p className="text-neutral-600">Email: <span className="font-medium text-neutral-800">{receipt.donor_email}</span></p>
            <p className="text-neutral-600">Payment Method: <span className="font-bold text-neutral-800 uppercase">{receipt.payment_method}</span></p>
            <p className="text-neutral-600">
              Processed On: <span className="font-mono font-bold text-neutral-800">{formattedDateTime}</span>
            </p>
          </div>
        </div>

        {/* Financial Line Item Table */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase font-bold text-neutral-400 border-b border-neutral-200 pb-1.5">
            Contribution Specifics
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-100/80 text-[10px] font-bold text-neutral-600 uppercase font-mono">
                  <th className="p-3 rounded-l-lg">Cause / Campaign Designated</th>
                  <th className="p-3">Payment Method</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right rounded-r-lg">Contribution Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-700">
                <tr>
                  <td className="p-3">
                    <span className="font-bold text-neutral-900 block text-sm">{receipt.campaign_title}</span>
                    <span className="text-[11px] text-neutral-500">Direct Humanitarian Relief Program</span>
                  </td>
                  <td className="p-3 uppercase font-mono text-[11px]">{receipt.payment_method}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-bold text-[10px] uppercase">
                      {receipt.status || "SUCCESS"}
                    </span>
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-neutral-900 text-sm">
                    ${Number(receipt.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="border-t-2 border-neutral-200 pt-3 flex justify-between items-center font-extrabold text-base text-neutral-900 bg-green-50/50 p-4 rounded-xl border border-green-200/50">
            <div>
              <span className="block text-sm sm:text-base font-extrabold text-neutral-900">Total Tax-Deductible Amount</span>
              <span className="block text-[11px] font-normal text-neutral-500">100% eligible for charitable tax deduction</span>
            </div>
            <span className="text-xl sm:text-2xl font-black text-green-600 font-mono">
              ${Number(receipt.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
            </span>
          </div>
        </div>

        {/* Heartfelt Thank You Message */}
        <div className="bg-gradient-to-r from-orange-50 to-amber-50/50 border border-orange-200/60 p-4 rounded-2xl text-xs text-neutral-700 space-y-1">
          <p className="font-bold text-orange-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5 text-orange-600" />
            Heartfelt Message from our Field Coordinators
          </p>
          <p className="leading-relaxed font-medium">
            Dear <strong>{receipt.donor_name}</strong>, thank you from the bottom of our hearts for your compassionate contribution. Because of supporters like you, our humanitarian programs continue to supply life-saving medical supplies, educational materials, and clean water wells to families who need them most. We are deeply grateful for your trust and commitment.
          </p>
        </div>

        {/* Official IRS 501(c)(3) Statement */}
        <div className="bg-neutral-50 border border-neutral-200/80 p-4 rounded-2xl text-xs leading-relaxed text-neutral-600 font-medium">
          <p className="font-bold text-neutral-900 flex items-center gap-1.5 mb-1 text-[10px] uppercase tracking-wider">
            <Receipt className="h-3.5 w-3.5 text-green-600" /> Internal Revenue Service (IRS) Tax-Exempt Statement
          </p>
          This official document acknowledges that EcoHeart NGO Foundation Inc. is a registered 501(c)(3) public charity organization. In accordance with IRS regulations, no goods, commercial products, or personal services were provided in whole or in part in consideration for this financial contribution. Your contribution is deductible to the fullest extent allowed by law. Please retain this receipt with your tax records.
        </div>

        {/* Authorized Signature and Verification code */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pt-4 border-t border-neutral-200">
          <div className="text-[10px] text-neutral-500 leading-normal">
            <p className="font-bold text-neutral-700">Digital Audit Verification:</p>
            <p className="font-mono">Receipt Hash: {receipt.receipt_number} • TX: {receipt.transaction_id || "SYSTEM_AUDITED"}</p>
            <p className="mt-0.5 text-green-700 font-medium">
              Verify online anytime at ecoheart.org/verify-receipt
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="block font-serif text-xl italic text-neutral-900 leading-none">Sarah Jenkins</span>
            <span className="block text-[9px] text-neutral-400 uppercase tracking-wider font-bold mt-1 border-t border-neutral-200 pt-1">
              Authorized Trustee & Compliance Director
            </span>
          </div>
        </div>
      </div>

      {/* Control Buttons (Hidden when printing) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden pt-4 border-t border-neutral-200">
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-2 text-xs font-bold text-neutral-800 hover:text-green-700 bg-white border border-neutral-200 px-4 py-2.5 rounded-full shadow-sm transition-colors"
          >
            <Download className="h-4 w-4 text-green-600" />
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 text-xs font-bold text-neutral-800 hover:text-green-700 bg-white border border-neutral-200 px-4 py-2.5 rounded-full shadow-sm transition-colors"
          >
            <Printer className="h-4 w-4 text-neutral-500" />
            Print Receipt
          </button>
        </div>

        <div className="flex gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-700 hover:text-green-600 px-4 py-2.5"
          >
            My Donor Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white bg-green-600 hover:bg-green-700 px-5 py-2.5 rounded-full shadow-lg shadow-green-500/20"
          >
            Support More Causes
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Success;
