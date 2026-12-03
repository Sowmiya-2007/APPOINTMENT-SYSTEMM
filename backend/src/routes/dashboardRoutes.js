const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { requireAdmin } = require('../middleware/auth');

router.get('/stats', requireAdmin, DashboardController.getStats);

module.exports = router;
