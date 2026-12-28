import React from "react";
import { Link } from "react-router-dom";
import { Award, Compass, Eye, Users, ShieldCheck, HeartHandshake, ArrowRight } from "lucide-react";

export const About: React.FC = () => {
  const stats = [
    { label: "Lives Impacted", value: "150,000+", desc: "Direct healthcare, nutrition, and emergency aid" },
    { label: "Borewells Drilled", value: "250+", desc: "Supplying lifetime clean water to 80+ rural villages" },
    { label: "Scholarships Funded", value: "4,500+", desc: "Breaking poverty cycles through primary literacy" },
    { label: "Global Volunteers", value: "1,200+", desc: "Active agents on the ground in 12 developing nations" },
  ];

  const team = [
    { name: "Dr. Sarah Jenkins", role: "Executive Director & Founder", bio: "Former WHO Chief Medical Officer with 15+ years of active field experience.", img: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah" },
    { name: "Marcus Thorne", role: "Director of Operations", bio: "Ex-Unicef Logistics Architect specializing in rapid disaster-relief supplies.", img: "https://api.dicebear.com/7.x/avataaars/svg?seed=marcus" },
    { name: "Elena Rostova", role: "Head of Transparency & Finance", bio: "Certified Public Accountant focused on open-source auditing and donor trust.", img: "https://api.dicebear.com/7.x/avataaars/svg?seed=elena" },
  ];

  const transparencyPoints = [
    { title: "Direct Funding Model", desc: "92% of every dollar donated goes directly into field operations, with only 8% allocated to necessary local administrative oversight.", icon: ShieldCheck },
    { title: "Real-time Verification", desc: "Our platform provides public transaction registries and downloadable tax receipts instantly upon payment processing.", icon: HeartHandshake },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Hero Header Section */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-neutral-800 tracking-tight leading-tight">
          Empowering Communities,<br />
          <span className="bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent">Restoring Hope</span>
        </h1>
        <p className="text-sm text-neutral-500 leading-relaxed font-medium">
          EcoHeart NGO is an international non-governmental organization working to eliminate severe poverty, provide clean drinking water, protect local environments, and secure life-saving medical attention for neglected communities.
        </p>
      </div>

      {/* Mission & Vision Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl p-8 hover:shadow-2xl transition-all duration-300">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-6 shadow-sm">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-neutral-800 mb-3">Our Mission</h2>
          <p className="text-xs text-neutral-500 leading-relaxed font-medium">
            To coordinate immediate relief, construct sustainable water and educational infrastructures, and supply crucial medical aid to rural and disaster-torn communities without prejudice, leveraging cutting-edge transparency to ensure donor support reaches the exact hands of those in need.
          </p>
        </div>

        <div className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl p-8 hover:shadow-2xl transition-all duration-300">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 mb-6 shadow-sm">
            <Eye className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-neutral-800 mb-3">Our Vision</h2>
          <p className="text-xs text-neutral-500 leading-relaxed font-medium">
            A world free from the systematic chains of clean water scarcity and medical neglect, where every child can attend primary school regardless of their geographical origin, and where emergency relief is dispatched with immediate, automated structural efficiency.
          </p>
        </div>
      </div>

      {/* Statistical Impacts Section */}
      <div className="space-y-8">
        <div className="text-center max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">Our Cumulative Impact</h2>
          <p className="text-xs text-neutral-400 mt-1">Numbers that represent real change and physical progress</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white/30 backdrop-blur-sm border border-white/20 p-6 rounded-2xl text-center shadow-sm hover:translate-y-[-4px] transition-all duration-200">
              <span className="block text-2xl sm:text-3xl font-extrabold text-green-600">{stat.value}</span>
              <span className="block text-xs font-bold text-neutral-700 mt-1">{stat.label}</span>
              <span className="block text-[10px] text-neutral-400 mt-1 leading-normal font-medium">{stat.desc}</span>
            </div>
          ))}
        </div>

        <div className="text-center pt-2">
          <Link
            to="/volunteers"
            className="inline-flex items-center gap-2 text-xs font-bold text-green-700 hover:text-green-800 bg-green-50/80 hover:bg-green-100/80 border border-green-200 px-5 py-2.5 rounded-full transition-all"
          >
            <Users className="h-4 w-4" />
            Explore our Volunteer Corps & Enlistment Program
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Leadership Section */}
      <div className="space-y-8">
        <div className="text-center max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">Leadership & Trustees</h2>
          <p className="text-xs text-neutral-400 mt-1">The experienced, dedicated team steering our operations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member, i) => (
            <div key={i} className="bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-3xl p-6 text-center space-y-4 hover:shadow-2xl transition-all duration-300">
              <img
                src={member.img}
                alt={member.name}
                className="w-20 h-20 rounded-full border-2 border-green-500 mx-auto shadow-sm"
              />
              <div>
                <h3 className="font-bold text-sm text-neutral-800">{member.name}</h3>
                <span className="block text-[10px] text-green-600 font-bold uppercase tracking-wider mt-0.5">{member.role}</span>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed font-medium">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Transparency Standards */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 text-white rounded-[2rem] p-8 sm:p-12 relative overflow-hidden shadow-xl shadow-green-500/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-6">
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">Our Absolute Code of Transparency</h2>
          <p className="text-xs sm:text-sm text-green-50 leading-relaxed">
            We operate with zero commercial overhead margins. Every financial quarter, our complete ledger sheet audited by registered third-party CPAs is published openly for donor inspections.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {transparencyPoints.map((point, i) => {
              const Icon = point.icon;
              return (
                <div key={i} className="flex gap-4 p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <div className="p-2 bg-white/20 rounded-xl text-white h-fit">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-green-200">{point.title}</h4>
                    <p className="text-xs text-green-50 leading-relaxed mt-1 font-medium">{point.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};
export default About;
