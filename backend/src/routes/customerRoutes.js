const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customerController');
const { authenticateUser, authorizeCustomer } = require('../middleware/auth');
const { validateCreateBooking, validateProfileUpdate } = require('../middleware/validation');

// Protect all /api/customer/* endpoints strictly for CUSTOMER role
router.use(authenticateUser, authorizeCustomer);

router.get('/profile', CustomerController.getProfile);
router.put('/profile', validateProfileUpdate, CustomerController.updateProfile);

router.get('/appointments', CustomerController.getAppointments);
router.post('/appointments', validateCreateBooking, CustomerController.createAppointment);
router.patch('/appointments/:id/cancel', CustomerController.cancelAppointment);

module.exports = router;
