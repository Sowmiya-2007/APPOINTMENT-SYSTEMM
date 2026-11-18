import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Scissors,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Phone,
  Mail,
  FileText,
  Star,
  RefreshCw,
} from 'lucide-react';
import bookingApi from '../services/api';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Selections
  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotMessage, setSlotMessage] = useState('');

  // Customer Form
  const [formData, setFormData] = useState({
    customer_name: 'Alex Morgan',
    customer_email: 'alex.morgan@example.com',
    customer_phone: '+1 555-234-5678',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Booking Result
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Today in YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Initial Data Fetch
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
          // Check query param for pre-selection
          const preselectedServiceId = searchParams.get('service_id');
          if (preselectedServiceId) {
            const found = servicesRes.data.find((s) => s.id === parseInt(preselectedServiceId, 10));
            if (found) {
              setSelectedService(found);
              setCurrentStep(2); // Jump to specialist selection
            }
          }
        }

        if (providersRes.success) {
          setProviders(providersRes.data);
        }
      } catch (err) {
        console.error('Failed to initialize booking data:', err);
      } finally {
        setLoadingData(false);
      }
    }
    initData();
  }, [searchParams]);

  // 2. Fetch Availability Slots whenever service, provider, or date changes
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
          if (!res.data.is_working_day) {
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

  // Handle Form Input
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Form Validation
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
      errors.customer_phone = 'Please enter a valid phone number.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Booking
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

      const res = await bookingApi.createBooking(payload);

      if (res.success && res.data) {
        setConfirmedBooking(res.data);
        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      setBookingError(err.message || 'Booking conflict or error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  // Copy reference ID
  const handleCopyReference = () => {
    if (confirmedBooking?.booking_reference) {
      navigator.clipboard.writeText(confirmedBooking.booking_reference);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    }
  };

  // Steps definition
  const steps = [
    { number: 1, title: 'Service', completed: !!selectedService },
    { number: 2, title: 'Specialist', completed: !!selectedProvider },
    { number: 3, title: 'Date & Time', completed: !!selectedDate && !!selectedSlot },
    { number: 4, title: 'Confirm', completed: !!confirmedBooking },
  ];

  // ==========================================
  // CONFIRMATION SUCCESS VIEW
  // ==========================================
  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 animate-fade-in">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-center text-white relative">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-4 border border-white/30">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Appointment Confirmed!</h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-md mx-auto">
              Your appointment has been successfully recorded in the database. A slot has been permanently reserved for you.
            </p>
          </div>

          {/* Reference Card */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Booking Reference ID</span>
                <span className="text-2xl font-mono font-extrabold text-brand-700 tracking-wider">
                  {confirmedBooking.booking_reference}
                </span>
              </div>
              <button
                onClick={handleCopyReference}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-xs transition-colors"
              >
                {copiedRef ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                <span>{copiedRef ? 'Copied Reference!' : 'Copy Reference'}</span>
              </button>
            </div>

            {/* Appointment Details Grid */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-600" />
                <span>Appointment Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Treatment / Service</span>
                  <p className="font-bold text-slate-800 text-base">{confirmedBooking.service_name}</p>
                  <p className="text-xs text-slate-500">{confirmedBooking.service_duration} minutes session • ${parseFloat(confirmedBooking.service_price).toFixed(2)}</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Specialist Provider</span>
                  <p className="font-bold text-slate-800 text-base">{confirmedBooking.provider_name}</p>
                  <p className="text-xs text-slate-500">{confirmedBooking.provider_specialization}</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Scheduled Date</span>
                  <p className="font-bold text-slate-800 text-base">{confirmedBooking.formatted_date || confirmedBooking.appointment_date}</p>
                  <p className="text-xs text-slate-500">Confirmed & Reserved</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                  <span className="text-xs text-slate-400">Time Window</span>
                  <p className="font-bold text-brand-600 text-base">
                    {confirmedBooking.formatted_start_time} – {confirmedBooking.formatted_end_time}
                  </p>
                  <p className="text-xs text-slate-500">Local Studio Time</p>
                </div>
              </div>
            </div>

            {/* Customer Details */}
            <div className="pt-4 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Reserved For</span>
              <div className="flex flex-wrap gap-4 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">{confirmedBooking.customer_name}</span>
                <span>•</span>
                <span>{confirmedBooking.customer_email}</span>
                <span>•</span>
                <span>{confirmedBooking.customer_phone}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                to="/my-bookings"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-brand-500/20 transition-all text-sm"
              >
                <span>View My Bookings</span>
                <ChevronRight className="w-4 h-4" />
              </Link>

              <button
                onClick={() => {
                  setConfirmedBooking(null);
                  setCurrentStep(1);
                  setSelectedService(null);
                  setSelectedProvider(null);
                  setSelectedDate('');
                  setSelectedSlot(null);
                }}
                className="w-full sm:w-auto text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-3 rounded-xl hover:bg-slate-100 transition-colors"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN BOOKING WIZARD
  // ==========================================
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Reserve Your Appointment</h1>
        <p className="text-slate-600 text-sm">Follow the guided steps below to secure your guaranteed appointment slot.</p>
      </div>

      {/* Wizard Progress Bar */}
      <div className="max-w-3xl mx-auto">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((st) => {
            const isCurrent = currentStep === st.number;
            const isDone = currentStep > st.number;
            return (
              <div
                key={st.number}
                onClick={() => {
                  if (st.number < currentStep) setCurrentStep(st.number);
                }}
                className={`flex flex-col items-center cursor-pointer group`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all mb-1 ${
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
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Booking Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step Card (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: Select Service */}
          {currentStep === 1 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 1: Select a Service</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Choose the service you wish to book.</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                  {services.length} Services Available
                </span>
              </div>

              {loadingData ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse"></div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {services.map((service) => {
                    const isSelected = selectedService?.id === service.id;
                    return (
                      <div
                        key={service.id}
                        onClick={() => setSelectedService(service)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-brand-600 bg-brand-50/60 shadow-md ring-2 ring-brand-500/20'
                            : 'border-slate-200/80 hover:border-brand-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between">
                            <h3 className="font-bold text-slate-900 text-sm">{service.name}</h3>
                            <span className="font-extrabold text-brand-700 text-sm">
                              ${parseFloat(service.price).toFixed(2)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {service.description}
                          </p>
                        </div>
                        <div className="pt-3 mt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-medium text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-brand-500" />
                            {service.duration} mins
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-600">
                            {service.category || 'General'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  disabled={!selectedService}
                  onClick={() => setCurrentStep(2)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:pointer-events-none text-white font-semibold px-6 py-3 rounded-xl shadow-xs transition-all text-sm"
                >
                  <span>Continue to Specialist</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Select Provider */}
          {currentStep === 2 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 2: Select a Specialist</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Select your preferred practitioner for this service.</p>
                </div>
                <button
                  onClick={() => setCurrentStep(1)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1"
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
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/60 shadow-md ring-2 ring-brand-500/20'
                          : 'border-slate-200/80 hover:border-brand-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <img
                        src={provider.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                        alt={provider.name}
                        className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-900 text-sm truncate">{provider.name}</h4>
                          <span className="flex items-center gap-0.5 text-xs font-semibold text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            {provider.rating || '4.9'}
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
                  onClick={() => setCurrentStep(1)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  disabled={!selectedProvider}
                  onClick={() => setCurrentStep(3)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:pointer-events-none text-white font-semibold px-6 py-3 rounded-xl shadow-xs transition-all text-sm"
                >
                  <span>Select Date & Time</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Select Date & Time Slot */}
          {currentStep === 3 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 3: Select Date & Time</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Real-time availability computed against current bookings.</p>
                </div>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              {/* Date Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Appointment Date (Past Dates Disabled)
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={todayStr}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full sm:w-72 px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden transition-all shadow-xs"
                  />
                </div>
              </div>

              {/* Time Slots Area */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Available Time Slots {selectedDate && `for ${selectedDate}`}
                  </label>
                  {loadingSlots && (
                    <span className="text-xs text-brand-600 font-semibold flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Checking availability...
                    </span>
                  )}
                </div>

                {!selectedDate ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-sm">
                    Please pick a date above to load available time slots.
                  </div>
                ) : slotMessage ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>{slotMessage}</span>
                  </div>
                ) : availableSlots.length === 0 && !loadingSlots ? (
                  <div className="p-6 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-sm">
                    No time slots available for this date. Please select another date.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-72 overflow-y-auto p-1">
                    {availableSlots.map((slot, index) => {
                      const isSelected = selectedSlot?.start_time === slot.start_time;
                      const isAvail = slot.is_available;

                      return (
                        <button
                          key={index}
                          disabled={!isAvail}
                          onClick={() => setSelectedSlot(slot)}
                          className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center relative ${
                            !isAvail
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                              : isSelected
                              ? 'border-brand-600 bg-brand-600 text-white font-bold shadow-md shadow-brand-500/25 scale-[1.02]'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-brand-400 hover:bg-brand-50/50'
                          }`}
                        >
                          <span className="text-xs font-semibold">{slot.display_time}</span>
                          <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-brand-100' : 'text-slate-400'}`}>
                            {slot.display_end}
                          </span>
                          {!isAvail && (
                            <span className="text-[9px] font-bold uppercase mt-1 px-1.5 py-0.2 rounded bg-slate-200 text-slate-600">
                              {slot.reason || 'Booked'}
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
                  onClick={() => setCurrentStep(2)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  disabled={!selectedDate || !selectedSlot}
                  onClick={() => setCurrentStep(4)}
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:pointer-events-none text-white font-semibold px-6 py-3 rounded-xl shadow-xs transition-all text-sm"
                >
                  <span>Review & Confirm</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Customer Details & Form Validation */}
          {currentStep === 4 && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Step 4: Customer Information</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Please provide your contact details for confirmation.</p>
                </div>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
              </div>

              {bookingError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <span className="font-bold block">Booking Failed</span>
                    <span>{bookingError}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="customer_name"
                      placeholder="e.g. Alex Morgan"
                      value={formData.customer_name}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-hidden transition-all ${
                        formErrors.customer_name
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                          : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                      }`}
                    />
                  </div>
                  {formErrors.customer_name && (
                    <p className="text-xs text-rose-500">{formErrors.customer_name}</p>
                  )}
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      name="customer_email"
                      placeholder="e.g. alex.morgan@example.com"
                      value={formData.customer_email}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-hidden transition-all ${
                        formErrors.customer_email
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                          : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                      }`}
                    />
                  </div>
                  {formErrors.customer_email && (
                    <p className="text-xs text-rose-500">{formErrors.customer_email}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      name="customer_phone"
                      placeholder="e.g. +1 555-234-5678"
                      value={formData.customer_phone}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-hidden transition-all ${
                        formErrors.customer_phone
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                          : 'border-slate-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500'
                      }`}
                    />
                  </div>
                  {formErrors.customer_phone && (
                    <p className="text-xs text-rose-500">{formErrors.customer_phone}</p>
                  )}
                </div>

                {/* Optional Notes */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Special Requests or Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    name="notes"
                    placeholder="Any specific style preference or treatment detail..."
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-hidden transition-all"
                  ></textarea>
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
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
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-8 py-3.5 rounded-xl shadow-md shadow-emerald-600/20 transition-all text-sm"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Reserving Slot...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm & Book Appointment</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Live Booking Summary Sidebar (Right Col) */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-base">Booking Summary</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                Step {currentStep} of 4
              </span>
            </div>

            {/* Service Summary */}
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Service</span>
              {selectedService ? (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{selectedService.name}</p>
                    <p className="text-xs text-slate-500">{selectedService.duration} mins session</p>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">
                    ${parseFloat(selectedService.price).toFixed(2)}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not selected yet</p>
              )}
            </div>

            {/* Provider Summary */}
            <div className="space-y-1 pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Specialist</span>
              {selectedProvider ? (
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedProvider.name}</p>
                  <p className="text-xs text-slate-500">{selectedProvider.specialization}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not selected yet</p>
              )}
            </div>

            {/* Date & Time Summary */}
            <div className="space-y-1 pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Date & Time</span>
              {selectedDate && selectedSlot ? (
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedDate}</p>
                  <p className="text-xs font-semibold text-brand-600">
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

            {/* Total / Guaranteed */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 block">Total Due at Studio</span>
                <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Guaranteed Slot
                </span>
              </div>
              <span className="text-2xl font-extrabold text-slate-900">
                {selectedService ? `$${parseFloat(selectedService.price).toFixed(2)}` : '$0.00'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
