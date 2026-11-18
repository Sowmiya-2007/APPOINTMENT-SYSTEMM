const SlotService = require('../services/slotService');

const AvailabilityController = {
  async getAvailability(req, res, next) {
    try {
      const { service_id, provider_id, date, available_only } = req.query;

      const result = await SlotService.getAvailableSlots({
        serviceId: parseInt(service_id, 10),
        providerId: parseInt(provider_id, 10),
        date: date,
        availableOnly: available_only === 'true',
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AvailabilityController;
