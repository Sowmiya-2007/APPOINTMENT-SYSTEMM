const express = require('express');
const router = express.Router();
const ProvidersController = require('../controllers/providersController');
const { validateProvider } = require('../middleware/validation');
const { requireAdmin } = require('../middleware/auth');

router.get('/', ProvidersController.getAll);
router.get('/:id', ProvidersController.getById);
router.post('/', requireAdmin, validateProvider, ProvidersController.create);
router.put('/:id', requireAdmin, validateProvider, ProvidersController.update);
router.delete('/:id', requireAdmin, ProvidersController.delete);

router.get('/:id/availability', ProvidersController.getAvailability);
router.put('/:id/availability', requireAdmin, ProvidersController.updateAvailability);

module.exports = router;
