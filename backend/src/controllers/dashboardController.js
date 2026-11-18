const BookingModel = require('../models/bookingModel');

const DashboardController = {
  async getStats(req, res, next) {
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
};

module.exports = DashboardController;
