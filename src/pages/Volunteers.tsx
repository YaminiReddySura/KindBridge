import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { 
  Users, 
  HeartHandshake, 
  Award, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Globe2,
  Calendar
} from "lucide-react";

export const Volunteers: React.FC = () => {
  const { user } = useAuth();
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Enlistment form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("Disaster Relief First Responder");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const availableRoles = [
    {
      title: "Disaster Relief First Responder",
      badge: "Emergency Aid",
      desc: "Assist on-ground rapid relief teams distributing food packs, drinking water, and temporary shelter in climate-hit zones.",
      icon: "🚨",
    },
    {
      title: "Clean Water Geological Surveyor",
      badge: "Infrastructure",
      desc: "Help map rural well coordinates, test water purity levels, and educate village committees on borewell maintenance.",
      icon: "💧",
    },
    {
      title: "Rural Literacy & STEM Tutor",
      badge: "Education",
      desc: "Teach fundamental reading, math, and digital basics to primary school children in under-resourced community centers.",
      icon: "📚",
    },
    {
      title: "Urban Plantation Drive Leader",
      badge: "Environment",
      desc: "Organize weekend native tree planting drives and supervise local youth sapling nurturing initiatives.",
      icon: "🌱",
    },
    {
      title: "Pediatric Health Camp Assistant",
      badge: "Healthcare",
      desc: "Support traveling doctors with patient registration, height/weight vitals, and basic hygiene kit distribution.",
      icon: "🩺",
    },
  ];

  useEffect(() => {
    fetchVolunteers();
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      const res = await api.volunteers.getAll();
      setVolunteers(res.volunteers || []);
    } catch (err) {
      console.error("Failed to load volunteers:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!name.trim() || !email.trim() || !role) {
      setErrorMessage("Please complete your name, email, and preferred volunteer role.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.volunteers.enlist({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        role,
        location: location.trim() || "Local Community",
        message: message.trim() || undefined,
      });

      setSuccessMessage(res.message || "Thank you for enlisting! Your volunteer registration was successful.");
      
      // Reset form fields
      setMessage("");
      
      // Refresh list to immediately display newly enlisted volunteer
      await fetchVolunteers();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit volunteer application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* 1. Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-full text-green-800 text-xs font-bold uppercase tracking-wider">
          <Users className="h-3.5 w-3.5 text-green-600" />
          <span>EcoHeart Volunteer Corps</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Hands on the Ground,<br />
          <span className="text-green-600">Hearts in the Field.</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
          Behind every clean borewell, mobile medical clinic, and relief package is our dedicated network of over 1,200 active field volunteers worldwide.
        </p>
      </div>

      {/* 2. Impact Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: "Active Field Volunteers", value: "1,200+", desc: "Operating in 12 developing regions" },
          { label: "Total Volunteer Hours", value: "45,000+", desc: "Direct hands-on community service" },
          { label: "Community Outreach", value: "85+", desc: "Townships & villages supported" },
          { label: "Official Certification", value: "100%", desc: "Verified service hours & badges" },
        ].map((stat, i) => (
          <div key={i} className="bg-white border border-gray-200/80 p-6 rounded-2xl shadow-xs text-center">
            <span className="block text-2xl sm:text-3xl font-extrabold text-green-600">{stat.value}</span>
            <span className="block text-xs font-bold text-gray-900 mt-1">{stat.label}</span>
            <span className="block text-[10px] text-gray-500 mt-0.5">{stat.desc}</span>
          </div>
        ))}
      </div>

      {/* 3. Open Volunteer Roles */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
              Featured Volunteering Tracks
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              Select an operational domain that matches your passion and background
            </p>
          </div>
          <a
            href="#enlistForm"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 hover:text-green-800 self-start sm:self-auto"
          >
            Apply for a Role
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableRoles.map((r, i) => (
            <div
              key={i}
              className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs hover:border-green-300 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{r.icon}</span>
                  <span className="px-2.5 py-0.5 bg-green-50 text-green-800 text-[10px] font-bold rounded-full uppercase tracking-wider border border-green-200">
                    {r.badge}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{r.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed font-medium mt-1.5">
                    {r.desc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRole(r.title);
                  document.getElementById("enlistForm")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full py-2.5 bg-green-50 hover:bg-green-100/80 text-green-800 border border-green-200 text-xs font-bold rounded-xl transition-colors text-center"
              >
                Apply for this Track
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Active Volunteer Roster */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
              Featured Community Volunteers
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              Recognizing the tireless individuals serving on the frontlines
            </p>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {volunteers.length} Active Profiles
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs text-gray-500">Loading volunteer roster...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {volunteers.map((vol) => (
              <div
                key={vol.id}
                className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs hover:border-green-300 transition-all space-y-4"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={vol.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(vol.name)}`}
                    alt={vol.name}
                    className="w-12 h-12 rounded-full border border-green-200 shadow-2xs flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-gray-900 truncate">{vol.name}</h3>
                    <div className="text-[11px] font-semibold text-green-700 truncate">{vol.role}</div>
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5">
                      <MapPin className="h-3 w-3 text-gray-400" />
                      <span>{vol.location || "Regional Station"}</span>
                    </div>
                  </div>
                </div>

                {vol.message && (
                  <p className="text-xs text-gray-600 italic bg-gray-50/80 p-3 rounded-xl border border-gray-100 font-medium">
                    "{vol.message}"
                  </p>
                )}

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1 font-semibold text-gray-500">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    {vol.hours_contributed > 0 ? `${vol.hours_contributed} hrs contributed` : "Newly Enlisted"}
                  </span>
                  <span className="px-2 py-0.5 bg-green-50 text-green-700 font-bold rounded-full text-[10px] border border-green-200">
                    {vol.status === "active" ? "Verified Active" : "Enrolled"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Volunteer Enlistment Form */}
      <div id="enlistForm" className="max-w-2xl mx-auto space-y-6 pt-4">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Enlist as an EcoHeart Volunteer
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium">
            Fill in your details below to join our volunteer roster. We provide pre-deployment training and verified service hour certificates.
          </p>
        </div>

        <div className="bg-white border border-gray-200/80 shadow-xs rounded-2xl p-6 sm:p-8">
          
          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-xs text-green-800 font-semibold flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-green-900">Application Received!</p>
                <p className="mt-0.5">{successMessage}</p>
                <p className="mt-1 text-[11px] text-green-700">Your profile has been listed on the volunteer community board below.</p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex items-start gap-2">
              <span className="font-bold text-sm leading-none">⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Yamini Reddy"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm font-semibold p-3.5 bg-white border border-gray-300 rounded-xl focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-800 transition-colors shadow-2xs"
                required
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Gmail / Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="e.g. yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm font-semibold p-3.5 bg-white border border-gray-300 rounded-xl focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-800 transition-colors shadow-2xs"
                required
              />
            </div>

            {/* Phone & Location Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-sm font-semibold p-3.5 bg-white border border-gray-300 rounded-xl focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-800 transition-colors shadow-2xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  City / Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hyderabad / Austin"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-sm font-semibold p-3.5 bg-white border border-gray-300 rounded-xl focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-800 transition-colors shadow-2xs"
                />
              </div>
            </div>

            {/* Preferred Track / Role */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Preferred Volunteer Track <span className="text-red-500">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full text-sm font-semibold p-3.5 bg-white border border-gray-300 rounded-xl focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-800 transition-colors shadow-2xs"
              >
                {availableRoles.map((r) => (
                  <option key={r.title} value={r.title}>
                    {r.icon} {r.title} ({r.badge})
                  </option>
                ))}
              </select>
            </div>

            {/* Statement / Message */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Why do you want to volunteer? (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Share your background, skills, or why you want to make an impact with EcoHeart..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full text-sm font-medium p-3.5 bg-white border border-gray-300 rounded-xl focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 text-gray-800 transition-colors shadow-2xs"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-full font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
              >
                {submitting ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <HeartHandshake className="h-4 w-4" />
                    Submit Volunteer Application
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500 font-medium text-center pt-2">
              <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
              <span>Certified NGO program • Service hours authenticated</span>
            </div>

          </form>
        </div>
      </div>

    </div>
  );
};

export default Volunteers;
