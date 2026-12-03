const BookingModel = require('../models/bookingModel');
const UserModel = require('../models/userModel');

const AdminController = {
  async getDashboard(req, res, next) {
    try {
      const stats = await BookingModel.getDashboardStats();
      res.json({
        success: true,
        data: stats,
      });
    } catch (err) {
      next(err);
    }
  },

  async getCustomers(req, res, next) {
    try {
      const customers = await UserModel.getAllCustomers();
      res.json({
        success: true,
        count: customers.length,
        data: customers,
      });
    } catch (err) {
      next(err);
    }
  },

  async getAdmins(req, res, next) {
    try {
      const admins = await UserModel.getAllAdmins();
      res.json({
        success: true,
        count: admins.length,
        data: admins,
      });
    } catch (err) {
      next(err);
    }
  },

  async createAdmin(req, res, next) {
    try {
      const { name, email, phone, password } = req.body;
      const admin = await UserModel.createAdmin({
        name,
        email,
        phone: phone || '',
        password,
      });
      res.status(201).json({
        success: true,
        message: 'Administrator account created successfully.',
        data: { user: admin },
      });
    } catch (err) {
      next(err);
    }
  },

  async getAppointments(req, res, next) {
    try {
      const { customer_email, booking_reference, status, date, provider_id, limit, offset } =
        req.query;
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
};

module.exports = AdminController;
