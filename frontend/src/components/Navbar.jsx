import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  UserCheck,
  Menu,
  X,
  PlusCircle,
  Sparkles,
  LayoutDashboard,
  Layers,
  ShieldCheck,
  LogIn,
  LogOut,
  User,
  Clock,
  Scissors,
  Users,
  CalendarCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, isCustomer, logout } = useAuth();

  const currentTab = new URLSearchParams(location.search).get('tab') || 'overview';

  const adminNavLinks = [
    { name: 'Dashboard', path: '/admin/dashboard?tab=overview', tab: 'overview', icon: LayoutDashboard },
    { name: 'Appointments', path: '/admin/dashboard?tab=bookings', tab: 'bookings', icon: CalendarCheck },
    { name: 'Customers', path: '/admin/dashboard?tab=customers', tab: 'customers', icon: UserCheck },
    { name: 'Services', path: '/admin/dashboard?tab=services', tab: 'services', icon: Scissors },
    { name: 'Providers', path: '/admin/dashboard?tab=providers', tab: 'providers', icon: Users },
    { name: 'Availability', path: '/admin/dashboard?tab=availability', tab: 'availability', icon: Clock },
  ];

  const customerNavLinks = [
    { name: 'Home', path: '/', icon: Sparkles },
    { name: 'Services', path: '/services', icon: Layers },
    { name: 'Book Appointment', path: '/book', icon: PlusCircle },
    { name: 'My Appointments', path: '/customer/dashboard', icon: CalendarCheck },
    { name: 'My Profile', path: '/customer/profile', icon: User },
  ];

  const guestNavLinks = [
    { name: 'Home', path: '/', icon: Sparkles },
    { name: 'Services', path: '/services', icon: Layers },
    { name: 'Book Appointment', path: '/book', icon: PlusCircle },
  ];

  const navLinks = isAdmin ? adminNavLinks : isCustomer ? customerNavLinks : guestNavLinks;

  const isActive = (link) => {
    if (isAdmin && link.tab) {
      return location.pathname.startsWith('/admin') && currentTab === link.tab;
    }
    if (link.path === '/' && location.pathname !== '/') return false;
    if (link.path === '/customer/dashboard' && location.pathname === '/my-bookings') return true;
    return location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));
  };

  const handleLogout = async () => {
    const wasAdmin = isAdmin;
    await logout();
    setMobileMenuOpen(false);
    navigate(wasAdmin ? '/admin/login' : '/customer/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all">
      {/* Top micro-banner */}
      <div className="bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 font-medium hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Studio Open Today
            </span>
            <span className="text-slate-500">•</span>
            <span>09:00 AM – 06:00 PM Local Time</span>
            <span className="text-slate-500">•</span>
            <span>6 Certified Specialists On Duty</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
              Role-Based Access Secured
            </span>
            <span>•</span>
            {isAuthenticated ? (
              <span className="text-brand-300 font-semibold">
                {user?.name} ({user?.role})
              </span>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link to="/customer/login" className="hover:text-white transition-colors font-semibold">
                  Customer Login
                </Link>
                <span className="text-slate-600">|</span>
                <Link to="/admin/login" className="hover:text-white transition-colors font-semibold">
                  Admin Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Logo */}
          <Link to={isAdmin ? '/admin/dashboard' : '/'} className="flex items-center gap-3 group shrink-0">
            <div
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-300 ${
                isAdmin
                  ? 'bg-gradient-to-tr from-slate-900 to-indigo-700 shadow-slate-500/20'
                  : 'bg-gradient-to-tr from-brand-600 via-indigo-600 to-indigo-500 shadow-brand-500/25'
              }`}
            >
              {isAdmin ? <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" /> : <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 font-sans">
                  AuraCare
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isAdmin
                      ? 'bg-slate-900 text-white border-slate-800'
                      : 'bg-brand-50 text-brand-700 border-brand-200/80'
                  }`}
                >
                  {isAdmin ? 'ADMIN' : 'STUDIO'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium -mt-1 hidden sm:block">
                {isAdmin ? 'Operations Management' : 'Professional Appointment System'}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
            {navLinks.map((link) => {
              const active = isActive(link);
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-brand-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Auth & Action Controls */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/customer/profile'}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-800 text-xs font-semibold transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center text-[11px] font-bold">
                    {user?.name?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                  </div>
                  <span className="max-w-[110px] truncate">{user?.name}</span>
                  <span
                    className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md ${
                      isAdmin ? 'bg-slate-900 text-white' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {user?.role}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-800 px-3 py-2.5 rounded-xl border border-rose-200/80 hover:bg-rose-50 transition-all"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/customer/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-brand-700 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/50 transition-all shadow-2xs whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 text-brand-600" />
                  <span>Customer Login</span>
                </Link>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 px-3.5 py-2.5 rounded-xl transition-all shadow-2xs whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-300" />
                  <span>Admin Login</span>
                </Link>
              </>
            )}

            {!isAdmin && (
              <Link
                to="/book"
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-brand-500/20 transition-all whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Book Now</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-200 bg-white/98 backdrop-blur-lg px-4 pt-3 pb-6 space-y-2 animate-fade-in shadow-xl">
          {isAuthenticated && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl mb-3 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-slate-900 block">{user?.name}</span>
                <span className="text-slate-500">{user?.email}</span>
              </div>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  isAdmin ? 'bg-slate-900 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {user?.role}
              </span>
            </div>
          )}

          {navLinks.map((link) => {
            const active = isActive(link);
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-brand-600 text-white font-bold shadow-xs'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold py-3 px-4 rounded-xl text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/customer/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 bg-brand-50 text-brand-700 border border-brand-200 font-bold py-3 px-3 rounded-xl text-xs"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Customer Login</span>
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 bg-slate-900 text-white font-bold py-3 px-3 rounded-xl text-xs"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Login</span>
                </Link>
              </div>
            )}

            {!isAdmin && (
              <Link
                to="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white font-bold py-3.5 px-4 rounded-xl shadow-md text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Book Appointment</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
