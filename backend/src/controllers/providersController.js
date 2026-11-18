const ProviderModel = require('../models/providerModel');
const AvailabilityModel = require('../models/availabilityModel');

const ProvidersController = {
  async getAll(req, res, next) {
    try {
      const activeOnly = req.query.active_only === 'true';
      const providers = await ProviderModel.getAll({ activeOnly });
      res.json({
        success: true,
        count: providers.length,
        data: providers,
      });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const provider = await ProviderModel.getById(req.params.id);
      if (!provider) {
        return res.status(404).json({
          success: false,
          error: `Provider with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        data: provider,
      });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, specialization, email, phone, avatar_url, rating, is_active } = req.body;
      const created = await ProviderModel.create({
        name,
        specialization,
        email,
        phone,
        avatar_url,
        rating: rating !== undefined ? parseFloat(rating) : 4.9,
        is_active: is_active !== undefined ? is_active : true,
      });

      // Initialize default availability Mon-Fri 09:00 - 18:00
      for (let day = 1; day <= 5; day++) {
        await AvailabilityModel.upsert(created.id, day, {
          startTime: '09:00:00',
          endTime: '18:00:00',
          isAvailable: true,
        });
      }

      res.status(201).json({
        success: true,
        message: 'Provider created successfully.',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { name, specialization, email, phone, avatar_url, rating, is_active } = req.body;
      const updated = await ProviderModel.update(req.params.id, {
        name,
        specialization,
        email,
        phone,
        avatar_url,
        rating: rating !== undefined ? parseFloat(rating) : undefined,
        is_active,
      });
      if (!updated) {
        return res.status(404).json({
          success: false,
          error: `Provider with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        message: 'Provider updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const result = await ProviderModel.delete(req.params.id);
      if (!result.provider) {
        return res.status(404).json({
          success: false,
          error: `Provider with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        message: result.deactivated
          ? 'Provider was deactivated because existing bookings reference them.'
          : 'Provider deleted permanently.',
        data: result.provider,
      });
    } catch (err) {
      next(err);
    }
  },

  async getAvailability(req, res, next) {
    try {
      const availability = await AvailabilityModel.getByProvider(req.params.id);
      res.json({
        success: true,
        data: availability,
      });
    } catch (err) {
      next(err);
    }
  },

  async updateAvailability(req, res, next) {
    try {
      const { schedules } = req.body; // array of { day_of_week, start_time, end_time, is_available }
      if (!Array.isArray(schedules)) {
        return res.status(400).json({
          success: false,
          error: 'Expected "schedules" to be an array of day schedules.',
        });
      }

      const updatedSchedules = [];
      for (const item of schedules) {
        const row = await AvailabilityModel.upsert(req.params.id, item.day_of_week, {
          startTime: item.start_time,
          endTime: item.end_time,
          isAvailable: item.is_available,
        });
        updatedSchedules.push(row);
      }

      res.json({
        success: true,
        message: 'Provider availability updated successfully.',
        data: updatedSchedules,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ProvidersController;
