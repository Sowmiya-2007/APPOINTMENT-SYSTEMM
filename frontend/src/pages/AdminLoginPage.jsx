import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Calendar,
  BarChart3,
  Users,
  Settings,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogin, isAuthenticated, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        const fromPath = location.state?.from?.pathname;
        navigate(
          fromPath && fromPath.startsWith('/admin') && fromPath !== '/admin/login'
            ? fromPath
            : '/admin/dashboard',
          { replace: true }
        );
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, location.state, navigate]);

  const validate = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      errors.email = 'Administrator email is required.';
    } else if (!emailRegex.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      setServerError('');
      await adminLogin(email.trim(), password);
      const fromPath = location.state?.from?.pathname;
      navigate(
        fromPath && fromPath.startsWith('/admin') && fromPath !== '/admin/login'
          ? fromPath
          : '/admin/dashboard',
        { replace: true }
      );
    } catch (err) {
      setServerError(err.message || 'Administrator authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-800/40 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Executive Admin Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight block">AuraCare Admin</span>
                <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">
                  Restricted Operations Console
                </span>
              </div>
            </Link>

            <div className="space-y-3 pt-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[11px] font-bold text-indigo-200 uppercase tracking-wider">
                <Lock className="w-3 h-3" />
                Administrator Role Required
              </span>
              <h2 className="text-2xl sm:text-3xl font-black leading-tight tracking-tight">
                Studio Management &amp; Operations Portal
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Sign in with your administrator credentials to manage studio appointments, customers, services, providers, and schedules.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-8 mt-8 border-t border-white/10 relative z-10 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Real-time appointment KPIs &amp; booking status control</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Registered customer directory &amp; history oversight</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Service catalog, specialists &amp; weekly schedules</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
          <div className="space-y-1.5 mb-6">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-indigo-600">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Authentication</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Admin Portal Login
            </h1>
            <p className="text-sm text-slate-500">
              Only authorized administrator accounts can access this portal.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium flex items-start gap-2.5 animate-fade-in"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="block">{serverError}</span>
                {serverError.toLowerCase().includes('customer') && (
                  <Link
                    to="/customer/login"
                    className="inline-block text-xs font-bold text-brand-700 underline"
                  >
                    Go to Customer Login →
                  </Link>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Administrator Email <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                    if (serverError) setServerError('');
                  }}
                  placeholder="admin@auracare.demo"
                  autoComplete="email"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                    fieldErrors.email
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                      : 'border-slate-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600'
                  }`}
                />
              </div>
              {fieldErrors.email && <p className="text-xs text-rose-600 font-medium">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                    if (serverError) setServerError('');
                  }}
                  placeholder="Enter administrator password"
                  autoComplete="current-password"
                  className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                    fieldErrors.password
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                      : 'border-slate-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-xs text-rose-600 font-medium">{fieldErrors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition-all text-sm"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Admin Credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sign In to Admin Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <Link
              to="/customer/login"
              className="inline-flex items-center gap-1.5 font-bold text-brand-600 hover:text-brand-700"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Are you a client? Customer Login →</span>
            </Link>

            <Link to="/" className="font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
