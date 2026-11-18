const express = require('express');
const router = express.Router();
const ServicesController = require('../controllers/servicesController');
const { validateService } = require('../middleware/validation');
const { requireAdmin } = require('../middleware/auth');

router.get('/', ServicesController.getAll);
router.get('/:id', ServicesController.getById);
router.post('/', requireAdmin, validateService, ServicesController.create);
router.put('/:id', requireAdmin, validateService, ServicesController.update);
router.delete('/:id', requireAdmin, ServicesController.delete);

module.exports = router;
