import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Film, Ticket, User, LogOut, ShieldCheck, Search, Menu, X, Sparkles } from "lucide-react";

const Navbar = ({ onSearch }) => {
  const { user, isAuthenticated, isAdmin, openAuthModal, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    } else {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 bg-[#090b10]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-all">
              <Film className="w-5 h-5 text-black" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
                CINE<span className="text-amber-400">SPHERE</span>
              </span>
              <span className="block text-[10px] tracking-widest uppercase font-semibold text-amber-500/80 -mt-1">
                IMAX & LUXURY CINEMA
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`text-sm font-semibold transition-colors ${
                location.pathname === "/"
                  ? "text-amber-400"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Movies
            </Link>
            <Link
              to="/?filter=releaseSoon"
              className="text-sm font-semibold text-slate-300 hover:text-amber-400 transition-colors"
            >
              Upcoming
            </Link>
            <Link
              to="/my-bookings"
              className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                location.pathname === "/my-bookings"
                  ? "text-amber-400"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Ticket className="w-4 h-4 text-amber-500" />
              My Tickets
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full border transition-all ${
                  location.pathname === "/admin"
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/50"
                    : "bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10"
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                Admin
              </Link>
            )}
          </nav>

          {/* Search & User Actions */}
          <div className="hidden lg:flex items-center gap-4">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search movies, genres..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-56 pl-10 pr-4 py-2 rounded-full bg-slate-900/80 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:w-64 transition-all"
              />
            </form>

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 p-1.5 pr-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center font-bold text-black text-xs">
                    {(user?.fullName || user?.name || "U")[0].toUpperCase()}
                  </div>
                  <div className="max-w-[120px] truncate">
                    <span className="block text-xs font-bold text-white truncate">
                      {user?.fullName || user?.name || "Movie Lover"}
                    </span>
                    <span className="block text-[10px] text-amber-400 uppercase font-semibold">
                      {user?.role || "Member"}
                    </span>
                  </div>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 p-2 rounded-2xl glass-panel shadow-2xl border border-white/10 text-white animate-in fade-in slide-in-from-top-2">
                    <div className="px-3 py-2 border-b border-white/10">
                      <p className="text-xs font-bold text-white truncate">{user?.fullName}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/my-bookings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                      >
                        <Ticket className="w-4 h-4 text-amber-400" />
                        My Bookings & Tickets
                      </Link>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          Cinema Management
                        </Link>
                      )}
                    </div>

                    <div className="pt-1 border-t border-white/10">
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-3">
            {!isAuthenticated ? (
              <button
                onClick={() => openAuthModal("login")}
                className="px-3.5 py-1.5 rounded-full bg-amber-500 text-black font-bold text-xs"
              >
                Sign In
              </button>
            ) : (
              <Link to="/my-bookings" className="p-2 text-amber-400">
                <Ticket className="w-5 h-5" />
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10 space-y-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              Movies
            </Link>
            <Link
              to="/?filter=releaseSoon"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              Upcoming Movies
            </Link>
            <Link
              to="/my-bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              My Bookings
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-amber-400 hover:bg-white/10"
              >
                Admin Panel
              </Link>
            )}
            {isAuthenticated && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-white/10"
              >
                Sign Out
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
