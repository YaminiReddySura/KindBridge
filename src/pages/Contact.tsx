import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, MessageSquareCode, CheckCircle, HelpCircle } from "lucide-react";

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      // Reset success state after a while
      setTimeout(() => setIsSubmitted(false), 8000);
    }, 1500);
  };

  const contactWays = [
    { label: "Our Global Headquarters", detail: "123 Hope Boulevard, Suite 500, Metropolis, NY 10001", icon: MapPin },
    { label: "Corporate Telephone", detail: "+1 (800) 555-HOPE (Mon-Fri, 9am - 6pm EST)", icon: Phone },
    { label: "Email Correspondences", detail: "support@ecoheart.org / partnerships@ecoheart.org", icon: Mail },
  ];

  const faqs = [
    { q: "Is my donation tax-deductible?", a: "Yes! EcoHeart is a registered 501(c)(3) nonprofit organization. All donations made through this platform are tax-deductible to the maximum extent permitted by law. You will receive an official tax receipt immediately in your dashboard." },
    { q: "How can I check how my donation is being spent?", a: "We believe in radical transparency. Every active fundraising campaign has a progress updates ledger. Additionally, quarterly reports outlining field delivery expenditures are published under the Reports section for all active donors." },
    { q: "Can I set up a recurring monthly donation?", a: "Yes, on our main Donation checkout page, you can choose to make a one-time transaction or activate monthly sponsorships which can be paused or modified at any point in your dashboard settings." },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-neutral-800 tracking-tight leading-tight">
          We'd Love to <span className="bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent">Hear From You</span>
        </h1>
        <p className="text-sm text-neutral-500 leading-relaxed font-medium">
          Have partnerships, volunteering inquiries, or general support queries? Reach out to our dedicated operations desk.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Hand: Coordinates Cards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl p-6 space-y-6 hover:shadow-2xl transition-all duration-300">
            <h2 className="text-lg font-bold text-neutral-800">Support Desks</h2>
            <p className="text-xs text-neutral-500 font-medium leading-relaxed">
              If you have any questions regarding your donation receipts, transaction history, or campaign delivery, please connect via any channel below.
            </p>

            <div className="space-y-4">
              {contactWays.map((way, i) => {
                const Icon = way.icon;
                return (
                  <div key={i} className="flex gap-4 p-4 bg-white/30 rounded-2xl border border-neutral-100 shadow-sm">
                    <div className="p-2.5 bg-green-100 rounded-xl text-green-600 h-fit">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">{way.label}</h4>
                      <p className="text-xs text-neutral-500 leading-normal mt-1 font-semibold">{way.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fake Interactive Map Box */}
          <div className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl p-4 h-64 overflow-hidden relative group hover:shadow-2xl transition-all duration-300 flex flex-col justify-end">
            <div className="absolute inset-0 bg-neutral-200 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
            
            {/* Styled Map Accents */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-3 bg-green-500 rounded-full animate-ping opacity-25 w-12 h-12" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-3 bg-green-600 border-4 border-white text-white rounded-full shadow-lg z-10">
              <MapPin className="h-5 w-5 fill-white" />
            </div>

            <div className="relative z-10 bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-neutral-100 shadow-sm">
              <span className="block text-[10px] text-green-600 font-mono font-bold uppercase tracking-wider">Metropolis Operations</span>
              <span className="block text-xs font-bold text-neutral-800 mt-0.5">Come visit our central workspace offices</span>
            </div>
          </div>
        </div>

        {/* Right Hand: Message Form */}
        <div className="lg:col-span-7">
          <div className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl p-8 relative hover:shadow-2xl transition-all duration-300">
            {isSubmitted ? (
              <div className="text-center py-12 space-y-4 animate-in fade-in duration-300">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center text-green-500 mx-auto shadow-inner">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-neutral-800">Message Dispatched!</h3>
                <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto font-medium">
                  Thank you for reaching out to us. A member of our local coordinator team will review your enquiry and respond to your email address within 24 operational hours.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-green-600 hover:text-green-700 bg-green-50 px-4 py-2.5 rounded-full border border-green-100 mt-4"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquareCode className="h-5 w-5 text-green-600" />
                  <h2 className="text-lg font-bold text-neutral-800">Direct Message Form</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full text-xs p-3 bg-white/50 border border-neutral-200 focus:border-green-500 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/15 font-medium text-neutral-850"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john.doe@example.com"
                      className="w-full text-xs p-3 bg-white/50 border border-neutral-200 focus:border-green-500 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/15 font-medium text-neutral-850"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                    Subject Heading
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Volunteering / Institutional Grants / Receipt Issue"
                    className="w-full text-xs p-3 bg-white/50 border border-neutral-200 focus:border-green-500 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/15 font-medium text-neutral-850"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                    Enquiry Details
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Please details your request..."
                    rows={5}
                    className="w-full text-xs p-3 bg-white/50 border border-neutral-200 focus:border-green-500 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500/15 font-medium text-neutral-850 resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 font-sans font-semibold text-xs text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 px-4 py-3.5 rounded-full shadow-lg shadow-green-250 active:scale-[0.99] transition-all duration-200 mt-2"
                >
                  {loading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Dispatch Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="text-center space-y-1">
          <HelpCircle className="h-6 w-6 text-green-600 mx-auto" />
          <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">Frequently Answered Enquiries</h2>
          <p className="text-xs text-neutral-400">Quick answers to common structural and financial questions</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-2xl p-5 hover:translate-y-[-4px] transition-all duration-200">
              <h3 className="text-xs font-bold text-neutral-800 leading-normal mb-2">{faq.q}</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-medium">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
export default Contact;
