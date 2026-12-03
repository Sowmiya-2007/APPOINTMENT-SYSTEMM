const BookingModel = require('../models/bookingModel');

function ownsBooking(user, booking) {
  if (!user || !booking) return false;
  if (booking.user_id && booking.user_id === user.id) return true;
  return booking.customer_email.toLowerCase() === user.email.toLowerCase();
}

const BookingsController = {
  async create(req, res, next) {
    try {
      const {
        customer_name,
        customer_email,
        customer_phone,
        service_id,
        provider_id,
        appointment_date,
        start_time,
        notes,
      } = req.body;

      const booking = await BookingModel.createBooking({
        customer_name,
        customer_email,
        customer_phone,
        service_id: parseInt(service_id, 10),
        provider_id: parseInt(provider_id, 10),
        appointment_date,
        start_time,
        notes,
        user_id: req.user?.id || null,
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

  async getAll(req, res, next) {
    try {
      const {
        customer_email,
        booking_reference,
        status,
        date,
        provider_id,
        limit,
        offset,
      } = req.query;

      const isCustomer = req.user && req.user.role === 'CUSTOMER';

      const bookings = await BookingModel.getAll({
        user_id: isCustomer ? req.user.id : undefined,
        customer_email: isCustomer ? req.user.email : customer_email,
        booking_reference,
        status,
        date,
        provider_id: provider_id ? parseInt(provider_id, 10) : undefined,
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

  async getMyBookings(req, res, next) {
    try {
      const { booking_reference, status, date, limit, offset } = req.query;
      const isAdmin = req.user.role === 'ADMIN';

      const bookings = await BookingModel.getAll({
        user_id: isAdmin ? undefined : req.user.id,
        customer_email: isAdmin ? req.query.customer_email : req.user.email,
        booking_reference,
        status,
        date,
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

  async getById(req, res, next) {
    try {
      const booking = await BookingModel.getById(req.params.id);
      if (!booking) {
        return res.status(404).json({
          success: false,
          error: `Booking with ID ${req.params.id} not found.`,
        });
      }

      if (req.user && req.user.role === 'CUSTOMER' && !ownsBooking(req.user, booking)) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: You can only view your own appointments.',
        });
      }

      res.json({
        success: true,
        data: booking,
      });
    } catch (err) {
      next(err);
    }
  },

  async getByReference(req, res, next) {
    try {
      const booking = await BookingModel.getByReference(req.params.reference);
      if (!booking) {
        return res.status(404).json({
          success: false,
          error: `Booking with reference ${req.params.reference} not found.`,
        });
      }

      if (req.user && req.user.role === 'CUSTOMER' && !ownsBooking(req.user, booking)) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: You can only view your own appointments.',
        });
      }

      res.json({
        success: true,
        data: booking,
      });
    } catch (err) {
      next(err);
    }
  },

  async cancel(req, res, next) {
    try {
      const { reason } = req.body;
      if (req.user && req.user.role !== 'ADMIN') {
        const existing = await BookingModel.getById(req.params.id);
        if (!existing) {
          return res.status(404).json({
            success: false,
            error: 'Booking not found.',
          });
        }
        if (!ownsBooking(req.user, existing)) {
          return res.status(403).json({
            success: false,
            error: 'Forbidden: You can only cancel your own appointments.',
          });
        }
      }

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

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const updated = await BookingModel.updateStatus(req.params.id, status);
      if (!updated) {
        return res.status(404).json({
          success: false,
          error: `Booking with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        message: `Booking status updated to ${status}.`,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = BookingsController;
