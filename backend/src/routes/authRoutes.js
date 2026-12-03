const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticateUser } = require('../middleware/auth');
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} = require('../middleware/validation');

router.post('/register', validateRegister, AuthController.register);
router.post('/login', validateLogin, AuthController.login);
router.post('/admin/login', validateLogin, AuthController.adminLogin);
router.post('/customer/login', validateLogin, AuthController.customerLogin);
router.post('/logout', AuthController.logout);
router.get('/me', authenticateUser, AuthController.me);
router.post('/forgot-password', validateForgotPassword, AuthController.forgotPassword);
router.post('/reset-password', validateResetPassword, AuthController.resetPassword);

module.exports = router;
