const db = require('../config/db');
const ServiceModel = require('../models/serviceModel');
const ProviderModel = require('../models/providerModel');
const AvailabilityModel = require('../models/availabilityModel');
const {
  timeToMinutes,
  minutesToTime,
  formatTime12Hour,
  getDayOfWeek,
  isDateInPast,
  isDateTimeInPast,
  normalizeDate,
} = require('../utils/dateUtils');

/**
 * Service to compute available time slots for a given service, provider, and date
 */
const SlotService = {
  /**
   * Get availability and time slots
   * @param {Object} params
   * @param {number} params.serviceId
   * @param {number} params.providerId
   * @param {string} params.date - "YYYY-MM-DD"
   * @param {boolean} [params.availableOnly=false]
   */
  async getAvailableSlots({ serviceId, providerId, date, availableOnly = false }) {
    if (!serviceId || !providerId || !date) {
      throw new Error('service_id, provider_id, and date are required parameters.');
    }

    const cleanDate = normalizeDate(date);

    // Rule: Cannot book or check for past dates
    if (isDateInPast(cleanDate)) {
      return {
        date: cleanDate,
        is_past: true,
        message: 'The selected date is in the past.',
        slots: [],
        available_slots_count: 0,
      };
    }

    // 1. Fetch Service
    const service = await ServiceModel.getById(serviceId);
    if (!service || !service.is_active) {
      const err = new Error('Selected service not found or is currently inactive.');
      err.status = 404;
      throw err;
    }

    // 2. Fetch Provider
    const provider = await ProviderModel.getById(providerId);
    if (!provider || !provider.is_active) {
      const err = new Error('Selected provider not found or is currently inactive.');
      err.status = 404;
      throw err;
    }

    // 3. Provider Availability for Day of Week
    const dayOfWeek = getDayOfWeek(cleanDate);
    const schedule = await AvailabilityModel.getByProviderAndDay(providerId, dayOfWeek);

    if (!schedule || !schedule.is_available) {
      return {
        date: cleanDate,
        day_of_week: dayOfWeek,
        provider: { id: provider.id, name: provider.name },
        service: { id: service.id, name: service.name, duration: service.duration },
        is_working_day: false,
        message: `${provider.name} is not available on this day of the week.`,
        slots: [],
        available_slots_count: 0,
      };
    }

    // 4. Fetch existing CONFIRMED bookings for this provider on this date
    // Note: Cancelled bookings are explicitly excluded so the slot becomes available again!
    const existingBookingsRes = await db.query(
      `SELECT id, booking_reference, start_time, end_time
       FROM bookings
       WHERE provider_id = $1
         AND appointment_date = $2
         AND status = 'confirmed'
       ORDER BY start_time ASC`,
      [providerId, cleanDate]
    );

    const existingBookings = existingBookingsRes.rows.map((b) => ({
      ...b,
      startMin: timeToMinutes(b.start_time),
      endMin: timeToMinutes(b.end_time),
    }));

    // 5. Generate candidate time slots
    const schedStartMin = timeToMinutes(schedule.start_time);
    const schedEndMin = timeToMinutes(schedule.end_time);
    const duration = parseInt(service.duration, 10);

    // Slot increment step: default 30 minutes
    const stepMin = 30;
    const slots = [];

    for (let cur = schedStartMin; cur + duration <= schedEndMin; cur += stepMin) {
      const slotStartMin = cur;
      const slotEndMin = cur + duration;

      const slotStartTime = minutesToTime(slotStartMin);
      const slotEndTime = minutesToTime(slotEndMin);

      // Check if slot has already passed today
      const isPast = isDateTimeInPast(cleanDate, slotStartTime);

      // Check for overlap with existing confirmed bookings:
      // (slotStart < existingEnd AND slotEnd > existingStart)
      const isBooked = existingBookings.some((b) => {
        return slotStartMin < b.endMin && slotEndMin > b.startMin;
      });

      let status = 'available';
      let reason = 'Available';

      if (isPast) {
        status = 'past';
        reason = 'Past time';
      } else if (isBooked) {
        status = 'booked';
        reason = 'Booked';
      }

      const isAvailable = status === 'available';

      const slotData = {
        start_time: slotStartTime,
        end_time: slotEndTime,
        display_time: formatTime12Hour(slotStartTime),
        display_end: formatTime12Hour(slotEndTime),
        formatted_range: `${formatTime12Hour(slotStartTime)} - ${formatTime12Hour(slotEndTime)}`,
        is_available: isAvailable,
        status,
        reason,
      };

      if (!availableOnly || isAvailable) {
        slots.push(slotData);
      }
    }

    return {
      date: cleanDate,
      day_of_week: dayOfWeek,
      service: {
        id: service.id,
        name: service.name,
        duration: service.duration,
        price: service.price,
      },
      provider: {
        id: provider.id,
        name: provider.name,
        specialization: provider.specialization,
      },
      operating_hours: {
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        display_start: formatTime12Hour(schedule.start_time),
        display_end: formatTime12Hour(schedule.end_time),
      },
      is_working_day: true,
      slots,
      available_slots_count: slots.filter((s) => s.is_available).length,
    };
  },
};

module.exports = SlotService;
