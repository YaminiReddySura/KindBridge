import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { NgoHeroIllustration } from "../components/NgoHeroIllustration";
import { Heart, Globe, Award, ShieldCheck, Sparkles, ArrowRight, CheckCircle, Quote, Users, MapPin } from "lucide-react";

export const Home: React.FC = () => {
  const [featured, setFeatured] = useState<any[]>([]);
  const [recentDonors, setRecentDonors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [campRes, donRes] = await Promise.all([
          api.campaigns.getAll({ status: "active" }),
          api.donations.getPublicList(),
        ]);
        // Grab top 3 active campaigns
        setFeatured(campRes.campaigns ? campRes.campaigns.slice(0, 3) : []);
        // Grab top 6 recent donors
        setRecentDonors(donRes.donations ? donRes.donations.slice(0, 6) : []);
      } catch (err) {
        console.error("Failed to load homepage data", err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const stats = [
    { value: "$15.4M+", label: "Charity Raised", desc: "100% auditable public funds" },
    { value: "150K+", label: "Lives Impacted", desc: "Emergency medical & nutrient distribution" },
    { value: "250+", label: "Water Wells", desc: "Clean boreholes drilled in dry lands" },
    { value: "92%", label: "Direct Delivery", desc: "Ultra-low administrative overhead margin" },
  ];

  const testimonials = [
    { text: "Because of the Clean Water borehole drilled in our district, my children no longer miss primary school traveling kilometers daily to fetch unhygienic water. They are healthy and learning.", author: "Amara K.", location: "Sub-Saharan Community Beneficiary" },
    { text: "When our coastal community was flooded by the storm, EcoHeart was on the ground within 12 hours distributing blankets and hot meals. Their transparency during such chaos is incredible.", author: "Rajesh S.", location: "Disaster Zone Coordinator" },
  ];

  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. Hero Landing Block */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 pb-16 overflow-hidden flex items-center justify-center">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left pr-0 lg:pr-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-green-50 border border-green-200/80 rounded-full text-green-700 text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              EcoHeart NGO • Official Humanitarian Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.15] text-gray-900 tracking-tight font-sans">
              Transforming <span className="text-green-600">Compassion</span> into Lasting Hope.
            </h1>

            <p className="text-base sm:text-lg text-gray-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Every donation provides clean drinking water, emergency medical supplies, and primary education to communities in urgent need. Verified, transparent, and 100% tax-deductible.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                to="/donate"
                className="w-full sm:w-auto px-7 py-3.5 bg-green-600 hover:bg-green-700 text-white rounded-full font-bold shadow-md shadow-green-600/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm"
              >
                <Heart className="h-4 w-4 fill-white" />
                Donate Now
              </Link>
              <Link
                to="/campaigns"
                className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-green-50/50 border border-gray-300 hover:border-green-300 text-gray-800 hover:text-green-700 rounded-full font-bold shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-center text-sm"
              >
                Explore Campaigns
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-gray-500 font-medium">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-green-600 shrink-0" />
                <span>501(c)(3) Tax Exempt</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                <span>Instant PDF Tax Receipts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-green-600 shrink-0" />
                <span>92% Direct Delivery Rate</span>
              </div>
            </div>
          </div>

          {/* Hero Right: Transparent Clean SVG Illustration */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="w-full max-w-md lg:max-w-none">
              <NgoHeroIllustration className="w-full h-auto drop-shadow-sm" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Numerical Stats Impact Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-gray-200/80 shadow-sm rounded-3xl p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {stats.map((stat, i) => (
            <div key={i} className="space-y-1">
              <span className="block text-2xl sm:text-4xl font-extrabold text-green-600">{stat.value}</span>
              <span className="block text-xs font-bold text-gray-900 tracking-tight">{stat.label}</span>
              <span className="block text-[11px] text-gray-500 leading-normal font-medium">{stat.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Core Vision Pillars Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Core Strategic Operations</h2>
          <p className="text-xs sm:text-sm text-gray-600 font-medium">Our resources target severe local infrastructure gaps directly</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Safe Water Logistics", desc: "Constructing physical water-filtering lines and drilling deep water borewells in drought-stricken regions.", icon: Globe },
            { title: "Primary Schooling & Literacy", desc: "Erecting durable primary learning centers and provisioning textbooks and learning kits for children.", icon: Award },
            { title: "Emergency Medical Relief", desc: "Supplying neonate equipment, life-saving medicines, and deploying traveling health clinics.", icon: ShieldCheck },
          ].map((op, i) => {
            const Icon = op.icon;
            return (
              <div key={i} className="bg-white border border-gray-200/80 shadow-xs rounded-2xl p-7 hover:border-green-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-green-50 border border-green-200/60 flex items-center justify-center text-green-700 mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-base mb-2">{op.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed font-medium">{op.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Active Featured Campaigns */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Active Fundraising Campaigns</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">Sponsor a specific, vetted direct-delivery project</p>
          </div>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 hover:text-green-800"
          >
            All Active Campaigns
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : featured.length === 0 ? (
          <p className="text-center text-xs text-gray-500 italic">No active campaigns cataloged currently.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((camp) => {
              const percentage = Math.min(100, Math.round((camp.raised_amount / camp.goal_amount) * 100));
              return (
                <div
                  key={camp.id}
                  className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-green-300 transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="h-48 overflow-hidden relative bg-gray-100">
                    <img
                      src={camp.image_url}
                      alt={camp.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 px-3 py-1 rounded-full text-[10px] font-bold text-green-700 uppercase tracking-wider shadow-xs">
                      {camp.category_name}
                    </div>
                  </div>

                  <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-gray-900 text-base leading-snug line-clamp-2">{camp.title}</h3>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed font-medium">{camp.description}</p>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-gray-100">
                      <div className="flex justify-between items-end text-xs font-semibold">
                        <div>
                          <span className="text-[10px] text-gray-500 uppercase block font-medium">Raised</span>
                          <span className="font-extrabold text-green-700 text-sm">${camp.raised_amount.toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-gray-500 uppercase block font-medium">Goal</span>
                          <span className="font-bold text-gray-800 text-sm">${camp.goal_amount.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Green Progress Bar */}
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-green-600 rounded-full transition-all duration-300" style={{ width: `${percentage}%` }} />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-gray-600 font-bold">{percentage}% funded</span>
                        <Link
                          to={`/campaigns/${camp.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 hover:underline"
                        >
                          Sponsor Project <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4b. Recent Donors & Community Supporters Live Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-800 text-[10px] font-bold uppercase rounded-full tracking-wide mb-2 border border-green-200/60">
              <Heart className="h-3 w-3 fill-green-600 text-green-600" /> Live Generosity Feed
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Recent Donors & Supporters
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Celebrating our community champions who fund real humanitarian action
            </p>
          </div>
          <Link
            to="/donations"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 hover:text-green-800 bg-white border border-gray-200 hover:bg-green-50/50 px-4 py-2 rounded-full shadow-xs transition-all"
          >
            <Users className="h-4 w-4 text-green-600" />
            View Full Donation List
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentDonors.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400 italic">
            Connecting to verified donation ledger...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {recentDonors.map((donor) => (
              <div
                key={donor.id}
                className="bg-white border border-gray-200/80 p-5 rounded-2xl shadow-xs hover:shadow-sm hover:border-green-300 transition-all flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-green-600 text-white font-bold flex items-center justify-center text-xs shadow-xs shrink-0">
                    {donor.donor_name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="block font-bold text-gray-900 text-xs truncate">
                      {donor.donor_name}
                    </span>
                    <span className="block text-[11px] text-gray-500 truncate font-medium">
                      {donor.campaign_title}
                    </span>
                    <span className="block text-[10px] text-gray-400 font-mono mt-0.5">
                      {new Date(donor.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="block font-extrabold text-green-700 text-sm font-mono">
                    +${donor.amount.toLocaleString()}
                  </span>
                  <Link
                    to={`/verify-receipt?code=${encodeURIComponent(donor.receipt_number)}`}
                    className="text-[10px] font-bold text-gray-500 hover:text-green-700 hover:underline uppercase block mt-0.5"
                  >
                    {donor.receipt_number}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Beneficiary Testimonial Section */}
      <section className="bg-[#0E2017] text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden rounded-3xl mx-4 sm:mx-6 lg:mx-8">
        <div className="max-w-5xl mx-auto space-y-10 relative z-10">
          <div className="text-center space-y-2">
            <Quote className="h-8 w-8 text-green-400 mx-auto fill-green-400/20" />
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Beneficiary Stories</h2>
            <p className="text-xs text-gray-400">Authentic field reports from coordinates we actively support</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((test, i) => (
              <div key={i} className="bg-white/5 border border-green-800/30 p-8 rounded-2xl space-y-6">
                <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-sans font-medium italic">
                  "{test.text}"
                </p>
                <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-600/30 rounded-full border border-green-500/40 flex items-center justify-center text-xs font-bold text-green-300">
                    {test.author.substring(0, 1)}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-white">{test.author}</span>
                    <span className="block text-[10px] text-gray-400 font-mono font-medium">{test.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Partner/Corporate Co-Sponsorship Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-xs mx-auto">
          <span className="block text-[10px] font-mono uppercase text-gray-500 font-bold tracking-widest">Co-Sponsoring Trustees</span>
          <p className="text-xs text-gray-600 mt-1 font-medium">Verified corporate trust grants partnering on matching models</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
          {[
            { name: "EcoTrust Alliance", code: "ECO-A" },
            { name: "AquaPure Logistics", code: "AQPL" },
            { name: "Scholastic Grant Org", code: "SGO" },
            { name: "Universal Medical Trust", code: "UMT" },
          ].map((partner, i) => (
            <div key={i} className="bg-white border border-gray-200/80 p-5 rounded-xl text-center shadow-2xs font-mono text-xs font-bold tracking-wider text-gray-700">
              {partner.name}
            </div>
          ))}
        </div>
      </section>

      {/* 7. Bottom Call To Action Join Spotlight */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-green-700 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-lg shadow-green-700/15">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Become an Agent of Change</h2>
          <p className="text-xs sm:text-sm text-green-50 leading-relaxed max-w-xl mx-auto font-medium">
            Join thousands of active donors, volunteers, and field workers globally. Set up automated sponsorships or track single deliverables completely live.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-green-800 bg-white hover:bg-green-50 px-6 py-3 rounded-full shadow-sm"
            >
              <Users className="h-4 w-4" />
              Sign Up as Donor
            </Link>
            <Link
              to="/volunteers"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-green-800/60 hover:bg-green-800/80 px-6 py-3 border border-green-500/40 rounded-full transition-colors"
            >
              Enlist as Volunteer
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
export default Home;
