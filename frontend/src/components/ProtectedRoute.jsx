import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRole = null, requireAdmin = false }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  const targetRole = allowedRole || (requireAdmin ? 'ADMIN' : null);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <RefreshCw className="w-7 h-7 animate-spin text-brand-600" />
        <p className="text-sm font-semibold">Verifying your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const loginPath = targetRole === 'ADMIN' ? '/admin/login' : '/customer/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (targetRole && user?.role !== targetRole) {
    const isTargetingAdmin = targetRole === 'ADMIN';
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900">
              {isTargetingAdmin ? 'Administrator Access Required' : 'Customer Portal Only'}
            </h2>
            <p className="text-sm text-slate-600">
              You are currently signed in as <span className="font-semibold text-slate-900">{user?.email}</span> ({user?.role}).{' '}
              {isTargetingAdmin
                ? 'Customer accounts cannot access the Admin Dashboard.'
                : 'Administrator accounts use the Admin Operations Dashboard instead of customer-only pages.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-colors"
            >
              {user?.role === 'ADMIN' ? 'Go to Admin Dashboard' : 'Go to Customer Dashboard'}
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
