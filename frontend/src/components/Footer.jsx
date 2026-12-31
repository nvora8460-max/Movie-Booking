import React from "react";
import { Link } from "react-router-dom";
import { Film, ShieldCheck, Clock, Award, Sparkles, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#06080c] text-slate-400">
      {/* Experience badges bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-white/5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">IMAX Laser 4K</h4>
              <p className="text-[11px] text-slate-400">Unmatched clarity & scale</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Dolby Atmos</h4>
              <p className="text-[11px] text-slate-400">360-degree spatial sound</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Instant E-Tickets</h4>
              <p className="text-[11px] text-slate-400">Scan QR directly at entrance</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">100% Secure</h4>
              <p className="text-[11px] text-slate-400">Instant booking & easy refund</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-black font-black">
                <Film className="w-5 h-5" />
              </div>
              <span className="text-xl font-black text-white">
                CINE<span className="text-amber-400">SPHERE</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              The premier destination for cinema lovers. Experience Hollywood & international blockbusters in ultra-luxury theaters with IMAX, Dolby Atmos, and plush VIP recliners.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Explore Cinema
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors">
                  Now Showing
                </Link>
              </li>
              <li>
                <Link to="/?filter=releaseSoon" className="hover:text-amber-400 transition-colors">
                  Upcoming Releases
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-amber-400 transition-colors">
                  My Booked Tickets
                </Link>
              </li>
              <li>
                <span className="text-slate-500 cursor-not-allowed">Gift Cards & Vouchers (Coming Soon)</span>
              </li>
            </ul>
          </div>

          {/* Theater Formats */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Theater Experiences
            </h5>
            <ul className="space-y-2 text-xs">
              <li className="hover:text-white transition-colors">IMAX with Laser</li>
              <li className="hover:text-white transition-colors">Dolby Cinema & Atmos</li>
              <li className="hover:text-white transition-colors">VIP Gold Lounge Recliners</li>
              <li className="hover:text-white transition-colors">4DX Motion & Effects</li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Need Help?
            </h5>
            <p className="text-xs text-slate-400 mb-2">
              Have questions about your booking, refunds, or showtimes?
            </p>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1 text-xs">
              <p className="text-white font-medium">Customer Support Concierge</p>
              <p className="text-amber-400">support@cinesphere.com</p>
              <p className="text-slate-400">+1 (800) 555-CINE (9 AM - 11 PM)</p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} CineSphere Cinema Entertainment Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for movie lovers
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
