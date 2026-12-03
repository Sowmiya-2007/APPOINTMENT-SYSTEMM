import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Scissors,
  ChevronDown,
  Star
} from 'lucide-react';
import bookingApi from '../services/api';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [services, setServices] = useState([]);
  const [providersCount, setProvidersCount] = useState(6);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [expandedFaq, setExpandedFaq] = useState(0);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [srvRes, prvRes] = await Promise.all([
          bookingApi.getServices(true),
          bookingApi.getProviders(true),
        ]);
        if (srvRes.success && srvRes.data) {
          setServices(srvRes.data);
        }
        if (prvRes.success && prvRes.data) {
          setProvidersCount(prvRes.data.length);
        }
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  const categories = ['All', ...new Set(services.map((s) => s.category || 'General'))];

  const featuredServices = services
    .filter((s) => selectedCategory === 'All' || s.category === selectedCategory)
    .slice(0, 6);

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Choose Service & Specialist',
      desc: 'Browse our curated menu of hair care, skincare, wellness consultations, and technical servicing.',
      icon: Scissors,
      badge: 'Transparent Pricing',
    },
    {
      step: '02',
      title: 'Select Live Time Slot',
      desc: 'Our real-time availability engine computes treatment duration and prevents overlapping bookings.',
      icon: Calendar,
      badge: 'Zero Conflicts',
    },
    {
      step: '03',
      title: 'Instant Confirmation & Control',
      desc: 'Receive a unique booking reference ID immediately and manage or cancel anytime from your portal.',
      icon: CheckCircle2,
      badge: 'PostgreSQL Secured',
    },
  ];

  const trustHighlights = [
    { number: '100%', label: 'Guaranteed Slots', sub: 'ACID Transaction Locks' },
    { number: '4.95 ★', label: 'Client Satisfaction', sub: 'Verified Specialist Ratings' },
    { number: `${services.length || 11}`, label: 'Curated Treatments', sub: `${providersCount} Active Specialists` },
    { number: '< 60s', label: 'Fast Booking Flow', sub: 'Instant Reference ID' },
  ];

  const faqs = [
    {
      q: 'How does real-time conflict prevention work?',
      a: 'When you confirm an appointment, the backend checks practitioner hours and overlapping confirmed bookings inside a PostgreSQL transaction using advisory locks so two clients cannot reserve the same slot.',
    },
    {
      q: 'What happens when I cancel an appointment?',
      a: 'Cancelling updates the booking status in PostgreSQL and immediately releases the reserved time slot so other clients can book it.',
    },
    {
      q: 'How do I view my upcoming and past appointments?',
      a: 'Sign in to your account and visit My Bookings to view your full appointment history, status badges, and one-click cancellation.',
    },
    {
      q: 'Can I choose my preferred specialist?',
      a: 'Yes. Step 2 of the booking workflow displays each specialist’s profile, specialization, and rating so you can pick the right practitioner.',
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/80 via-indigo-50/30 to-white pt-14 pb-24 sm:pt-20 sm:pb-28 border-b border-slate-200/60">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none opacity-45">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand-300/30 blur-3xl" />
          <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-indigo-300/30 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-brand-200/80 text-brand-800 text-xs font-bold tracking-wide uppercase shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Real-Time Availability • Instant Confirmations</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Effortless Booking for{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-500">
                Premium Studio Services
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Discover specialized treatments, choose your dedicated practitioner, and lock guaranteed time slots in seconds with live conflict protection.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                to="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/35 transform hover:-translate-y-0.5 transition-all text-sm sm:text-base"
              >
                <Calendar className="w-5 h-5" />
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link
                to="/services"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold px-7 py-4 rounded-2xl shadow-xs transition-all text-sm sm:text-base"
              >
                <span>Explore Services ({services.length || '...'})</span>
              </Link>

              {isAuthenticated && (
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/customer/dashboard'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold px-6 py-4 rounded-2xl transition-all text-sm sm:text-base"
                >
                  <span>{isAdmin ? 'Open Admin Dashboard' : 'Open Customer Dashboard'}</span>
                </Link>
              )}
            </div>

            {/* Distinct Login Portals */}
            {!isAuthenticated && (
              <div className="pt-4 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <Link
                  to="/customer/login"
                  className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-brand-300 shadow-xs hover:shadow-lg transition-all flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                      Client Portal
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-brand-600 transition-colors">
                      Customer Login &amp; Sign Up
                    </h3>
                    <p className="text-xs text-slate-500">
                      View your bookings, manage your profile, or cancel appointments.
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-brand-600 shrink-0 mt-1 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/admin/login"
                  className="group p-5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white shadow-xs hover:shadow-lg transition-all flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                      Operations
                    </span>
                    <h3 className="font-bold text-white text-sm">
                      Admin Portal Login
                    </h3>
                    <p className="text-xs text-slate-300">
                      Manage appointments, customers, services, providers, and shifts.
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-300 shrink-0 mt-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}

            {/* Category Quick Chips */}
            {categories.length > 1 && (
              <div className="pt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="text-slate-400 font-medium mr-1">Popular categories:</span>
                {categories
                  .filter((c) => c !== 'All')
                  .map((cat) => (
                    <Link
                      key={cat}
                      to={`/services?category=${encodeURIComponent(cat)}`}
                      className="px-3.5 py-1.5 rounded-full bg-white hover:bg-brand-50 text-slate-700 hover:text-brand-700 border border-slate-200 hover:border-brand-200 transition-colors font-semibold shadow-2xs"
                    >
                      {cat}
                    </Link>
                  ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Counters Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 relative z-10">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/50 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {trustHighlights.map((stat, i) => (
            <div key={i} className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-brand-700 tracking-tight">
                {stat.number}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900">{stat.label}</div>
              <div className="text-[11px] text-slate-500">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 uppercase tracking-widest mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Featured Services</span>
            </div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              Curated Studio Offerings
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Book calibrated treatments performed by certified specialists.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-5 border border-slate-200 animate-pulse space-y-4">
                <div className="aspect-[16/10] bg-slate-200 rounded-2xl" />
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-full" />
                <div className="h-10 bg-slate-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-3xl border border-slate-200/90 hover:border-brand-300 shadow-xs hover:shadow-xl hover:shadow-brand-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={service.image_url}
                    alt={service.name}
                    variant="service"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black text-slate-900 shadow-xs">
                    ${parseFloat(service.price).toFixed(2)}
                  </div>
                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-0.5 rounded-md text-[11px] font-semibold text-white">
                    {service.category || 'General'}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-brand-500" />
                      <span>{service.duration} mins</span>
                    </span>

                    <Link
                      to={`/book?service_id=${service.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-4 py-2 rounded-xl shadow-xs transition-all"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs font-bold text-brand-700 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 border border-brand-200/80 px-6 py-3.5 rounded-2xl transition-all"
          >
            <span>View All {services.length} Services</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-900 text-white py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">Simple 3-Step Process</span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">How AuraCare Booking Works</h2>
            <p className="text-slate-400 text-sm">Engineered for clarity, speed, and conflict-free scheduling.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorksSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-slate-800/80 border border-slate-700 rounded-3xl p-8 hover:bg-slate-800 hover:border-brand-500/40 transition-all group flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-brand-500/20 border border-brand-400/30 flex items-center justify-center text-brand-400 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-4xl font-black text-slate-700 group-hover:text-brand-400/30 transition-colors">
                        {item.step}
                      </span>
                    </div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-brand-300 bg-brand-900/60 px-2.5 py-0.5 rounded-md">
                      {item.badge}
                    </span>
                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-14 text-center">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-bold px-8 py-4 rounded-2xl shadow-xl shadow-brand-500/25 transition-all text-sm"
            >
              <Calendar className="w-4 h-4" />
              <span>Reserve Your Guaranteed Slot</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials & Guarantee */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl shadow-brand-600/15">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <div className="flex justify-center gap-1 text-amber-300">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-300" />
              ))}
            </div>
            <p className="text-lg sm:text-2xl font-medium leading-relaxed text-white/95">
              “The smoothest appointment system I have used. Checking real-time availability and getting an instant reference takes less than a minute.”
            </p>
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-brand-100 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Verified Studio Client Experience</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Got Questions?</span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-slate-500 text-sm">Everything you need to know about booking, slots, and cancellations.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isOpen ? -1 : idx)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-bold text-slate-800 text-sm hover:text-brand-600 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 pt-3 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
