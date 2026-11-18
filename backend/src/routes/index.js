const express = require('express');
const router = express.Router();

const servicesRoutes = require('./servicesRoutes');
const providersRoutes = require('./providersRoutes');
const availabilityRoutes = require('./availabilityRoutes');
const bookingsRoutes = require('./bookingsRoutes');
const dashboardRoutes = require('./dashboardRoutes');

router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Appointment Booking System API',
    timestamp: new Date().toISOString(),
  });
});

router.use('/services', servicesRoutes);
router.use('/providers', providersRoutes);
router.use('/availability', availabilityRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
