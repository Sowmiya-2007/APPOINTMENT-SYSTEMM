import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  Scissors,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  RefreshCw,
  PlusCircle,
  Tag,
  ArrowRight,
  ShieldCheck,
  Filter
} from 'lucide-react';
import bookingApi from '../services/api';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

export default function MyBookingsPage() {
  const [searchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [customerEmail, setCustomerEmail] = useState(
    searchParams.get('email') || 'alex.morgan@example.com'
  );
  const [searchRef, setSearchRef] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Cancel Modal State
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (customerEmail.trim()) {
        params.customer_email = customerEmail.trim();
      }
      if (searchRef.trim()) {
        params.booking_reference = searchRef.trim();
      }

      const res = await bookingApi.getBookings(params);
      if (res.success) {
        setBookings(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [customerEmail]);

  // Handle Cancellation
  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    try {
      setIsCancelling(true);
      const res = await bookingApi.cancelBooking(cancellingBooking.id, cancelReason);
      if (res.success) {
        setActionSuccessMessage(
          `Appointment ${cancellingBooking.booking_reference} was cancelled successfully. The time slot is now available again for booking.`
        );
        setCancellingBooking(null);
        setCancelReason('');
        await fetchBookings();
      }
    } catch (err) {
      alert(`Failed to cancel booking: ${err.message}`);
    } finally {
      setIsCancelling(false);
    }
  };

  // Filter list
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (searchRef.trim()) {
      return (
        b.booking_reference.toLowerCase().includes(searchRef.toLowerCase()) ||
        b.service_name.toLowerCase().includes(searchRef.toLowerCase()) ||
        b.provider_name.toLowerCase().includes(searchRef.toLowerCase())
      );
    }
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Confirmed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            Cancelled
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            Completed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Appointments</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            View, track, or cancel your scheduled studio appointments.
          </p>
        </div>

        <Link
          to="/book"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-xs transition-colors text-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Book New Appointment</span>
        </Link>
      </div>

      {/* Success Notification Banner */}
      {actionSuccessMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between animate-fade-in shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button
            onClick={() => setActionSuccessMessage('')}
            className="text-xs font-bold uppercase text-emerald-700 hover:text-emerald-900 ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Customer Email Lookup */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Customer Email Lookup
            </label>
            <div className="relative">
              <input
                type="email"
                placeholder="Lookup by customer email..."
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
              />
            </div>
          </div>

          {/* Search Reference / Keyword */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Search by Reference or Service
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="e.g. APT-202611... or Haircut"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
              />
            </div>
          </div>

          {/* Quick Demo Switchers */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Quick Demo Accounts
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCustomerEmail('alex.morgan@example.com')}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                  customerEmail === 'alex.morgan@example.com'
                    ? 'bg-brand-50 border-brand-300 text-brand-700 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Alex Morgan
              </button>
              <button
                type="button"
                onClick={() => setCustomerEmail('jordan.reed@example.com')}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                  customerEmail === 'jordan.reed@example.com'
                    ? 'bg-brand-50 border-brand-300 text-brand-700 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Jordan Reed
              </button>
              <button
                type="button"
                onClick={() => setCustomerEmail('')}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                  customerEmail === ''
                    ? 'bg-brand-50 border-brand-300 text-brand-700 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Show All Clients
              </button>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Status:</span>
            {['all', 'confirmed', 'completed', 'cancelled'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={fetchBookings}
            className="text-xs font-medium text-slate-500 hover:text-brand-600 flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse h-32"></div>
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="No appointments found"
          description={
            customerEmail
              ? `No bookings found for email "${customerEmail}". You can schedule one right now.`
              : 'No appointments match the selected filters.'
          }
          icon={Calendar}
          actionText="Book an Appointment"
          onAction={() => window.location.assign('/book')}
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const isConfirmed = b.status === 'confirmed';
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Left Details */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
                      {b.booking_reference}
                    </span>
                    {getStatusBadge(b.status)}
                    <span className="text-xs text-slate-400">
                      Created on {new Date(b.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">Treatment & Duration</span>
                      <h3 className="font-bold text-slate-900 text-sm">{b.service_name}</h3>
                      <p className="text-xs text-slate-500">{b.service_duration} minutes session • ${parseFloat(b.service_price).toFixed(2)}</p>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 block font-medium">Specialist</span>
                      <p className="font-bold text-slate-900 text-sm">{b.provider_name}</p>
                      <p className="text-xs text-slate-500">{b.provider_specialization}</p>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 block font-medium">Scheduled Date & Time</span>
                      <p className="font-bold text-brand-600 text-sm">
                        {b.appointment_date?.substring(0, 10)}
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        {b.formatted_start_time} – {b.formatted_end_time}
                      </p>
                    </div>
                  </div>

                  {/* Customer info & Notes */}
                  <div className="pt-2 text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Client: <strong className="text-slate-800">{b.customer_name}</strong></span>
                    <span>Email: <strong className="text-slate-800">{b.customer_email}</strong></span>
                    <span>Phone: <strong className="text-slate-800">{b.customer_phone}</strong></span>
                    {b.notes && (
                      <span className="italic text-slate-400">Note: "{b.notes}"</span>
                    )}
                  </div>
                </div>

                {/* Right Action */}
                <div className="shrink-0 flex sm:flex-col items-center justify-end gap-2 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-6">
                  {isConfirmed ? (
                    <button
                      onClick={() => setCancellingBooking(b)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Appointment</span>
                    </button>
                  ) : b.status === 'cancelled' ? (
                    <span className="text-xs text-slate-400 italic">Slot Released</span>
                  ) : (
                    <span className="text-xs text-emerald-600 font-semibold">Service Finished</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal For Cancellation */}
      <Modal
        isOpen={!!cancellingBooking}
        onClose={() => setCancellingBooking(null)}
        title="Confirm Appointment Cancellation"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Are you sure you want to cancel this appointment?</p>
              <p className="text-xs text-amber-700 mt-1">
                Cancelling reference <strong className="font-mono">{cancellingBooking?.booking_reference}</strong> ({cancellingBooking?.service_name} on {cancellingBooking?.appointment_date?.substring(0, 10)}) will immediately release the time slot so other clients can book it.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Reason for Cancellation (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Schedule conflict, feeling unwell..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              onClick={() => setCancellingBooking(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Keep Appointment
            </button>
            <button
              disabled={isCancelling}
              onClick={handleConfirmCancel}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-xs"
            >
              {isCancelling ? 'Cancelling...' : 'Yes, Cancel Appointment'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
