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
  CalendarPlus,
  ArrowRight,
  ShieldCheck,
  Filter,
  Check,
  ChevronRight,
  Sparkles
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
          `Appointment ${cancellingBooking.booking_reference} has been cancelled in PostgreSQL. The time slot is now available again for booking.`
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

  // Status counts
  const totalCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;

  // Filtered List
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (searchRef.trim()) {
      const q = searchRef.toLowerCase();
      return (
        b.booking_reference.toLowerCase().includes(q) ||
        b.service_name.toLowerCase().includes(q) ||
        b.provider_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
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

  const getGoogleCalendarUrl = (booking) => {
    const title = encodeURIComponent(`AuraCare Studio: ${booking.service_name}`);
    const details = encodeURIComponent(
      `Appointment Reference: ${booking.booking_reference}\nPractitioner: ${booking.provider_name}\nPrice: $${booking.service_price}`
    );
    const dateFormatted = booking.appointment_date.substring(0, 10).replace(/-/g, '');
    const startTimeClean = booking.start_time.replace(/:/g, '').substring(0, 4);
    const endTimeClean = booking.end_time.replace(/:/g, '').substring(0, 4);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dateFormatted}T${startTimeClean}00/${dateFormatted}T${endTimeClean}00`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Client Self-Service Portal</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Appointments</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Review your confirmed appointments, access past history, or release slots via one-click cancellation.
          </p>
        </div>

        <Link
          to="/book"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-5 py-2.5 rounded-2xl shadow-xs transition-colors text-xs self-start sm:self-auto"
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

      {/* Search, Filter & Quick Demo Switchers */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Customer Email Lookup */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Customer Email Lookup
            </label>
            <input
              type="email"
              placeholder="e.g. alex.morgan@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
            />
          </div>

          {/* Search Reference */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Search by Reference or Treatment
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

          {/* Quick Demo Customer Switcher */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Quick Demo Accounts
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Alex Morgan', email: 'alex.morgan@example.com' },
                { label: 'Jordan Reed', email: 'jordan.reed@example.com' },
                { label: 'Taylor Swift', email: 'taylor.swift@example.com' },
                { label: 'All Clients', email: '' },
              ].map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setCustomerEmail(c.email)}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all ${
                    customerEmail === c.email
                      ? 'bg-brand-600 text-white border-brand-600 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: 'All', count: totalCount },
              { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
              { id: 'completed', label: 'Completed', count: completedCount },
              { id: 'cancelled', label: 'Cancelled', count: cancelledCount },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  statusFilter === st.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                <span>{st.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    statusFilter === st.id ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {st.count}
                </span>
              </button>
            ))}
          </div>

          <button
            onClick={fetchBookings}
            className="text-xs font-semibold text-slate-500 hover:text-brand-600 flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        </div>
      </div>

      {/* Bookings List Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 animate-pulse h-36"></div>
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="No appointments found"
          description={
            customerEmail
              ? `No bookings recorded under "${customerEmail}". Schedule a service right now to test!`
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
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                {/* Left Details */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 border border-brand-200">
                      {b.booking_reference}
                    </span>
                    {getStatusBadge(b.status)}
                    <span className="text-xs text-slate-400">
                      Booked on {new Date(b.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">
                        Treatment & Duration
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm">{b.service_name}</h3>
                      <p className="text-xs text-slate-500">
                        {b.service_duration} mins • ${parseFloat(b.service_price).toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">
                        Practitioner
                      </span>
                      <p className="font-bold text-slate-900 text-sm">{b.provider_name}</p>
                      <p className="text-xs text-slate-500">{b.provider_specialization}</p>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">
                        Scheduled Slot
                      </span>
                      <p className="font-bold text-brand-700 text-sm">
                        {b.appointment_date?.substring(0, 10)}
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        {b.formatted_start_time} – {b.formatted_end_time}
                      </p>
                    </div>
                  </div>

                  {/* Customer details & Notes */}
                  <div className="pt-2 text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100">
                    <span>Client: <strong className="text-slate-900">{b.customer_name}</strong></span>
                    <span>Email: <strong className="text-slate-900">{b.customer_email}</strong></span>
                    <span>Phone: <strong className="text-slate-900">{b.customer_phone}</strong></span>
                    {b.notes && <span className="italic text-slate-400">Note: "{b.notes}"</span>}
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="shrink-0 flex sm:flex-col items-center justify-end gap-2 border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-6">
                  {isConfirmed ? (
                    <>
                      <a
                        href={getGoogleCalendarUrl(b)}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                      >
                        <CalendarPlus className="w-3.5 h-3.5 text-brand-600" />
                        <span>Add to Calendar</span>
                      </a>

                      <button
                        onClick={() => setCancellingBooking(b)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Appointment</span>
                      </button>
                    </>
                  ) : b.status === 'cancelled' ? (
                    <div className="text-center sm:text-right space-y-1">
                      <span className="text-xs text-slate-400 italic block">Slot Released</span>
                      <Link
                        to={`/book?service_id=${b.service_id}&provider_id=${b.provider_id}`}
                        className="text-xs font-bold text-brand-600 hover:text-brand-800"
                      >
                        Re-book Slot →
                      </Link>
                    </div>
                  ) : (
                    <div className="text-center sm:text-right space-y-1">
                      <span className="text-xs text-emerald-600 font-bold block flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Session Completed
                      </span>
                      <Link
                        to={`/book?service_id=${b.service_id}&provider_id=${b.provider_id}`}
                        className="text-xs font-bold text-brand-600 hover:text-brand-800"
                      >
                        Book Again →
                      </Link>
                    </div>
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
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-sm">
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
              placeholder="e.g. Schedule change, personal conflict..."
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
              {isCancelling ? 'Cancelling in DB...' : 'Yes, Cancel Appointment'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
