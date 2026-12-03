import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, Phone, MapPin, Clock, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-lg">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">AuraCare</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Premium full-stack appointment booking system. Experience real-time availability, instant confirmations, and effortless scheduling with professional specialists.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                PostgreSQL Backed
              </span>
              <span>•</span>
              <span>ACID Safe</span>
              <span>•</span>
              <span>Zero Overlaps</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/services" className="text-slate-400 hover:text-white transition-colors">All Services</Link>
              </li>
              <li>
                <Link to="/book" className="text-slate-400 hover:text-white transition-colors">Book Appointment</Link>
              </li>
              <li>
                <Link to="/customer/dashboard" className="text-slate-400 hover:text-white transition-colors">My Appointments</Link>
              </li>
              <li>
                <Link to="/customer/login" className="text-slate-400 hover:text-white transition-colors">Customer Login</Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-slate-400 hover:text-white transition-colors">Admin Login</Link>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Operating Hours</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-400" />
                <span>Mon – Fri: 09:00 AM – 06:00 PM</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-400" />
                <span>Saturday: 10:00 AM – 04:00 PM</span>
              </li>
              <li className="flex items-center gap-2 text-slate-500">
                <Clock className="w-4 h-4" />
                <span>Sunday: Closed (Private Bookings)</span>
              </li>
            </ul>
          </div>

          {/* Fictional Contact Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Contact & Demo</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                <span>100 Innovation Plaza, Suite 400, Tech City</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                <span>+1 (555) 234-BOOK (2665)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span>support@auracare-demo.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} AuraCare Studio. Full-Stack Appointment Booking Platform.</p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-4 h-4 text-brand-400" /> PostgreSQL & Express REST API
            </span>
            <span>All rights reserved</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
