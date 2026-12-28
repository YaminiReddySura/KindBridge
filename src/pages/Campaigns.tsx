import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { Search, Filter, Calendar, Target, ChevronRight, Sparkles, HeartHandshake } from "lucide-react";

export const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("active");

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [campRes, catRes] = await Promise.all([
        api.campaigns.getAll({
          category: selectedCategory,
          search: search,
          status: selectedStatus === "all" ? undefined : selectedStatus,
        }),
        api.campaigns.getCategories(),
      ]);
      setCampaigns(campRes.campaigns);
      setCategories(catRes.categories);
    } catch (err: any) {
      setError(err.message || "Failed to load active fundraising campaigns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce or load straight on filter click
    loadData();
  }, [selectedCategory, selectedStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-gray-200">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Support an <span className="text-green-600">Active Campaign</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Browse our list of verified, fully auditable humanitarian relief funds
          </p>
        </div>

        {/* Floating Search Bar */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80 flex gap-2">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campaigns..."
              className="w-full text-xs pl-10 pr-4 py-2.5 bg-white border border-gray-200 focus:border-green-600 rounded-full focus:outline-none focus:ring-2 focus:ring-green-600/20 transition-all font-medium text-gray-900 shadow-xs"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-full shadow-xs transition-colors shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Categories & Status Filters Panel */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 items-center">
          <Filter className="h-4 w-4 text-green-600 mr-1 shrink-0" />
          <button
            onClick={() => setSelectedCategory("")}
            className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all duration-150 ${
              selectedCategory === ""
                ? "bg-green-600 text-white shadow-xs"
                : "bg-white border border-gray-200 hover:bg-green-50/50 hover:border-green-200 text-gray-700"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all duration-150 ${
                selectedCategory === String(cat.id)
                  ? "bg-green-600 text-white shadow-xs"
                  : "bg-white border border-gray-200 hover:bg-green-50/50 hover:border-green-200 text-gray-700"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Status Filter Toggle */}
        <div className="bg-white border border-gray-200 p-1 rounded-full flex gap-1 shadow-xs shrink-0">
          {[
            { label: "Active Funds", value: "active" },
            { label: "Completed", value: "completed" },
            { label: "All Campaigns", value: "all" },
          ].map((statusTab) => (
            <button
              key={statusTab.value}
              onClick={() => setSelectedStatus(statusTab.value)}
              className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all ${
                selectedStatus === statusTab.value
                  ? "bg-green-50 text-green-800 border border-green-200/70"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {statusTab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Campaign Grid */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="inline-block w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-xs text-gray-500 font-mono">Loading active campaigns database...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-center max-w-lg mx-auto">
          <p className="text-xs text-red-700 font-bold">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-full text-xs font-semibold hover:bg-green-700"
          >
            Retry Loading
          </button>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="py-20 text-center bg-white border border-dashed border-gray-200 rounded-2xl max-w-xl mx-auto space-y-3">
          <HeartHandshake className="h-10 w-10 text-gray-400 mx-auto" />
          <h3 className="font-bold text-gray-800 text-sm">No Campaigns Match</h3>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            We couldn't find any projects matching your parameters. Try selecting a different category or status pill.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("");
              setSelectedStatus("active");
              setSearch("");
            }}
            className="text-xs font-bold text-green-700 hover:text-green-800 bg-green-50 border border-green-200 px-4 py-2 rounded-full"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((camp) => {
            const percentage = Math.min(100, Math.round((camp.raised_amount / camp.goal_amount) * 100));
            const isCompleted = camp.status === "completed" || percentage >= 100;

            return (
              <div
                key={camp.id}
                className="group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-green-300 transition-all duration-200 flex flex-col justify-between"
              >
                {/* Visual Banner */}
                <div className="h-48 overflow-hidden relative bg-gray-100">
                  <img
                    src={camp.image_url}
                    alt={camp.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 px-3 py-1 rounded-full text-[10px] font-bold text-green-700 tracking-wider uppercase shadow-xs">
                    {camp.category_name}
                  </div>
                  {isCompleted && (
                    <div className="absolute top-3 right-3 bg-green-600 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-xs flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 fill-white" /> Goal Reached!
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col flex-grow justify-between">
                  {/* Title and Short description */}
                  <div className="space-y-2">
                    <h3 className="font-bold text-base text-gray-900 tracking-tight leading-snug group-hover:text-green-700 transition-colors duration-150 line-clamp-2">
                      {camp.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed font-medium">
                      {camp.description}
                    </p>
                  </div>

                  {/* Funding stats and Progress */}
                  <div className="space-y-3.5 pt-4 border-t border-gray-100">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-end text-xs font-semibold">
                        <div>
                          <span className="block text-[10px] text-gray-500 uppercase font-medium">Raised</span>
                          <span className="font-extrabold text-green-700 text-sm">${camp.raised_amount.toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] text-gray-500 uppercase font-medium">Target</span>
                          <span className="font-bold text-gray-800 text-sm">${camp.goal_amount.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Primary Green Progress Bar */}
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-600 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase">
                        <span>{percentage}% Complete</span>
                        {isCompleted && <span className="text-green-700">Funded</span>}
                      </div>
                    </div>

                    {/* Meta data and Link CTA */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                        <Calendar className="h-3.5 w-3.5 text-green-600" />
                        <span className="text-[11px] font-mono">{camp.deadline}</span>
                      </div>

                      <Link
                        to={`/campaigns/${camp.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-green-700 group-hover:text-green-800 hover:underline"
                      >
                        Details & Support
                        <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
export default Campaigns;
