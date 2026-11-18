const ServiceModel = require('../models/serviceModel');

const ServicesController = {
  async getAll(req, res, next) {
    try {
      const activeOnly = req.query.active_only === 'true';
      const services = await ServiceModel.getAll({ activeOnly });
      res.json({
        success: true,
        count: services.length,
        data: services,
      });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const service = await ServiceModel.getById(req.params.id);
      if (!service) {
        return res.status(404).json({
          success: false,
          error: `Service with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        data: service,
      });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, description, duration, price, category, image_url, is_active } = req.body;
      const created = await ServiceModel.create({
        name,
        description,
        duration: parseInt(duration, 10),
        price: parseFloat(price),
        category,
        image_url,
        is_active: is_active !== undefined ? is_active : true,
      });
      res.status(201).json({
        success: true,
        message: 'Service created successfully.',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { name, description, duration, price, category, image_url, is_active } = req.body;
      const updated = await ServiceModel.update(req.params.id, {
        name,
        description,
        duration: duration !== undefined ? parseInt(duration, 10) : undefined,
        price: price !== undefined ? parseFloat(price) : undefined,
        category,
        image_url,
        is_active,
      });
      if (!updated) {
        return res.status(404).json({
          success: false,
          error: `Service with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        message: 'Service updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const result = await ServiceModel.delete(req.params.id);
      if (!result.service) {
        return res.status(404).json({
          success: false,
          error: `Service with ID ${req.params.id} not found.`,
        });
      }
      res.json({
        success: true,
        message: result.deactivated
          ? 'Service was deactivated because existing bookings reference it.'
          : 'Service deleted permanently.',
        data: result.service,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ServicesController;
