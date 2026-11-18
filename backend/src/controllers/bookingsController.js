const BookingModel = require('../models/bookingModel');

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

      const bookings = await BookingModel.getAll({
        customer_email,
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

  async getById(req, res, next) {
    try {
      const booking = await BookingModel.getById(req.params.id);
      if (!booking) {
        return res.status(404).json({
          success: false,
          error: `Booking with ID ${req.params.id} not found.`,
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
