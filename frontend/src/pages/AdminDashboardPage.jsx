import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  PlusCircle,
  Edit2,
  Trash2,
  Users,
  Scissors,
  TrendingUp,
  RefreshCw,
  Search,
  Filter,
  ShieldCheck,
  Check,
  CalendarCheck,
  UserCheck,
  Download,
  DollarSign
} from 'lucide-react';
import bookingApi from '../services/api';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings', 'services', 'providers', 'availability'
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Bookings state
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingFilterStatus, setBookingFilterStatus] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');

  // Services state
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    duration: 30,
    price: 35.0,
    category: 'Hair Care',
    image_url: '',
    is_active: true,
  });

  // Providers state
  const [providers, setProviders] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [providerModalOpen, setProviderModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [providerForm, setProviderForm] = useState({
    name: '',
    specialization: '',
    email: '',
    phone: '',
    avatar_url: '',
    rating: 4.9,
    is_active: true,
  });

  // Provider Availability state
  const [selectedProviderForAvail, setSelectedProviderForAvail] = useState(null);
  const [providerSchedules, setProviderSchedules] = useState([]);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [savingAvail, setSavingAvail] = useState(false);

  // Notification Banner
  const [bannerMessage, setBannerMessage] = useState('');

  // 1. Fetch Stats
  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const res = await bookingApi.getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  // 2. Fetch Bookings
  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await bookingApi.getBookings({ limit: 100 });
      if (res.success) {
        setBookings(res.data);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  // 3. Fetch Services
  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      const res = await bookingApi.getServices(false); // all including inactive
      if (res.success) {
        setServices(res.data);
      }
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoadingServices(false);
    }
  };

  // 4. Fetch Providers
  const fetchProviders = async () => {
    try {
      setLoadingProviders(true);
      const res = await bookingApi.getProviders(false);
      if (res.success) {
        setProviders(res.data);
        if (!selectedProviderForAvail && res.data.length > 0) {
          setSelectedProviderForAvail(res.data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load providers:', err);
    } finally {
      setLoadingProviders(false);
    }
  };

  // 5. Fetch Provider Availability
  const fetchAvailability = async (providerId) => {
    if (!providerId) return;
    try {
      setLoadingAvail(true);
      const res = await bookingApi.getProviderAvailability(providerId);
      if (res.success) {
        const daysMap = {};
        res.data.forEach((row) => {
          daysMap[row.day_of_week] = row;
        });

        const fullSchedule = [];
        for (let day = 0; day <= 6; day++) {
          if (daysMap[day]) {
            fullSchedule.push({
              day_of_week: day,
              start_time: daysMap[day].start_time.substring(0, 5),
              end_time: daysMap[day].end_time.substring(0, 5),
              is_available: daysMap[day].is_available,
            });
          } else {
            fullSchedule.push({
              day_of_week: day,
              start_time: '09:00',
              end_time: '18:00',
              is_available: day >= 1 && day <= 5,
            });
          }
        }
        setProviderSchedules(fullSchedule);
      }
    } catch (err) {
      console.error('Failed to load availability:', err);
    } finally {
      setLoadingAvail(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchBookings();
    fetchServices();
    fetchProviders();
  }, []);

  useEffect(() => {
    if (selectedProviderForAvail) {
      fetchAvailability(selectedProviderForAvail.id);
    }
  }, [selectedProviderForAvail]);

  // Export Bookings to CSV
  const handleExportCSV = () => {
    if (bookings.length === 0) return;
    const headers = [
      'Reference',
      'Customer Name',
      'Customer Email',
      'Customer Phone',
      'Service',
      'Provider',
      'Date',
      'Start Time',
      'End Time',
      'Status',
      'Price',
    ];
    const rows = bookings.map((b) => [
      b.booking_reference,
      `"${b.customer_name}"`,
      b.customer_email,
      `"${b.customer_phone}"`,
      `"${b.service_name}"`,
      `"${b.provider_name}"`,
      b.appointment_date?.substring(0, 10),
      b.start_time,
      b.end_time,
      b.status,
      b.service_price,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AuraCare_Bookings_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ------------------------------------------
  // SERVICE CRUD HANDLERS
  // ------------------------------------------
  const handleOpenAddService = () => {
    setEditingService(null);
    setServiceForm({
      name: '',
      description: '',
      duration: 30,
      price: 35.0,
      category: 'Hair Care',
      image_url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
      is_active: true,
    });
    setServiceModalOpen(true);
  };

  const handleOpenEditService = (srv) => {
    setEditingService(srv);
    setServiceForm({
      name: srv.name,
      description: srv.description || '',
      duration: srv.duration,
      price: parseFloat(srv.price),
      category: srv.category || 'General',
      image_url: srv.image_url || '',
      is_active: srv.is_active,
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      if (editingService) {
        await bookingApi.updateService(editingService.id, serviceForm);
        setBannerMessage(`Service "${serviceForm.name}" updated successfully.`);
      } else {
        await bookingApi.createService(serviceForm);
        setBannerMessage(`New service "${serviceForm.name}" created successfully.`);
      }
      setServiceModalOpen(false);
      await fetchServices();
      await fetchStats();
    } catch (err) {
      alert(`Service error: ${err.message}`);
    }
  };

  const handleDeleteService = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete or deactivate service "${name}"?`)) return;
    try {
      const res = await bookingApi.deleteService(id);
      setBannerMessage(res.message || `Service "${name}" removed.`);
      await fetchServices();
      await fetchStats();
    } catch (err) {
      alert(`Error deleting service: ${err.message}`);
    }
  };

  // ------------------------------------------
  // PROVIDER CRUD HANDLERS
  // ------------------------------------------
  const handleOpenAddProvider = () => {
    setEditingProvider(null);
    setProviderForm({
      name: '',
      specialization: '',
      email: '',
      phone: '',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      rating: 4.9,
      is_active: true,
    });
    setProviderModalOpen(true);
  };

  const handleOpenEditProvider = (p) => {
    setEditingProvider(p);
    setProviderForm({
      name: p.name,
      specialization: p.specialization || '',
      email: p.email,
      phone: p.phone || '',
      avatar_url: p.avatar_url || '',
      rating: parseFloat(p.rating || 4.9),
      is_active: p.is_active,
    });
    setProviderModalOpen(true);
  };

  const handleSaveProvider = async (e) => {
    e.preventDefault();
    try {
      if (editingProvider) {
        await bookingApi.updateProvider(editingProvider.id, providerForm);
        setBannerMessage(`Specialist "${providerForm.name}" updated successfully.`);
      } else {
        await bookingApi.createProvider(providerForm);
        setBannerMessage(`New specialist "${providerForm.name}" registered successfully.`);
      }
      setProviderModalOpen(false);
      await fetchProviders();
      await fetchStats();
    } catch (err) {
      alert(`Provider error: ${err.message}`);
    }
  };

  const handleDeleteProvider = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete or deactivate specialist "${name}"?`)) return;
    try {
      const res = await bookingApi.deleteProvider(id);
      setBannerMessage(res.message || `Provider "${name}" removed.`);
      await fetchProviders();
      await fetchStats();
    } catch (err) {
      alert(`Error deleting provider: ${err.message}`);
    }
  };

  // ------------------------------------------
  // AVAILABILITY SCHEDULE HANDLERS
  // ------------------------------------------
  const handleScheduleChange = (index, field, value) => {
    setProviderSchedules((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleSaveSchedules = async () => {
    if (!selectedProviderForAvail) return;
    try {
      setSavingAvail(true);
      const formatted = providerSchedules.map((s) => ({
        day_of_week: s.day_of_week,
        start_time: s.start_time.length === 5 ? `${s.start_time}:00` : s.start_time,
        end_time: s.end_time.length === 5 ? `${s.end_time}:00` : s.end_time,
        is_available: s.is_available,
      }));
      await bookingApi.updateProviderAvailability(selectedProviderForAvail.id, formatted);
      setBannerMessage(`Weekly availability for ${selectedProviderForAvail.name} saved successfully.`);
    } catch (err) {
      alert(`Error saving availability: ${err.message}`);
    } finally {
      setSavingAvail(false);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await bookingApi.updateBookingStatus(bookingId, newStatus);
      setBannerMessage(`Booking #${bookingId} status updated to "${newStatus}".`);
      await fetchBookings();
      await fetchStats();
    } catch (err) {
      alert(`Error updating booking status: ${err.message}`);
    }
  };

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Total fictional revenue calculation
  const totalRevenue = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + parseFloat(b.service_price || 0), 0);

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    if (bookingFilterStatus !== 'all' && b.status !== bookingFilterStatus) return false;
    if (bookingSearch.trim()) {
      const q = bookingSearch.toLowerCase();
      return (
        b.booking_reference.toLowerCase().includes(q) ||
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_email.toLowerCase().includes(q) ||
        b.service_name.toLowerCase().includes(q) ||
        b.provider_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800">
              Admin Console
            </span>
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live PostgreSQL Database
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
            Studio Operations Management
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Monitor real-time reservations, configure treatments, and manage specialist working hours.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors shadow-2xs"
            title="Export all bookings to CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => {
              fetchStats();
              fetchBookings();
              fetchServices();
              fetchProviders();
              setBannerMessage('Dashboard refreshed.');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-xs transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Banner */}
      {bannerMessage && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-sm flex items-center justify-between animate-fade-in shadow-xs">
          <span className="font-semibold">{bannerMessage}</span>
          <button
            onClick={() => setBannerMessage('')}
            className="text-xs font-bold uppercase text-indigo-700 hover:text-indigo-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Bookings */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Bookings</span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {loadingStats ? '...' : stats?.total_bookings || 0}
          </div>
          <span className="text-[11px] text-slate-500 block">All recorded</span>
        </div>

        {/* Confirmed Bookings */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Confirmed Slots</span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600">
            {loadingStats ? '...' : stats?.confirmed_bookings || 0}
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">Active in DB</span>
        </div>

        {/* Cancelled Bookings */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cancelled</span>
          <div className="text-2xl sm:text-3xl font-black text-slate-500">
            {loadingStats ? '...' : stats?.cancelled_bookings || 0}
          </div>
          <span className="text-[11px] text-slate-400 block">Released slots</span>
        </div>

        {/* Active Services */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Treatments</span>
          <div className="text-2xl sm:text-3xl font-black text-indigo-600">
            {loadingStats ? '...' : stats?.available_services || 0}
          </div>
          <span className="text-[11px] text-slate-500 block">Catalog items</span>
        </div>

        {/* Upcoming */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Upcoming</span>
          <div className="text-2xl sm:text-3xl font-black text-amber-600">
            {loadingStats ? '...' : stats?.upcoming_bookings || 0}
          </div>
          <span className="text-[11px] text-amber-700 font-semibold block">Scheduled next</span>
        </div>

        {/* Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Value</span>
          <div className="text-2xl sm:text-3xl font-black text-brand-700">
            ${totalRevenue.toFixed(0)}
          </div>
          <span className="text-[11px] text-brand-600 font-semibold block">Fictional booking value</span>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="border-b border-slate-200 flex items-center gap-6 text-sm font-semibold overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'border-brand-600 text-brand-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>All Bookings ({bookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('services')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'services'
              ? 'border-brand-600 text-brand-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Scissors className="w-4 h-4" />
          <span>Manage Treatments ({services.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('providers')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'providers'
              ? 'border-brand-600 text-brand-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Manage Specialists ({providers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('availability')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'availability'
              ? 'border-brand-600 text-brand-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Practitioner Working Hours</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: ALL BOOKINGS TABLE */}
      {/* ============================================================== */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-4 p-5 sm:p-6 animate-fade-in">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search reference, client, treatment, specialist..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
              {['all', 'confirmed', 'completed', 'cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setBookingFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-colors ${
                    bookingFilterStatus === st
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-black text-slate-500 uppercase tracking-wider border-y border-slate-100">
                <tr>
                  <th className="px-4 py-3">Reference ID</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Practitioner</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingBookings ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Loading bookings...
                    </td>
                  </tr>
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      No bookings matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-brand-700 text-xs whitespace-nowrap">
                        {b.booking_reference}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900 text-xs">{b.customer_name}</div>
                        <div className="text-[11px] text-slate-400">{b.customer_email}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 text-xs">{b.service_name}</div>
                        <div className="text-[11px] text-slate-400">{b.service_duration}m • ${parseFloat(b.service_price).toFixed(2)}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-slate-900 font-semibold text-xs">{b.provider_name}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900 text-xs">{b.appointment_date?.substring(0, 10)}</div>
                        <div className="text-[11px] text-brand-600 font-semibold">
                          {b.formatted_start_time} - {b.formatted_end_time}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'cancelled'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {b.status === 'confirmed' && (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleUpdateBookingStatus(b.id, 'completed')}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-bold"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => handleUpdateBookingStatus(b.id, 'cancelled')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: SERVICES MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'services' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Services Catalog ({services.length})</h2>
            <button
              onClick={handleOpenAddService}
              className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Service</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-black text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-xs text-slate-500 line-clamp-1">{s.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 font-semibold text-slate-700">
                        {s.category || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{s.duration} mins</td>
                    <td className="px-6 py-4 font-bold text-slate-900">${parseFloat(s.price).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          s.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditService(s)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 transition-colors"
                        title="Edit Service"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteService(s.id, s.name)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                        title="Delete or Deactivate Service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: PROVIDERS MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'providers' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Specialist Practitioners ({providers.length})</h2>
            <button
              onClick={handleOpenAddProvider}
              className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register New Specialist</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {providers.map((p) => (
              <div
                key={p.id}
                className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={p.avatar_url}
                    alt={p.name}
                    className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-sm truncate">{p.name}</h4>
                    <p className="text-xs text-brand-600 font-semibold truncate">{p.specialization}</p>
                    <p className="text-[11px] text-slate-400 truncate">{p.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleOpenEditProvider(p)}
                    className="p-2 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-slate-100 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProvider(p.id, p.name)}
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: PROVIDER AVAILABILITY */}
      {/* ============================================================== */}
      {activeTab === 'availability' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Weekly Working Schedules</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure shift hours and working days for each practitioner.
              </p>
            </div>

            {/* Provider Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase text-slate-400">Practitioner:</span>
              <select
                value={selectedProviderForAvail?.id || ''}
                onChange={(e) => {
                  const found = providers.find((p) => p.id === parseInt(e.target.value, 10));
                  setSelectedProviderForAvail(found);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden bg-slate-50"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.specialization})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingAvail ? (
            <div className="p-8 text-center text-slate-400">Loading schedule...</div>
          ) : (
            <div className="space-y-3">
              {providerSchedules.map((daySchedule, idx) => {
                const dayName = dayNames[daySchedule.day_of_week];
                return (
                  <div
                    key={daySchedule.day_of_week}
                    className={`p-4 rounded-2xl border transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      daySchedule.is_available ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-100/50 border-slate-200 opacity-60'
                    }`}
                  >
                    {/* Toggle and Day Name */}
                    <div className="flex items-center gap-3 w-40">
                      <input
                        type="checkbox"
                        checked={daySchedule.is_available}
                        onChange={(e) => handleScheduleChange(idx, 'is_available', e.target.checked)}
                        className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                      />
                      <span className="font-bold text-sm text-slate-800">{dayName}</span>
                    </div>

                    {/* Hours */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400">Start:</span>
                        <input
                          type="time"
                          disabled={!daySchedule.is_available}
                          value={daySchedule.start_time}
                          onChange={(e) => handleScheduleChange(idx, 'start_time', e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold disabled:opacity-50"
                        />
                      </div>

                      <span className="text-slate-400 text-xs">to</span>

                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400">End:</span>
                        <input
                          type="time"
                          disabled={!daySchedule.is_available}
                          value={daySchedule.end_time}
                          onChange={(e) => handleScheduleChange(idx, 'end_time', e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold disabled:opacity-50"
                        />
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div className="w-24 text-right">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          daySchedule.is_available
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {daySchedule.is_available ? 'Working' : 'Day Off'}
                      </span>
                    </div>
                  </div>
                );
              })}

              <div className="pt-4 flex justify-end">
                <button
                  disabled={savingAvail}
                  onClick={handleSaveSchedules}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl shadow-xs transition-colors text-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>{savingAvail ? 'Saving...' : 'Save Weekly Schedule'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SERVICE MODAL */}
      <Modal
        isOpen={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingService ? 'Edit Treatment' : 'Add New Treatment'}
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Treatment Name *</label>
            <input
              type="text"
              required
              value={serviceForm.name}
              onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
              placeholder="e.g. Deluxe Scalp Treatment"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={serviceForm.description}
              onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
              placeholder="Full description of what this treatment includes..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Duration (minutes) *</label>
              <input
                type="number"
                min={10}
                max={360}
                required
                value={serviceForm.duration}
                onChange={(e) => setServiceForm({ ...serviceForm, duration: parseInt(e.target.value, 10) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={serviceForm.price}
                onChange={(e) => setServiceForm({ ...serviceForm, price: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Category</label>
            <select
              value={serviceForm.category}
              onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden bg-slate-50"
            >
              <option value="Hair Care">Hair Care</option>
              <option value="Skincare">Skincare</option>
              <option value="Wellness">Wellness</option>
              <option value="Technical">Technical</option>
              <option value="General">General</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Image URL</label>
            <input
              type="url"
              value={serviceForm.image_url}
              onChange={(e) => setServiceForm({ ...serviceForm, image_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="srvActive"
              checked={serviceForm.is_active}
              onChange={(e) => setServiceForm({ ...serviceForm, is_active: e.target.checked })}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
            <label htmlFor="srvActive" className="text-sm font-semibold text-slate-800">
              Active in Client Booking Menu
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setServiceModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-xs"
            >
              {editingService ? 'Update Treatment' : 'Save Treatment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PROVIDER MODAL */}
      <Modal
        isOpen={providerModalOpen}
        onClose={() => setProviderModalOpen(false)}
        title={editingProvider ? 'Edit Practitioner' : 'Register New Specialist'}
      >
        <form onSubmit={handleSaveProvider} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={providerForm.name}
              onChange={(e) => setProviderForm({ ...providerForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
              placeholder="e.g. Dr. Maya Patel"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Specialization *</label>
            <input
              type="text"
              required
              value={providerForm.specialization}
              onChange={(e) => setProviderForm({ ...providerForm, specialization: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
              placeholder="e.g. Master Stylist & Colorist"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={providerForm.email}
                onChange={(e) => setProviderForm({ ...providerForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
                placeholder="maya@luxestudio.demo"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={providerForm.phone}
                onChange={(e) => setProviderForm({ ...providerForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
                placeholder="+1 555-123-4567"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Avatar Image URL</label>
            <input
              type="url"
              value={providerForm.avatar_url}
              onChange={(e) => setProviderForm({ ...providerForm, avatar_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="prvActive"
              checked={providerForm.is_active}
              onChange={(e) => setProviderForm({ ...providerForm, is_active: e.target.checked })}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
            <label htmlFor="prvActive" className="text-sm font-semibold text-slate-800">
              Active Specialist
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setProviderModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-xs"
            >
              {editingProvider ? 'Update Specialist' : 'Save Specialist'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
