import { jsPDF } from "jspdf";

export interface ReceiptData {
  id: number;
  receipt_number: string;
  transaction_id: string;
  donor_name: string;
  donor_email: string;
  amount: number;
  campaign_title: string;
  payment_method: string;
  status: string;
  created_at: string;
  organization_name?: string;
  tax_exempt_id?: string;
}

export function generatePdfReceipt(receipt: ReceiptData) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Header Decorative Banner (Eco-Green)
  doc.setFillColor(22, 163, 74); // #16a34a
  doc.rect(0, 0, pageWidth, 7, "F");

  // Top Organization Branding
  let y = 20;

  // NGO Brand Mark (Circle badge)
  doc.setFillColor(22, 163, 74);
  doc.circle(margin + 5, y + 2, 6, "F");
  doc.setFillColor(255, 255, 255);
  doc.circle(margin + 5, y + 2, 2.5, "F");

  // Organization Title
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(receipt.organization_name || "EcoHeart NGO Foundation Inc.", margin + 16, y + 4);

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text("Registered 501(c)(3) Non-Profit Public Charity Organization", margin + 16, y + 9);
  doc.text(`Tax-Exempt ID: ${receipt.tax_exempt_id || "EIN-84-938210-TX"} | Global Humanitarian Relief`, margin + 16, y + 13);

  // Top-Right Header Notice
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(22, 163, 74);
  doc.text("OFFICIAL DONATION RECEIPT", pageWidth - margin, y + 2, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("IRS Section 501(c)(3) Compliant", pageWidth - margin, y + 7, { align: "right" });
  doc.text(`Date Issued: ${new Date().toLocaleDateString()}`, pageWidth - margin, y + 12, { align: "right" });

  // Divider line
  y += 18;
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);

  // Summary Banner Box
  y += 6;
  doc.setFillColor(240, 253, 244); // green-50
  doc.setDrawColor(187, 247, 208); // green-200
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(21, 128, 61); // green-700
  doc.text("TAX-DEDUCTIBLE CHARITABLE CONTRIBUTION", margin + 6, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85); // slate-700
  doc.text(
    "Thank you for your generosity! Your gift directly funds ongoing ground operations, emergency aid, and sustainable empowerment.",
    margin + 6,
    y + 14,
    { maxWidth: contentWidth - 12 }
  );

  // 2-Column Details Layout
  y += 32;

  // Box 1: Receipt & Transaction Info
  const colWidth = (contentWidth - 6) / 2;
  const col1X = margin;
  const col2X = margin + colWidth + 6;

  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(col1X, y, colWidth, 48, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("RECEIPT IDENTIFIERS", col1X + 5, y + 7);

  doc.setDrawColor(226, 232, 240);
  doc.line(col1X + 5, y + 9, col1X + colWidth - 5, y + 9);

  const receiptInfo = [
    ["Receipt Number:", receipt.receipt_number],
    ["Donation ID:", `#${receipt.id}`],
    ["Transaction ID:", receipt.transaction_id || "N/A"],
    ["Date & Time:", new Date(receipt.created_at).toLocaleString()],
    ["Status:", (receipt.status || "SUCCESS").toUpperCase()],
  ];

  let infoY = y + 16;
  receiptInfo.forEach(([label, val]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(label, col1X + 5, infoY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(String(val), col1X + colWidth - 5, infoY, { align: "right" });
    infoY += 6.5;
  });

  // Box 2: Contributor Details
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(col2X, y, colWidth, 48, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("DONOR DETAILS", col2X + 5, y + 7);

  doc.setDrawColor(226, 232, 240);
  doc.line(col2X + 5, y + 9, col2X + colWidth - 5, y + 9);

  const donorInfo = [
    ["Donor Name:", receipt.donor_name || "Anonymous Supporter"],
    ["Donor Email:", receipt.donor_email || "Not Provided"],
    ["Payment Mode:", (receipt.payment_method || "Credit Card").toUpperCase()],
    ["Tax Deductible:", "100% Eligible"],
    ["Verification:", "Digitally Audited"],
  ];

  infoY = y + 16;
  donorInfo.forEach(([label, val]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(label, col2X + 5, infoY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    const displayVal = String(val).length > 24 ? String(val).substring(0, 22) + "..." : String(val);
    doc.text(displayVal, col2X + colWidth - 5, infoY, { align: "right" });
    infoY += 6.5;
  });

  // Financial Breakdown Table / Box
  y += 56;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, "FD");

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin + 0.5, y + 0.5, contentWidth - 1, 9, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("INITIATIVE / CAUSE DESIGNATION", margin + 6, y + 6);
  doc.text("PAYMENT METHOD", margin + 115, y + 6);
  doc.text("TOTAL DONATED", pageWidth - margin - 6, y + 6, { align: "right" });

  // Table row
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  const campaignName = receipt.campaign_title || "General Humanitarian Fund";
  doc.text(doc.splitTextToSize(campaignName, 95), margin + 6, y + 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text((receipt.payment_method || "Online").toUpperCase(), margin + 115, y + 16);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(22, 163, 74);
  doc.text(`$${Number(receipt.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`, pageWidth - margin - 6, y + 16, { align: "right" });

  // Line before total
  doc.setDrawColor(226, 232, 240);
  doc.setLineDashPattern([1.5, 1.5], 0);
  doc.line(margin + 4, y + 26, pageWidth - margin - 4, y + 26);
  doc.setLineDashPattern([], 0); // reset

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Net Total Tax-Deductible Contribution:", margin + 6, y + 33);

  doc.setFontSize(12);
  doc.setTextColor(22, 163, 74);
  doc.text(`$${Number(receipt.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`, pageWidth - margin - 6, y + 33, { align: "right" });

  // IRS 501(c)(3) Statement Notice Box
  y += 46;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text("OFFICIAL IRS STATEMENT & NONPROFIT DISCLOSURE", margin + 6, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  const legalText =
    "EcoHeart NGO Foundation Inc. is recognized as an exempt charitable organization under Section 501(c)(3) of the Internal Revenue Code. No goods, commercial products, or personal services were provided or promised in whole or partial exchange for this contribution. Therefore, the full value of this payment qualifies as a charitable tax deduction. Please retain this official receipt for your annual state and federal tax returns.";
  doc.text(doc.splitTextToSize(legalText, contentWidth - 12), margin + 6, y + 11);

  // Authorized Signatures & Footer
  y += 34;

  // Signature Block Left
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text("AUTHORIZED REPRESENTATIVE", margin, y);

  doc.setFont("times", "italic");
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text("Sarah Jenkins", margin, y + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Executive Trustee & Compliance Director", margin, y + 14);
  doc.text("EcoHeart NGO Foundation Audit Desk", margin, y + 18);

  // Verification Block Right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text("RECEIPT VERIFICATION", pageWidth - margin, y, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(22, 163, 74);
  doc.text(`Receipt Code: ${receipt.receipt_number}`, pageWidth - margin, y + 6, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Verification Hash: " + (receipt.transaction_id ? receipt.transaction_id.slice(-8) : "VALID"), pageWidth - margin, y + 11, { align: "right" });
  doc.text("Verify online at: ecoheart.org/verify-receipt", pageWidth - margin, y + 16, { align: "right" });

  // Bottom Footer Strip
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, 280, pageWidth - margin, 280);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "EcoHeart NGO Foundation Inc. • 123 EcoHeart Way, Suite 400, Metropolis, NY 10001 • Tel: +1 (800) 555-HEART • Email: support@ecoheart.org",
    pageWidth / 2,
    285,
    { align: "center" }
  );

  // Save the PDF file
  const filename = `Donation_Receipt_${receipt.receipt_number || receipt.id}.pdf`;
  doc.save(filename);
}
