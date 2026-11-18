const express = require('express');
const router = express.Router();
const BookingsController = require('../controllers/bookingsController');
const { validateCreateBooking } = require('../middleware/validation');
const { requireAdmin } = require('../middleware/auth');

router.post('/', validateCreateBooking, BookingsController.create);
router.get('/', BookingsController.getAll);
router.get('/reference/:reference', BookingsController.getByReference);
router.get('/:id', BookingsController.getById);
router.patch('/:id/cancel', BookingsController.cancel);
router.patch('/:id/status', requireAdmin, BookingsController.updateStatus);

module.exports = router;
