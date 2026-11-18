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
  PhoneCall,
  Scissors
} from 'lucide-react';
import bookingApi from '../services/api';

export default function HomePage() {
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await bookingApi.getServices(true);
        if (res.success && res.data) {
          // Take first 4 as featured
          setFeaturedServices(res.data.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load services for home page:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Choose Service & Specialist',
      desc: 'Browse our curated menu of hair care, spa, aesthetic treatments, and consultations with experienced specialists.',
      icon: Scissors,
    },
    {
      step: '02',
      title: 'Select Live Slot & Date',
      desc: 'View real-time calendar availability. Our system ensures zero double-bookings with instant conflict detection.',
      icon: Calendar,
    },
    {
      step: '03',
      title: 'Instant Confirmation & ID',
      desc: 'Receive your unique booking reference ID instantly with transparent details, flexible cancellation, and status tracking.',
      icon: CheckCircle2,
    },
  ];

  const features = [
    {
      icon: Clock,
      title: 'Accurate Real-Time Slots',
      desc: 'Smart duration calculations dynamically reserve the exact slot needed based on the selected treatment.',
    },
    {
      icon: ShieldCheck,
      title: 'PostgreSQL ACID Safety',
      desc: 'Every reservation is secured with database-level concurrency locks to completely prevent conflicting bookings.',
    },
    {
      icon: Award,
      title: 'Top Rated Specialists',
      desc: 'Work with verified professionals dedicated to delivering the highest caliber client experience.',
    },
    {
      icon: Users,
      title: 'Effortless Self-Service',
      desc: 'Look up existing appointments anytime and cancel with one click to immediately release your time slot.',
    },
  ];

  const testimonials = [
    {
      name: 'Eleanor Brooks',
      role: 'Regular Client',
      quote: 'The smoothest appointment system I have ever used. Got a slot for a Haircut in under 30 seconds with instant reference!',
      rating: 5,
    },
    {
      name: 'David Vance',
      role: 'Executive',
      quote: 'The real-time availability calendar never fails. You know exactly who is treating you and how long the session will take.',
      rating: 5,
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-slate-50 pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/70 border border-brand-200 text-brand-800 text-xs font-semibold tracking-wide uppercase shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>Modern Full-Stack Appointment Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Seamless Booking for <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-500">
                Premium Studio Services
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
              Explore specialized treatments, pick your dedicated specialist, and reserve guaranteed time slots in real time. Backed by PostgreSQL transactions.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/35 transform hover:-translate-y-0.5 transition-all text-base"
              >
                <Calendar className="w-5 h-5" />
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link
                to="/services"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold px-8 py-4 rounded-xl shadow-xs transition-colors text-base"
              >
                <span>Explore Services</span>
              </Link>
            </div>

            {/* Trust highlights */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instant Reference ID
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Real-Time Conflict Lock
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Free Cancellation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">Our Offerings</div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Featured Studio Services</h2>
            <p className="text-slate-500 text-sm mt-1">Carefully calibrated treatments designed for health, relaxation, and style.</p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 group"
          >
            <span>View All Services</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 animate-pulse space-y-4">
                <div className="h-44 bg-slate-200 rounded-xl"></div>
                <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-full"></div>
                <div className="h-10 bg-slate-200 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-2xl border border-slate-200/90 hover:border-brand-300 shadow-xs hover:shadow-card-hover transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Image & Category */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={service.image_url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80'}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-slate-800 shadow-xs">
                    ${parseFloat(service.price).toFixed(2)}
                  </div>
                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs px-2.5 py-0.5 rounded-md text-[11px] font-medium text-white">
                    {service.category || 'General'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-brand-500" />
                      <span>{service.duration} mins</span>
                    </span>

                    <Link
                      to={`/book?service_id=${service.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 group-hover:text-brand-700 bg-brand-50 group-hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">Simple & Transparent</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">How AuraCare Booking Works</h2>
            <p className="text-slate-400 text-sm">Three intuitive steps to schedule your next appointment in seconds.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {howItWorksSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative bg-slate-800/70 border border-slate-700/80 rounded-2xl p-8 hover:bg-slate-800 transition-all group"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-extrabold text-slate-700 group-hover:text-brand-400/40 transition-colors">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-14 text-center">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-brand-500/25 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Start Your Booking Now</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us & Trust Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Engineered for Reliability</span>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Enterprise-Grade Booking Architecture</h2>
          <p className="text-slate-500 text-sm">Every booking respects availability rules, duration math, and past date prevention.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">{feat.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl shadow-brand-600/10">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="flex justify-center gap-1 text-amber-300">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-300" />
              ))}
            </div>
            <p className="text-xl sm:text-2xl font-medium leading-relaxed italic text-white/95">
              "{testimonials[0].quote}"
            </p>
            <div>
              <div className="font-bold text-lg text-white">{testimonials[0].name}</div>
              <div className="text-brand-200 text-sm">{testimonials[0].role} • Verified Booking</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
