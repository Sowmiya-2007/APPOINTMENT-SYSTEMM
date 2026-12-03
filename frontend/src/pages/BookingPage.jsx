import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Clock,
  User,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Phone,
  Mail,
  FileText,
  Star,
  RefreshCw,
  Sunrise,
  Sun,
  Sunset,
  CalendarPlus,
  Download
} from 'lucide-react';
import bookingApi from '../services/api';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isCustomer } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotMessage, setSlotMessage] = useState('');
  const [activeSlotTimeOfDay, setActiveSlotTimeOfDay] = useState('all');

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Pre-fill contact fields when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.name || '',
        customer_email: prev.customer_email || user.email || '',
        customer_phone: prev.customer_phone || user.phone || '',
      }));
    }
  }, [isAuthenticated, user]);

  const today = new Date();
  const getOffsetDateStr = (days) => {
    const d = new Date();
    d.setDate(today.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const todayStr = getOffsetDateStr(0);

  const quickDates = [
    { label: 'Today', date: getOffsetDateStr(0) },
    { label: 'Tomorrow', date: getOffsetDateStr(1) },
    { label: '+2 Days', date: getOffsetDateStr(2) },
    { label: '+3 Days', date: getOffsetDateStr(3) },
    { label: '+4 Days', date: getOffsetDateStr(4) },
    { label: '+5 Days', date: getOffsetDateStr(5) },
  ];

  // Initial Data Fetch
  useEffect(() => {
    async function initData() {
      try {
        setLoadingData(true);
        const [servicesRes, providersRes] = await Promise.all([
          bookingApi.getServices(true),
          bookingApi.getProviders(true),
        ]);

        if (servicesRes.success) {
          setServices(servicesRes.data);
          const preselectedServiceId = searchParams.get('service_id');
          if (preselectedServiceId) {
            const found = servicesRes.data.find((s) => s.id === parseInt(preselectedServiceId, 10));
            if (found) {
              setSelectedService(found);
              setCurrentStep(2);
            }
          }
        }

        if (providersRes.success) {
          setProviders(providersRes.data);
          const preselectedProviderId = searchParams.get('provider_id');
          if (preselectedProviderId) {
            const foundP = providersRes.data.find((p) => p.id === parseInt(preselectedProviderId, 10));
            if (foundP) {
              setSelectedProvider(foundP);
              setCurrentStep(3);
            }
          }
        }
      } catch (err) {
        console.error('Failed to initialize booking data:', err);
      } finally {
        setLoadingData(false);
      }
    }
    initData();
  }, [searchParams]);

  // Fetch Availability Slots
  useEffect(() => {
    async function fetchSlots() {
      if (!selectedService || !selectedProvider || !selectedDate) {
        setAvailableSlots([]);
        return;
      }

      try {
        setLoadingSlots(true);
        setSelectedSlot(null);
        setBookingError(null);
        setSlotMessage('');

        const res = await bookingApi.getAvailability({
          service_id: selectedService.id,
          provider_id: selectedProvider.id,
          date: selectedDate,
          available_only: false,
        });

        if (res.success && res.data) {
          setAvailableSlots(res.data.slots || []);
          if (res.data.is_past) {
            setSlotMessage('Selected date is in the past. Please choose today or a future date.');
          } else if (!res.data.is_working_day) {
            setSlotMessage(res.data.message || 'Provider does not work on this day.');
          } else if (res.data.slots.length === 0) {
            setSlotMessage('No slots are available for the selected date.');
          }
        }
      } catch (err) {
        setSlotMessage(err.message || 'Failed to load time slots.');
      } finally {
        setLoadingSlots(false);
      }
    }

    fetchSlots();
  }, [selectedService, selectedProvider, selectedDate]);

  const getSlotHour = (timeStr) => parseInt(timeStr.split(':')[0], 10);

  const morningSlots = availableSlots.filter((s) => getSlotHour(s.start_time) < 12);
  const afternoonSlots = availableSlots.filter(
    (s) => getSlotHour(s.start_time) >= 12 && getSlotHour(s.start_time) < 16
  );
  const eveningSlots = availableSlots.filter((s) => getSlotHour(s.start_time) >= 16);

  const displayedSlots =
    activeSlotTimeOfDay === 'morning'
      ? morningSlots
      : activeSlotTimeOfDay === 'afternoon'
      ? afternoonSlots
      : activeSlotTimeOfDay === 'evening'
      ? eveningSlots
      : availableSlots;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.customer_name.trim()) {
      errors.customer_name = 'Customer name is required.';
    } else if (formData.customer_name.trim().length < 2) {
      errors.customer_name = 'Name must be at least 2 characters.';
    }

    if (!formData.customer_email.trim()) {
      errors.customer_email = 'Customer email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.customer_email)) {
      errors.customer_email = 'Please enter a valid email address.';
    }

    if (!formData.customer_phone.trim()) {
      errors.customer_phone = 'Phone number is required.';
    } else if (!/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/.test(formData.customer_phone)) {
      errors.customer_phone = 'Please enter a valid phone number (e.g. +1 555-234-5678).';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!selectedService || !selectedProvider || !selectedDate || !selectedSlot) {
      setBookingError('Please complete all booking selections.');
      return;
    }

    try {
      setSubmitting(true);
      setBookingError(null);

      const payload = {
        customer_name: formData.customer_name.trim(),
        customer_email: formData.customer_email.trim(),
        customer_phone: formData.customer_phone.trim(),
        service_id: selectedService.id,
        provider_id: selectedProvider.id,
        appointment_date: selectedDate,
        start_time: selectedSlot.start_time,
        notes: formData.notes,
      };

      const res = isCustomer
        ? await bookingApi.createCustomerAppointment(payload)
        : await bookingApi.createBooking(payload);

      if (res.success && res.data) {
        setConfirmedBooking(res.data);
        confetti({
          particleCount: 100,
          spread: 75,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      setBookingError(err.message || 'Booking conflict or error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReference = () => {
    if (confirmedBooking?.booking_reference) {
      navigator.clipboard.writeText(confirmedBooking.booking_reference);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    }
  };

  const handleDownloadReceipt = () => {
    if (!confirmedBooking) return;
    const content = `
===================================================
 AURACARE STUDIO - APPOINTMENT CONFIRMATION RECEIPT
===================================================
Booking Reference ID: ${confirmedBooking.booking_reference}
Status: CONFIRMED & RESERVED IN DATABASE

TREATMENT DETAILS:
- Service: ${confirmedBooking.service_name}
- Duration: ${confirmedBooking.service_duration} Minutes
- Price: $${parseFloat(confirmedBooking.service_price).toFixed(2)}

SPECIALIST:
- Practitioner: ${confirmedBooking.provider_name}
- Specialization: ${confirmedBooking.provider_specialization}

SCHEDULE:
- Date: ${confirmedBooking.formatted_date || confirmedBooking.appointment_date}
- Time: ${confirmedBooking.formatted_start_time} - ${confirmedBooking.formatted_end_time}

CUSTOMER DETAILS:
- Name: ${confirmedBooking.customer_name}
- Email: ${confirmedBooking.customer_email}
- Phone: ${confirmedBooking.customer_phone}
===================================================
Thank you for choosing AuraCare Studio!
`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Confirmation_${confirmedBooking.booking_reference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getGoogleCalendarUrl = () => {
    if (!confirmedBooking) return '#';
    const title = encodeURIComponent(`AuraCare Studio: ${confirmedBooking.service_name}`);
    const details = encodeURIComponent(
      `Appointment Reference: ${confirmedBooking.booking_reference}\nPractitioner: ${confirmedBooking.provider_name}\nPrice: $${confirmedBooking.service_price}`
    );
    const dateFormatted = (confirmedBooking.formatted_date || confirmedBooking.appointment_date).replace(/-/g, '');
    const startTimeClean = confirmedBooking.start_time.replace(/:/g, '').substring(0, 4);
    const endTimeClean = confirmedBooking.end_time.replace(/:/g, '').substring(0, 4);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dateFormatted}T${startTimeClean}00/${dateFormatted}T${endTimeClean}00`;
  };

  const steps = [
    { number: 1, title: 'Service', completed: !!selectedService },
    { number: 2, title: 'Specialist', completed: !!selectedProvider },
    { number: 3, title: 'Date & Time', completed: !!selectedDate && !!selectedSlot },
    { number: 4, title: 'Confirm', completed: !!confirmedBooking },
  ];

  // Confirmation Screen
  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 animate-fade-in">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-8 sm:p-10 text-center text-white relative">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-lg">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Appointment Confirmed!</h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-md mx-auto">
              Your appointment is saved in PostgreSQL and your time slot is permanently reserved.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-5 rounded-2xl bg-brand-50/50 border border-brand-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Booking Reference ID
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-brand-700 tracking-wider">
                  {confirmedBooking.booking_reference}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyReference}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-xs transition-colors"
              >
                {copiedRef ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                <span>{copiedRef ? 'Copied ID!' : 'Copy Reference'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-600" />
                <span>Appointment Summary</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Treatment</span>
                  <p className="font-bold text-slate-900 text-base">{confirmedBooking.service_name}</p>
                  <p className="text-xs text-slate-500">
                    {confirmedBooking.service_duration} mins • ${parseFloat(confirmedBooking.service_price).toFixed(2)}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Practitioner</span>
                  <p className="font-bold text-slate-900 text-base">{confirmedBooking.provider_name}</p>
                  <p className="text-xs text-slate-500">{confirmedBooking.provider_specialization}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Date</span>
                  <p className="font-bold text-slate-900 text-base">
                    {confirmedBooking.formatted_date || confirmedBooking.appointment_date}
                  </p>
                  <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Guaranteed Slot
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Reserved Time Window</span>
                  <p className="font-bold text-brand-700 text-base">
                    {confirmedBooking.formatted_start_time} – {confirmedBooking.formatted_end_time}
                  </p>
                  <p className="text-xs text-slate-500">Studio Local Time</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <CalendarPlus className="w-4 h-4 text-brand-600" />
                <span>Add to Google Calendar</span>
              </a>

              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <Download className="w-4 h-4 text-slate-600" />
                <span>Download Confirmation (.txt)</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap gap-4">
              <span>Client: <strong className="text-slate-900">{confirmedBooking.customer_name}</strong></span>
              <span>Email: <strong className="text-slate-900">{confirmedBooking.customer_email}</strong></span>
              <span>Phone: <strong className="text-slate-900">{confirmedBooking.customer_phone}</strong></span>
            </div>

            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                to={isCustomer ? '/customer/dashboard' : '/customer/login'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-7 py-3.5 rounded-2xl shadow-md text-sm"
              >
                <span>{isCustomer ? 'View My Appointments' : 'Sign In to View Bookings'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setCurrentStep(1);
                  setSelectedService(null);
                  setSelectedProvider(null);
                  setSelectedDate('');
                  setSelectedSlot(null);
                }}
                className="w-full sm:w-auto text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-3 rounded-xl hover:bg-slate-100"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Schedule Your Appointment</h1>
        <p className="text-slate-600 text-sm">Follow the guided steps below to reserve a guaranteed time slot.</p>
      </div>

      {/* Step Indicator */}
      <div className="max-w-3xl mx-auto">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((st) => {
            const isCurrent = currentStep === st.number;
            const isDone = currentStep > st.number;
            return (
              <button
                key={st.number}
                type="button"
                onClick={() => {
                  if (st.number < currentStep) setCurrentStep(st.number);
                }}
                className="flex flex-col items-center group focus:outline-hidden"
              >
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-bold transition-all mb-1 ${
                    isDone
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-brand-600 text-white ring-4 ring-brand-100 shadow-xs'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4" /> : st.number}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    isCurrent ? 'text-brand-600 font-bold' : isDone ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  {st.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: SERVICE */}
          {currentStep === 1 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 1: Select a Service</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Select the treatment you wish to schedule.</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 shrink-0">
                  {services.length} Available
                </span>
              </div>

              {loadingData ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[520px] overflow-y-auto pr-1">
                  {services.map((service) => {
                    const isSelected = selectedService?.id === service.id;
                    return (
                      <div
                        key={service.id}
                        onClick={() => setSelectedService(service)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-brand-600 bg-brand-50/60 shadow-md ring-2 ring-brand-500/20'
                            : 'border-slate-200/80 hover:border-brand-300 hover:bg-slate-50/60'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-slate-900 text-sm">{service.name}</h3>
                            <span className="font-black text-brand-700 text-sm shrink-0">
                              ${parseFloat(service.price).toFixed(2)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {service.description}
                          </p>
                        </div>
                        <div className="pt-3 mt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-brand-500" />
                            {service.duration} mins
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                            {service.category}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  disabled={!selectedService}
                  onClick={() => setCurrentStep(2)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-2xl shadow-xs transition-all text-sm"
                >
                  <span>Continue to Specialist</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PROVIDER */}
          {currentStep === 2 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 2: Select a Specialist</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Choose your practitioner for this session.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {providers.map((provider) => {
                  const isSelected = selectedProvider?.id === provider.id;
                  return (
                    <div
                      key={provider.id}
                      onClick={() => setSelectedProvider(provider)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-3.5 ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/60 shadow-md ring-2 ring-brand-500/20'
                          : 'border-slate-200/80 hover:border-brand-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <SafeImage
                        src={provider.avatar_url}
                        alt={provider.name}
                        variant="avatar"
                        fallbackName={provider.name}
                        className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-slate-900 text-sm truncate">{provider.name}</h4>
                          <span className="flex items-center gap-0.5 text-xs font-bold text-amber-500 shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            {provider.rating}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate">{provider.specialization}</p>
                        <p className="text-[11px] text-slate-400 truncate">{provider.email}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedProvider}
                  onClick={() => setCurrentStep(3)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-2xl shadow-xs transition-all text-sm"
                >
                  <span>Pick Date &amp; Time</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DATE & TIME SLOT */}
          {currentStep === 3 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 3: Select Date &amp; Time</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Live availability computed against active reservations.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Select Date (Quick Pick or Calendar)
                </label>
                <div className="flex flex-wrap gap-2">
                  {quickDates.map((qd) => (
                    <button
                      key={qd.date}
                      type="button"
                      onClick={() => setSelectedDate(qd.date)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedDate === qd.date
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {qd.label} ({qd.date.substring(5)})
                    </button>
                  ))}
                </div>

                <div>
                  <input
                    type="date"
                    min={todayStr}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden shadow-2xs"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-3 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Time Slots {selectedDate && `for ${selectedDate}`}
                  </label>

                  {availableSlots.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setActiveSlotTimeOfDay('all')}
                        className={`px-2.5 py-1 rounded-lg ${activeSlotTimeOfDay === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
                      >
                        All ({availableSlots.filter((s) => s.is_available).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlotTimeOfDay('morning')}
                        className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${activeSlotTimeOfDay === 'morning' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
                      >
                        <Sunrise className="w-3 h-3 text-amber-500" /> Morning ({morningSlots.filter((s) => s.is_available).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlotTimeOfDay('afternoon')}
                        className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${activeSlotTimeOfDay === 'afternoon' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
                      >
                        <Sun className="w-3 h-3 text-amber-600" /> Afternoon ({afternoonSlots.filter((s) => s.is_available).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlotTimeOfDay('evening')}
                        className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${activeSlotTimeOfDay === 'evening' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
                      >
                        <Sunset className="w-3 h-3 text-indigo-500" /> Evening ({eveningSlots.filter((s) => s.is_available).length})
                      </button>
                    </div>
                  )}
                </div>

                {/* Slot Availability Legend */}
                {availableSlots.length > 0 && (
                  <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-white border-2 border-emerald-400 inline-block" />
                      Available
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-brand-600 inline-block" />
                      Selected
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-rose-100 border border-rose-300 inline-block" />
                      Booked / Occupied
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-slate-200 inline-block" />
                      Past
                    </span>
                  </div>
                )}

                {!selectedDate ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-sm">
                    Please pick a date above to display available time slots.
                  </div>
                ) : loadingSlots ? (
                  <div className="p-8 text-center text-brand-600 text-sm flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Checking real-time availability...</span>
                  </div>
                ) : slotMessage ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>{slotMessage}</span>
                  </div>
                ) : displayedSlots.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-sm">
                    No time slots match the selected time of day.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-72 overflow-y-auto p-1">
                    {displayedSlots.map((slot, index) => {
                      const isSelected = selectedSlot?.start_time === slot.start_time;
                      const isAvail = slot.is_available;
                      const isBooked = slot.status === 'booked';

                      return (
                        <button
                          key={index}
                          type="button"
                          disabled={!isAvail}
                          onClick={() => setSelectedSlot(slot)}
                          className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center ${
                            !isAvail
                              ? isBooked
                                ? 'bg-rose-50/70 border-rose-200 text-rose-400 cursor-not-allowed opacity-80'
                                : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                              : isSelected
                              ? 'border-brand-600 bg-brand-600 text-white font-bold shadow-md shadow-brand-500/25 scale-[1.02]'
                              : 'bg-white border-emerald-200 text-slate-800 hover:border-brand-500 hover:bg-brand-50/50'
                          }`}
                        >
                          <span className="text-xs font-bold">{slot.display_time}</span>
                          <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-brand-100' : 'text-slate-400'}`}>
                            {slot.display_end}
                          </span>
                          {!isAvail && (
                            <span
                              className={`text-[9px] font-bold uppercase mt-1 px-1.5 py-0.5 rounded ${
                                isBooked ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {slot.reason || 'Unavailable'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedDate || !selectedSlot}
                  onClick={() => setCurrentStep(4)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-2xl shadow-xs transition-all text-sm"
                >
                  <span>Review &amp; Customer Info</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CUSTOMER DETAILS */}
          {currentStep === 4 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 4: Customer Information</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAuthenticated
                      ? 'Your account contact details are pre-filled below. You may adjust them if booking for someone else.'
                      : 'Please enter your contact details for booking confirmation.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              {bookingError && (
                <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <span className="font-bold block">Unable to Complete Booking</span>
                    <span>{bookingError}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleBookingSubmit} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="bk-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="bk-name"
                      type="text"
                      name="customer_name"
                      value={formData.customer_name}
                      onChange={handleInputChange}
                      placeholder="e.g. Alex Morgan"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-hidden ${
                        formErrors.customer_name
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                          : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                      }`}
                    />
                  </div>
                  {formErrors.customer_name && <p className="text-xs text-rose-600 font-medium">{formErrors.customer_name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="bk-email"
                      type="email"
                      name="customer_email"
                      value={formData.customer_email}
                      onChange={handleInputChange}
                      placeholder="e.g. alex.morgan@example.com"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-hidden ${
                        formErrors.customer_email
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                          : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                      }`}
                    />
                  </div>
                  {formErrors.customer_email && <p className="text-xs text-rose-600 font-medium">{formErrors.customer_email}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-phone" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="bk-phone"
                      type="tel"
                      name="customer_phone"
                      value={formData.customer_phone}
                      onChange={handleInputChange}
                      placeholder="e.g. +1 555-234-5678"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-hidden ${
                        formErrors.customer_phone
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                          : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                      }`}
                    />
                  </div>
                  {formErrors.customer_phone && <p className="text-xs text-rose-600 font-medium">{formErrors.customer_phone}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-notes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={2}
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Specific requests, preferences, or notes..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-7 py-3.5 rounded-2xl shadow-md text-sm transition-all"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Securing Slot...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm Booking</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Live Summary Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-base">Booking Summary</h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700">
                Step {currentStep} of 4
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Service</span>
              {selectedService ? (
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{selectedService.name}</p>
                    <p className="text-xs text-slate-500">{selectedService.duration} mins session</p>
                  </div>
                  <span className="font-bold text-slate-900 text-sm shrink-0">
                    ${parseFloat(selectedService.price).toFixed(2)}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not selected yet</p>
              )}
            </div>

            <div className="space-y-1 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Practitioner</span>
              {selectedProvider ? (
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedProvider.name}</p>
                  <p className="text-xs text-slate-500">{selectedProvider.specialization}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not selected yet</p>
              )}
            </div>

            <div className="space-y-1 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Date &amp; Time</span>
              {selectedDate && selectedSlot ? (
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedDate}</p>
                  <p className="text-xs font-bold text-brand-600">
                    {selectedSlot.display_time} – {selectedSlot.display_end}
                  </p>
                </div>
              ) : selectedDate ? (
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedDate}</p>
                  <p className="text-xs text-slate-400 italic">Select a time slot</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not selected yet</p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 block">Total Due at Studio</span>
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Guaranteed Slot
                </span>
              </div>
              <span className="text-2xl font-black text-slate-900">
                {selectedService ? `$${parseFloat(selectedService.price).toFixed(2)}` : '$0.00'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
