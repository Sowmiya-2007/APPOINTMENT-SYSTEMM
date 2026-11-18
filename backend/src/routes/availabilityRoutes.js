const express = require('express');
const router = express.Router();
const AvailabilityController = require('../controllers/availabilityController');
const { validateAvailabilityQuery } = require('../middleware/validation');

router.get('/', validateAvailabilityQuery, AvailabilityController.getAvailability);

module.exports = router;
