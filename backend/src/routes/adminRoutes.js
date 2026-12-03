const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const ServicesController = require('../controllers/servicesController');
const ProvidersController = require('../controllers/providersController');
const BookingsController = require('../controllers/bookingsController');
const { authenticateUser, authorizeAdmin } = require('../middleware/auth');
const { validateService, validateProvider, validateCreateAdmin } = require('../middleware/validation');

// Protect all /api/admin/* endpoints strictly for ADMIN role
router.use(authenticateUser, authorizeAdmin);

// Dashboard, Customers & Admins
router.get('/dashboard', AdminController.getDashboard);
router.get('/customers', AdminController.getCustomers);
router.get('/admins', AdminController.getAdmins);
router.post('/admins', validateCreateAdmin, AdminController.createAdmin);

// Appointments management
router.get('/appointments', AdminController.getAppointments);
router.patch('/appointments/:id/status', BookingsController.updateStatus);
router.patch('/appointments/:id/cancel', BookingsController.cancel);

// Services management
router.get('/services', ServicesController.getAll);
router.post('/services', validateService, ServicesController.create);
router.put('/services/:id', validateService, ServicesController.update);
router.delete('/services/:id', ServicesController.delete);

// Providers & Availability management
router.get('/providers', ProvidersController.getAll);
router.post('/providers', validateProvider, ProvidersController.create);
router.put('/providers/:id', validateProvider, ProvidersController.update);
router.delete('/providers/:id', ProvidersController.delete);
router.get('/providers/:id/availability', ProvidersController.getAvailability);
router.put('/providers/:id/availability', ProvidersController.updateAvailability);

module.exports = router;
