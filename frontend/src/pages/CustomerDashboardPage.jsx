import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  RefreshCw,
  PlusCircle,
  CalendarPlus,
  Check,
  Sparkles,
  UserCheck,
  ArrowRight,
  User,
  FileText
} from 'lucide-react';
import bookingApi from '../services/api';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchRef, setSearchRef] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [viewingBooking, setViewingBooking] = useState(null);
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [apptsRes, srvRes] = await Promise.all([
        bookingApi.getCustomerAppointments(),
        bookingApi.getServices(true),
      ]);
      if (apptsRes.success) {
        setBookings(apptsRes.data || []);
      }
      if (srvRes.success) {
        setServices(srvRes.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load your appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    try {
      setIsCancelling(true);
      const res = await bookingApi.cancelCustomerAppointment(cancellingBooking.id, cancelReason);
      if (res.success) {
        setActionSuccessMessage(
          `Appointment ${cancellingBooking.booking_reference} has been cancelled. The time slot is now available again.`
        );
        setCancellingBooking(null);
        setCancelReason('');
        await fetchDashboardData();
      }
    } catch (err) {
      setError(`Failed to cancel booking: ${err.message}`);
    } finally {
      setIsCancelling(false);
    }
  };

  const totalCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;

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
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Confirmed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            Cancelled
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-brand-600/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold uppercase tracking-wider text-brand-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Customer Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {user?.name || 'Client'}!
          </h1>
          <p className="text-brand-100 text-sm max-w-xl">
            Manage your upcoming appointments, review past sessions, or schedule your next studio treatment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/customer/profile"
            className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold px-4 py-3 rounded-2xl transition-all text-xs"
          >
            <User className="w-4 h-4" />
            <span>My Profile</span>
          </Link>

          <Link
            to="/book"
            className="inline-flex items-center gap-2 bg-white text-brand-700 hover:bg-brand-50 font-bold px-5 py-3 rounded-2xl shadow-md transition-all text-xs sm:text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Book New Appointment</span>
          </Link>
        </div>
      </div>

      {/* Quick Customer Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Upcoming / Active</span>
          <div className="text-3xl font-black text-emerald-600 mt-1">{confirmedCount}</div>
          <span className="text-xs text-slate-500">Confirmed appointments</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Completed</span>
          <div className="text-3xl font-black text-blue-600 mt-1">{completedCount}</div>
          <span className="text-xs text-slate-500">Past sessions</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Cancelled</span>
          <div className="text-3xl font-black text-slate-500 mt-1">{cancelledCount}</div>
          <span className="text-xs text-slate-500">Released slots</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Bookings</span>
          <div className="text-3xl font-black text-slate-900 mt-1">{totalCount}</div>
          <span className="text-xs text-slate-500">Account lifetime</span>
        </div>
      </div>

      {/* Notifications */}
      {actionSuccessMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between animate-fade-in shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccessMessage('')}
            className="text-xs font-bold uppercase text-emerald-700 hover:text-emerald-900 ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {/* My Appointments Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">My Appointments &amp; History</h2>
            <p className="text-xs text-slate-500">Showing appointments exclusively for {user?.email}</p>
          </div>

          <button
            type="button"
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-brand-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Search & Status Tabs */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reference, service, or specialist..."
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All', count: totalCount },
              { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
              { id: 'completed', label: 'Completed', count: completedCount },
              { id: 'cancelled', label: 'Cancelled', count: cancelledCount },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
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
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 animate-pulse h-36" />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            title="No appointments found"
            description="You have no appointments matching these filters yet. Book a studio service to get started!"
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
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:border-brand-200 hover:shadow-md transition-all p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 border border-brand-200">
                        {b.booking_reference}
                      </span>
                      {getStatusBadge(b.status)}
                      <span className="text-xs text-slate-400">
                        Booked {new Date(b.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">
                          Service &amp; Duration
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm mt-0.5">{b.service_name}</h3>
                        <p className="text-xs text-slate-500">
                          {b.service_duration} mins • ${parseFloat(b.service_price).toFixed(2)}
                        </p>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">
                          Specialist
                        </span>
                        <p className="font-bold text-slate-900 text-sm mt-0.5">{b.provider_name}</p>
                        <p className="text-xs text-slate-500">{b.provider_specialization}</p>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">
                          Date &amp; Time
                        </span>
                        <p className="font-bold text-brand-700 text-sm mt-0.5">
                          {b.appointment_date?.substring(0, 10)}
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                          {b.formatted_start_time} – {b.formatted_end_time}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-wrap lg:flex-col items-center justify-end gap-2 border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-6">
                    <button
                      type="button"
                      onClick={() => setViewingBooking(b)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-brand-600" />
                      <span>Details</span>
                    </button>

                    {isConfirmed ? (
                      <>
                        <a
                          href={getGoogleCalendarUrl(b)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          <CalendarPlus className="w-3.5 h-3.5 text-brand-600" />
                          <span>Calendar</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => setCancellingBooking(b)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </>
                    ) : b.service_id ? (
                      <Link
                        to={`/book?service_id=${b.service_id}&provider_id=${b.provider_id}`}
                        className="text-xs font-bold text-brand-600 hover:text-brand-800 px-3 py-1.5"
                      >
                        Book Again →
                      </Link>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Available Services Quick-Book Grid */}
      {services.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-slate-200/80">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Available Studio Services</h2>
              <p className="text-xs text-slate-500">Pick a treatment below to jump directly to date &amp; slot selection.</p>
            </div>
            <Link to="/services" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              View Full Menu →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.slice(0, 6).map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-brand-300 shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col group"
              >
                <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={service.image_url}
                    alt={service.name}
                    variant="service"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-black text-slate-900 shadow-xs">
                    ${parseFloat(service.price).toFixed(2)}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-brand-600 transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{service.description}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-brand-500" />
                      {service.duration} mins
                    </span>
                    <Link
                      to={`/book?service_id=${service.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-2 rounded-xl"
                    >
                      <span>Book</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Booking Confirmation Details Modal */}
      <Modal
        isOpen={!!viewingBooking}
        onClose={() => setViewingBooking(null)}
        title={`Booking Confirmation: ${viewingBooking?.booking_reference || ''}`}
      >
        {viewingBooking && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs text-slate-400 block">Reference ID</span>
                <span className="font-mono font-black text-brand-700 text-base">
                  {viewingBooking.booking_reference}
                </span>
              </div>
              {getStatusBadge(viewingBooking.status)}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-400 block">Service</span>
                <strong className="text-slate-900 text-sm">{viewingBooking.service_name}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-400 block">Specialist</span>
                <strong className="text-slate-900 text-sm">{viewingBooking.provider_name}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-400 block">Date</span>
                <strong className="text-slate-900 text-sm">{viewingBooking.appointment_date?.substring(0, 10)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-400 block">Time</span>
                <strong className="text-brand-700 text-sm">
                  {viewingBooking.formatted_start_time} – {viewingBooking.formatted_end_time}
                </strong>
              </div>
            </div>

            {viewingBooking.notes && (
              <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-600">
                <span className="text-slate-400 block font-semibold mb-0.5">Notes</span>
                {viewingBooking.notes}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancellation Confirmation Modal */}
      <Modal
        isOpen={!!cancellingBooking}
        onClose={() => setCancellingBooking(null)}
        title="Confirm Appointment Cancellation"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Cancel this appointment?</p>
              <p className="text-xs text-amber-700 mt-1">
                Cancelling <strong className="font-mono">{cancellingBooking?.booking_reference}</strong> ({cancellingBooking?.service_name} on {cancellingBooking?.appointment_date?.substring(0, 10)}) will immediately release the time slot.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Reason for Cancellation (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Schedule conflict..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setCancellingBooking(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Keep Appointment
            </button>
            <button
              type="button"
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
