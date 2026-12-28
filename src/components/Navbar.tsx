import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X, Heart, User, LogOut, LayoutDashboard, ShieldAlert } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    setShowDropdown(false);
    navigate("/");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Campaigns", path: "/campaigns" },
    { name: "Donation List", path: "/donations" },
    { name: "Volunteers", path: "/volunteers" },
    { name: "Donate", path: "/donate" },
    { name: "Verify Receipt", path: "/verify-receipt" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-md shadow-green-600/20 group-hover:bg-green-700 transition-colors duration-200">
              <div className="w-5 h-5 border-2 border-white rounded-full flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-extrabold text-lg sm:text-xl tracking-tight text-gray-900 leading-none">
                EcoHeart <span className="text-green-600">NGO</span>
              </span>
              <span className="block text-[9px] text-green-700 font-mono tracking-widest uppercase mt-0.5 font-bold">
                Empowering Communities
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1 sm:gap-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `font-sans font-semibold text-xs lg:text-sm transition-colors duration-150 py-1.5 px-3 rounded-full ${
                    isActive
                      ? "text-green-800 bg-green-50 font-bold border border-green-200/60"
                      : "text-gray-700 hover:text-green-700 hover:bg-gray-50"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* User Auth Section (Desktop) */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 p-1 px-3 bg-gray-50 border border-gray-200 rounded-full hover:bg-green-50 hover:border-green-200 transition-colors duration-200 focus:outline-none"
                >
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                    alt={user.name}
                    className="w-8 h-8 rounded-full border border-green-500 object-cover"
                  />
                  <div className="text-left">
                    <span className="block text-xs font-semibold text-gray-800 leading-tight">
                      {user.name.split(" ")[0]}
                    </span>
                    <span className="block text-[10px] text-green-700 font-medium uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </button>

                {showDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowDropdown(false)}
                    />
                    <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl z-20 py-2 animate-in fade-in slide-in-from-top-3 duration-200">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <span className="block text-xs font-bold text-gray-800 truncate">
                          {user.name}
                        </span>
                        <span className="block text-[10px] text-gray-500 truncate">
                          {user.email}
                        </span>
                      </div>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-green-50 hover:text-green-700"
                        >
                          <ShieldAlert className="h-4 w-4 text-green-600" />
                          Admin Panel
                        </Link>
                      )}

                      <Link
                        to="/dashboard"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-green-50 hover:text-green-700"
                      >
                        <LayoutDashboard className="h-4 w-4 text-gray-500" />
                        My Dashboard
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="font-sans font-semibold text-xs sm:text-sm text-green-700 hover:bg-green-50 px-4 py-2 rounded-full border border-green-600/30 transition-all duration-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="font-sans font-semibold text-xs sm:text-sm text-white bg-green-600 hover:bg-green-700 px-5 py-2 rounded-full shadow-sm shadow-green-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  Join Us
                </Link>
              </div>
            )}
          </div>

          {/* Hamburger Menu Icon (Mobile) */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-700 hover:text-green-600 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 animate-in slide-in-from-top-3 duration-200">
          <div className="px-3 pt-2 pb-3 space-y-1 border-b border-gray-100">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-xl text-sm font-semibold ${
                    isActive
                      ? "text-green-800 bg-green-50 font-bold border border-green-200/50"
                      : "text-gray-700 hover:text-green-600 hover:bg-gray-50"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* User Auth Section (Mobile) */}
          <div className="pt-3 pb-4 px-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-2 py-2">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                    alt={user.name}
                    className="w-10 h-10 rounded-full border-2 border-green-500 object-cover"
                  />
                  <div>
                    <span className="block text-sm font-bold text-gray-900">
                      {user.name}
                    </span>
                    <span className="block text-[10px] text-gray-500">
                      {user.email}
                    </span>
                  </div>
                </div>

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-green-50"
                  >
                    <ShieldAlert className="h-4 w-4 text-green-600" />
                    Admin Panel
                  </Link>
                )}

                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-green-50"
                >
                  <LayoutDashboard className="h-4 w-4 text-gray-500" />
                  My Dashboard
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center font-semibold text-sm text-green-700 hover:bg-green-50 border border-green-600/30 py-2.5 rounded-full transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center font-semibold text-sm text-white bg-green-600 hover:bg-green-700 py-2.5 rounded-full shadow-sm transition-colors"
                >
                  Join Us
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
