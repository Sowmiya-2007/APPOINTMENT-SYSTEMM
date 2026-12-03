import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Calendar,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  KeyRound,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import bookingApi from '../services/api';

export default function CustomerLoginPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { customerLogin, register, isAuthenticated, user } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot' | 'reset'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    resetToken: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setFieldErrors({});
    setServerError('');
    setSuccessMessage('');
  }, [initialMode]);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'CUSTOMER') {
        const fromPath = location.state?.from?.pathname;
        navigate(
          fromPath && !fromPath.startsWith('/admin') && fromPath !== '/customer/login' && fromPath !== '/login'
            ? fromPath
            : '/customer/dashboard',
          { replace: true }
        );
      } else {
        navigate('/admin/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, location.state, navigate]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
    setSuccessMessage('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'register') {
      if (!form.name.trim()) {
        errors.name = 'Full name is required.';
      } else if (form.name.trim().length < 2) {
        errors.name = 'Name must be at least 2 characters.';
      }

      if (form.phone.trim() && !/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/.test(form.phone.trim())) {
        errors.phone = 'Please enter a valid phone number.';
      }
    }

    if (mode === 'login' || mode === 'register' || mode === 'forgot') {
      if (!form.email.trim()) {
        errors.email = 'Email address is required.';
      } else if (!emailRegex.test(form.email.trim())) {
        errors.email = 'Please enter a valid email address.';
      }
    }

    if (mode === 'login' && !form.password) {
      errors.password = 'Password is required.';
    }

    if (mode === 'register' || mode === 'reset') {
      if (!form.password) {
        errors.password = 'Password is required.';
      } else if (form.password.length < 6) {
        errors.password = 'Password must be at least 6 characters long.';
      }

      if (form.password !== form.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    }

    if (mode === 'reset' && !form.resetToken.trim()) {
      errors.resetToken = 'Reset token is required.';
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
      setSuccessMessage('');

      if (mode === 'login') {
        await customerLogin(form.email.trim(), form.password);
        const fromPath = location.state?.from?.pathname;
        navigate(
          fromPath && !fromPath.startsWith('/admin') && fromPath !== '/customer/login' && fromPath !== '/login'
            ? fromPath
            : '/customer/dashboard',
          { replace: true }
        );
      } else if (mode === 'register') {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        });
        navigate('/customer/dashboard', { replace: true });
      } else if (mode === 'forgot') {
        const res = await bookingApi.forgotPassword(form.email.trim());
        setSuccessMessage(res.message || 'Password reset token generated.');
        if (res.demo_reset_token) {
          setForm((prev) => ({
            ...prev,
            resetToken: res.demo_reset_token,
            password: '',
            confirmPassword: '',
          }));
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const res = await bookingApi.resetPassword({
          token: form.resetToken.trim(),
          password: form.password,
        });
        setSuccessMessage(res.message || 'Password updated! Please sign in.');
        setForm((prev) => ({ ...prev, password: '', confirmPassword: '', resetToken: '' }));
        setMode('login');
      }
    } catch (err) {
      setServerError(err.message || 'Customer authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const titles = {
    login: {
      heading: 'Customer Portal Login',
      sub: 'Sign in to book appointments, check availability, and manage your reservations.',
    },
    register: {
      heading: 'Create Customer Account',
      sub: 'Register in seconds to schedule studio treatments and track your bookings.',
    },
    forgot: {
      heading: 'Reset Your Password',
      sub: 'Enter your registered email address to generate a password reset token.',
    },
    reset: {
      heading: 'Set a New Password',
      sub: 'Enter your reset token and choose a new secure password.',
    },
  };

  const activeTitle = titles[mode];

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-slate-50 via-brand-50/60 to-indigo-50/70 py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-brand-500/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Friendly Client Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-brand-600 via-indigo-600 to-indigo-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-brand-400/20 blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight block">AuraCare Client</span>
                <span className="text-[10px] text-brand-100 font-bold uppercase tracking-widest">
                  Personal Booking Portal
                </span>
              </div>
            </Link>

            <div className="space-y-3 pt-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold text-white">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Self-Service Appointments</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black leading-tight tracking-tight">
                Your Treatments, Scheduled Effortlessly
              </h2>
              <p className="text-brand-100 text-sm leading-relaxed">
                Explore available studio services, pick your favorite specialist, view upcoming reservations, and cancel anytime.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-8 mt-8 border-t border-white/15 relative z-10 text-xs text-brand-50">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>View real-time provider time slots</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Track booking history &amp; confirmation IDs</span>
            </div>
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Private, customer-scoped appointment access</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          {(mode === 'login' || mode === 'register') && (
            <div className="inline-flex p-1 bg-slate-100 rounded-2xl mb-7 self-start border border-slate-200/70">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'login'
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Customer Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          <div className="space-y-1.5 mb-6">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {activeTitle.heading}
            </h1>
            <p className="text-sm text-slate-500">{activeTitle.sub}</p>
          </div>

          {location.state?.from && mode === 'login' && !serverError && (
            <div className="mb-5 p-3.5 rounded-2xl bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-brand-600 shrink-0" />
              <span>Please sign in with your customer account to continue.</span>
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium flex items-start gap-2.5 animate-fade-in"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="block">{serverError}</span>
                {serverError.toLowerCase().includes('administrator') && (
                  <Link
                    to="/admin/login"
                    className="inline-block text-xs font-bold text-slate-900 underline"
                  >
                    Go to Admin Login →
                  </Link>
                )}
              </div>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium flex items-start gap-2.5 animate-fade-in"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="cust-name" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cust-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                      fieldErrors.name
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                        : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                    }`}
                  />
                </div>
                {fieldErrors.name && <p className="text-xs text-rose-600 font-medium">{fieldErrors.name}</p>}
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div className="space-y-1.5">
                <label htmlFor="cust-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cust-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                      fieldErrors.email
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                        : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                    }`}
                  />
                </div>
                {fieldErrors.email && <p className="text-xs text-rose-600 font-medium">{fieldErrors.email}</p>}
              </div>
            )}

            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="cust-phone" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cust-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555-234-5678"
                    autoComplete="tel"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                      fieldErrors.phone
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                        : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                    }`}
                  />
                </div>
                {fieldErrors.phone && <p className="text-xs text-rose-600 font-medium">{fieldErrors.phone}</p>}
              </div>
            )}

            {mode === 'reset' && (
              <div className="space-y-1.5">
                <label htmlFor="cust-token" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Reset Token <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cust-token"
                    type="text"
                    name="resetToken"
                    value={form.resetToken}
                    onChange={handleChange}
                    placeholder="Paste your reset token"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-mono focus:outline-hidden transition-all ${
                      fieldErrors.resetToken
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                        : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                    }`}
                  />
                </div>
                {fieldErrors.resetToken && <p className="text-xs text-rose-600 font-medium">{fieldErrors.resetToken}</p>}
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="cust-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {mode === 'reset' ? 'New Password' : 'Password'} <span className="text-rose-500">*</span>
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cust-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                      fieldErrors.password
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                        : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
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
            )}

            {(mode === 'register' || mode === 'reset') && (
              <div className="space-y-1.5">
                <label htmlFor="cust-confirm-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="cust-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm font-medium focus:outline-hidden transition-all ${
                      fieldErrors.confirmPassword
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                        : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-xs text-rose-600 font-medium">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 disabled:opacity-60 text-white font-bold py-3.5 px-6 rounded-xl shadow-md shadow-brand-500/20 transition-all text-sm"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'login'
                      ? 'Login to Customer Portal'
                      : mode === 'register'
                      ? 'Register'
                      : mode === 'forgot'
                      ? 'Request Reset Token'
                      : 'Update Password'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            {mode === 'login' ? (
              <span>
                New client?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-brand-600 hover:text-brand-700"
                >
                  Create an account
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Customer Sign In</span>
              </button>
            )}

            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-slate-900"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Admin Login →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
