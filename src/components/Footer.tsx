import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Mail, Phone, MapPin, Send } from "lucide-react";

export const Footer: React.FC = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="relative mt-auto w-full bg-[#0E2017] text-gray-300 border-t border-green-900/40 overflow-hidden">
      {/* Background subtle green glow */}
      <div className="absolute top-0 left-1/4 w-80 h-80 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Info and Mission */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-900/40">
                <div className="w-5 h-5 border-2 border-white rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </div>
              <span className="font-sans font-extrabold text-lg tracking-tight text-white">
                EcoHeart <span className="text-green-400 font-mono text-xs uppercase block font-semibold tracking-widest leading-none mt-1">NGO</span>
              </span>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed font-sans font-medium">
              We are a registered 501(c)(3) global humanitarian organization dedicated to ending structural inequalities, providing critical healthcare, educating children, and funding clean water infrastructures.
            </p>
            <div className="bg-green-950/60 border border-green-700/40 p-3 rounded-xl">
              <p className="text-[10px] text-green-400 font-mono font-semibold tracking-wide uppercase">
                Tax Deductibility
              </p>
              <p className="text-[11px] text-gray-300 font-medium leading-normal mt-1">
                All donations are 100% tax-exempt under IRS Section 501(c)(3).
              </p>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-4 border-b border-white/10 pb-1.5">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs font-semibold font-sans">
              <li>
                <Link to="/" className="hover:text-green-400 transition-colors duration-150">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-green-400 transition-colors duration-150">About NGO</Link>
              </li>
              <li>
                <Link to="/campaigns" className="hover:text-green-400 transition-colors duration-150">Fundraising Campaigns</Link>
              </li>
              <li>
                <Link to="/donations" className="hover:text-green-400 transition-colors duration-150">Donation List & Donors</Link>
              </li>
              <li>
                <Link to="/volunteers" className="hover:text-green-400 transition-colors duration-150">Volunteers Program</Link>
              </li>
              <li>
                <Link to="/donate" className="hover:text-green-400 transition-colors duration-150">Donate Now</Link>
              </li>
              <li>
                <Link to="/verify-receipt" className="hover:text-green-400 transition-colors duration-150">Verify Receipt</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-green-400 transition-colors duration-150">Contact & Support</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Details */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-4 border-b border-white/10 pb-1.5">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-xs font-medium font-sans">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4.5 w-4.5 text-green-500 shrink-0" />
                <span className="text-neutral-400 leading-normal">
                  123 EcoHeart Way, Suite 400<br />
                  Metropolis, NY 10001, United States
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4.5 w-4.5 text-green-500 shrink-0" />
                <span className="text-neutral-400">+1 (800) 555-HEART</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4.5 w-4.5 text-green-500 shrink-0" />
                <span className="text-neutral-400">support@ecoheart.org</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-4 border-b border-white/10 pb-1.5">
              Join Our Newsletter
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-4">
              Get bi-weekly transparency updates on our impact and campaign statuses.
            </p>
            {subscribed ? (
              <div className="p-3 bg-green-950/40 border border-green-500/30 text-green-400 text-xs font-semibold rounded-xl text-center">
                ✓ Thank you for subscribing!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full text-xs p-2.5 bg-neutral-850 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-green-500"
                  required
                />
                <button
                  type="submit"
                  className="p-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-md shadow-green-500/10 transition-colors duration-200"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-800 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 EcoHeart NGO. All rights reserved.</p>
          <div className="flex gap-4 font-semibold">
            <a href="#" className="hover:text-neutral-400">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-neutral-400">Terms of Use</a>
            <span>•</span>
            <a href="#" className="hover:text-neutral-400">Donor Bill of Rights</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
