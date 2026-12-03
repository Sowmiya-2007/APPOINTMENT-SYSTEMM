const express = require('express');
const router = express.Router();
const BookingsController = require('../controllers/bookingsController');
const { validateCreateBooking } = require('../middleware/validation');
const { authenticateUser, authorizeAdmin, optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, validateCreateBooking, BookingsController.create);
router.get('/my', authenticateUser, BookingsController.getMyBookings);
router.get('/', optionalAuth, BookingsController.getAll);
router.get('/reference/:reference', optionalAuth, BookingsController.getByReference);
router.get('/:id', optionalAuth, BookingsController.getById);
router.patch('/:id/cancel', optionalAuth, BookingsController.cancel);
router.patch('/:id/status', authenticateUser, authorizeAdmin, BookingsController.updateStatus);

module.exports = router;
