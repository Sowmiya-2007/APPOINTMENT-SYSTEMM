import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Star,
  CheckCircle2,
  Users,
  Award,
  ChevronRight,
  Scissors,
  HeartHandshake,
  Check,
  Zap,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import bookingApi from '../services/api';

export default function HomePage() {
  const [featuredServices, setFeaturedServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [expandedFaq, setExpandedFaq] = useState(0);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await bookingApi.getServices(true);
        if (res.success && res.data) {
          setFeaturedServices(res.data);
        }
      } catch (err) {
        console.error('Failed to load services for home page:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const categories = ['All', 'Hair Care', 'Skincare', 'Wellness', 'Technical'];

  const filteredServices = featuredServices.filter((s) => {
    if (selectedCategory === 'All') return true;
    return s.category === selectedCategory;
  }).slice(0, 6);

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Choose Service & Specialist',
      desc: 'Browse our menu of hair styling, bespoke facial therapy, wellness consultations, and technical repair.',
      icon: Scissors,
      badge: 'Transparent Pricing',
    },
    {
      step: '02',
      title: 'Select Live Time Slot',
      desc: 'Our real-time engine dynamically calculates treatment duration and ensures zero overlapping bookings.',
      icon: Calendar,
      badge: 'Zero Conflicts',
    },
    {
      step: '03',
      title: 'Instant Reference & Guarantee',
      desc: 'Receive your unique reference ID immediately. Easily track, reschedule, or cancel anytime with one click.',
      icon: CheckCircle2,
      badge: 'ACID Guaranteed',
    },
  ];

  const trustHighlights = [
    { number: '100%', label: 'Guaranteed Slots', sub: 'Zero Double-Bookings' },
    { number: '4.95 ★', label: 'Client Satisfaction', sub: 'From 850+ Verified Reviews' },
    { number: '12+', label: 'Curated Treatments', sub: 'By 6 Certified Specialists' },
    { number: '< 60s', label: 'Fast Booking', sub: 'Self-Service Confirmation' },
  ];

  const faqs = [
    {
      q: 'How does real-time conflict prevention work?',
      a: 'When you select an appointment, the system evaluates the practitioner’s availability hours and queries all confirmed bookings for overlaps using PostgreSQL advisory transaction locks. Two clients cannot reserve the same specialist for overlapping minutes.',
    },
    {
      q: 'What happens if I cancel my appointment?',
      a: 'Cancelling releases the time slot immediately in the PostgreSQL database. Other clients will instantly see the slot as available again on the calendar.',
    },
    {
      q: 'How do I view or cancel an existing appointment?',
      a: 'Navigate to "My Bookings" in the header. Enter your email or reference ID (or choose a quick demo client) to see your full history and cancel with one click.',
    },
    {
      q: 'Can I choose my practitioner?',
      a: 'Yes! Step 2 of the booking wizard lets you pick your preferred specialist, view their credentials, specialization, and ratings.',
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-indigo-50/20 to-white pt-12 pb-20 sm:pt-20 sm:pb-28 border-b border-slate-200/60">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none opacity-40">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand-300/30 blur-3xl"></div>
          <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-indigo-300/30 blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-brand-200/80 text-brand-800 text-xs font-bold tracking-wide uppercase shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>PostgreSQL Backed • Real-Time Calendar Engine</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Effortless Booking for <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-500">
                Premium Studio Services
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
              Reserve guaranteed appointment slots with top stylists, aestheticians, and technicians. Real-time availability, zero double-bookings, and instant self-service management.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                to="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/35 transform hover:-translate-y-0.5 transition-all text-sm sm:text-base"
              >
                <Calendar className="w-5 h-5" />
                <span>Book Appointment Now</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link
                to="/services"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold px-7 py-4 rounded-2xl shadow-xs transition-colors text-sm sm:text-base"
              >
                <span>Browse All Services (12)</span>
              </Link>
            </div>

            {/* Quick Category Launcher Chips */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-400 font-medium mr-1">Popular categories:</span>
              {['Hair Care', 'Skincare', 'Wellness', 'Technical'].map((cat) => (
                <Link
                  key={cat}
                  to={`/services?category=${encodeURIComponent(cat)}`}
                  className="px-3 py-1.5 rounded-full bg-white hover:bg-brand-50 text-slate-700 hover:text-brand-700 border border-slate-200 transition-colors font-semibold"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Counters Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative z-10">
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

      {/* Featured Services Section with Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 uppercase tracking-widest mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Available Treatments</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Featured Studio Offerings
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Book calibrated treatments performed by certified practitioners.
            </p>
          </div>

          {/* Category Tabs */}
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

        {/* Services Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-5 border border-slate-200 animate-pulse space-y-4">
                <div className="h-44 bg-slate-200 rounded-2xl"></div>
                <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-full"></div>
                <div className="h-10 bg-slate-200 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-3xl border border-slate-200/90 hover:border-brand-300 shadow-xs hover:shadow-xl hover:shadow-brand-500/10 transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Image Container */}
                <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={service.image_url}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-extrabold text-slate-900 shadow-xs">
                    ${parseFloat(service.price).toFixed(2)}
                  </div>
                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-0.5 rounded-md text-[11px] font-semibold text-white">
                    {service.category || 'General'}
                  </div>
                </div>

                {/* Content */}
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
                      className="inline-flex items-center gap-1 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-2 rounded-xl shadow-xs transition-colors"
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

        <div className="mt-8 text-center">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs font-bold text-brand-700 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 border border-brand-200/80 px-6 py-3 rounded-xl transition-all"
          >
            <span>Explore All 12 Treatments with Full Descriptions</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-900 text-white py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">Seamless 3-Step Process</span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">How AuraCare Booking Operates</h2>
            <p className="text-slate-400 text-sm">Engineered for clarity, speed, and mathematical slot accuracy.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorksSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-slate-800/80 border border-slate-700 rounded-3xl p-8 hover:bg-slate-800 transition-all group flex flex-col justify-between space-y-6"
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
              <span>Reserve Your Guaranteed Slot Now</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Got Questions?</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-slate-500 text-sm">Everything you need to know about our scheduling engine.</p>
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
                  onClick={() => setExpandedFaq(isOpen ? -1 : idx)}
                  className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 font-bold text-slate-800 text-sm hover:text-brand-600 transition-colors"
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
