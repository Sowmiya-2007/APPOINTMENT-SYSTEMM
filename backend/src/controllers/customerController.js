const BookingModel = require('../models/bookingModel');
const UserModel = require('../models/userModel');

function ownsBooking(user, booking) {
  if (!user || !booking) return false;
  if (booking.user_id && booking.user_id === user.id) return true;
  return booking.customer_email.toLowerCase() === user.email.toLowerCase();
}

const CustomerController = {
  async getProfile(req, res) {
    res.json({
      success: true,
      data: {
        user: req.user,
      },
    });
  },

  async updateProfile(req, res, next) {
    try {
      // Strictly allow updating name and phone only — never role or email
      const { name, phone } = req.body;
      const updated = await UserModel.updateProfile(req.user.id, { name, phone });
      res.json({
        success: true,
        message: 'Profile updated successfully.',
        data: { user: updated },
      });
    } catch (err) {
      next(err);
    }
  },

  async getAppointments(req, res, next) {
    try {
      const { status, date, booking_reference, limit, offset } = req.query;
      // Strictly scope to the authenticated customer; ignore any external customer_email param
      const bookings = await BookingModel.getAll({
        user_id: req.user.id,
        customer_email: req.user.email,
        status,
        date,
        booking_reference,
        limit: limit ? parseInt(limit, 10) : 100,
        offset: offset ? parseInt(offset, 10) : 0,
      });

      res.json({
        success: true,
        count: bookings.length,
        data: bookings,
      });
    } catch (err) {
      next(err);
    }
  },

  async createAppointment(req, res, next) {
    try {
      const {
        customer_name,
        customer_phone,
        service_id,
        provider_id,
        appointment_date,
        start_time,
        notes,
      } = req.body;

      const booking = await BookingModel.createBooking({
        customer_name: customer_name || req.user.name,
        customer_email: req.user.email,
        customer_phone: customer_phone || req.user.phone,
        service_id: parseInt(service_id, 10),
        provider_id: parseInt(provider_id, 10),
        appointment_date,
        start_time,
        notes,
        user_id: req.user.id,
      });

      res.status(201).json({
        success: true,
        message: 'Appointment successfully booked! Confirmation reference generated.',
        data: booking,
      });
    } catch (err) {
      next(err);
    }
  },

  async cancelAppointment(req, res, next) {
    try {
      const existing = await BookingModel.getById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          error: 'Appointment not found.',
        });
      }

      if (!ownsBooking(req.user, existing)) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: You can only cancel your own appointments.',
        });
      }

      const { reason } = req.body;
      const cancelled = await BookingModel.cancelBooking(req.params.id, reason);

      res.json({
        success: true,
        message: 'Appointment cancelled successfully. The time slot is now available again.',
        data: cancelled,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = CustomerController;
