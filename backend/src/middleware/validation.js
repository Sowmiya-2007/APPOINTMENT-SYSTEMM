const { body, query, param, validationResult } = require('express-validator');

/**
 * Middleware to check validation results and return formatted 400 response
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    return res.status(400).json({
      success: false,
      error: 'Validation failed for one or more fields.',
      errors: errorList,
    });
  }
  next();
};

const validateCreateBooking = [
  body('customer_name')
    .trim()
    .notEmpty().withMessage('Customer name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Customer name must be between 2 and 100 characters.'),

  body('customer_email')
    .trim()
    .notEmpty().withMessage('Customer email is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .toLowerCase(),

  body('customer_phone')
    .trim()
    .notEmpty().withMessage('Customer phone number is required.')
    .matches(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/)
    .withMessage('Please provide a valid phone number (e.g., +1 555-123-4567 or 5551234567).'),

  body('service_id')
    .notEmpty().withMessage('Service ID is required.')
    .isInt({ min: 1 }).withMessage('Service ID must be a positive integer.'),

  body('provider_id')
    .notEmpty().withMessage('Provider ID is required.')
    .isInt({ min: 1 }).withMessage('Provider ID must be a positive integer.'),

  body('appointment_date')
    .notEmpty().withMessage('Appointment date is required.')
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Appointment date must be in YYYY-MM-DD format.'),

  body('start_time')
    .notEmpty().withMessage('Start time is required.')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/).withMessage('Start time must be in HH:MM or HH:MM:SS format.'),

  body('notes')
    .optional()
    .isString().withMessage('Notes must be a string.')
    .isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters.'),

  handleValidationErrors,
];

const validateAvailabilityQuery = [
  query('service_id')
    .notEmpty().withMessage('Query parameter "service_id" is required.')
    .isInt({ min: 1 }).withMessage('service_id must be a positive integer.'),

  query('provider_id')
    .notEmpty().withMessage('Query parameter "provider_id" is required.')
    .isInt({ min: 1 }).withMessage('provider_id must be a positive integer.'),

  query('date')
    .notEmpty().withMessage('Query parameter "date" is required.')
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be in YYYY-MM-DD format.'),

  handleValidationErrors,
];

const validateService = [
  body('name')
    .trim()
    .notEmpty().withMessage('Service name is required.')
    .isLength({ max: 150 }).withMessage('Service name cannot exceed 150 characters.'),

  body('description')
    .optional()
    .isString(),

  body('duration')
    .notEmpty().withMessage('Duration is required.')
    .isInt({ min: 5, max: 480 }).withMessage('Duration must be between 5 and 480 minutes.'),

  body('price')
    .notEmpty().withMessage('Price is required.')
    .isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),

  body('category')
    .optional()
    .isString().withMessage('Category must be a string.'),

  body('is_active')
    .optional()
    .isBoolean().withMessage('is_active must be a boolean.'),

  handleValidationErrors,
];

const validateProvider = [
  body('name')
    .trim()
    .notEmpty().withMessage('Provider name is required.')
    .isLength({ max: 150 }).withMessage('Provider name cannot exceed 150 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Provider email is required.')
    .isEmail().withMessage('Provider email must be a valid email.')
    .toLowerCase(),

  body('specialization')
    .optional()
    .isString(),

  body('phone')
    .optional()
    .isString(),

  body('is_active')
    .optional()
    .isBoolean().withMessage('is_active must be a boolean.'),

  handleValidationErrors,
];

const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .toLowerCase(),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/)
    .withMessage('Please provide a valid phone number.'),

  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters long.'),

  handleValidationErrors,
];

const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .toLowerCase(),

  body('password')
    .notEmpty().withMessage('Password is required.'),

  handleValidationErrors,
];

const validateForgotPassword = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .toLowerCase(),

  handleValidationErrors,
];

const validateResetPassword = [
  body('token')
    .trim()
    .notEmpty().withMessage('Reset token is required.'),

  body('password')
    .notEmpty().withMessage('New password is required.')
    .isLength({ min: 6, max: 100 }).withMessage('New password must be at least 6 characters long.'),

  handleValidationErrors,
];

const validateProfileUpdate = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/)
    .withMessage('Please provide a valid phone number.'),

  handleValidationErrors,
];

const validateCreateAdmin = [
  body('name')
    .trim()
    .notEmpty().withMessage('Admin name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Admin email is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .toLowerCase(),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/)
    .withMessage('Please provide a valid phone number.'),

  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters long.'),

  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateCreateBooking,
  validateAvailabilityQuery,
  validateService,
  validateProvider,
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateProfileUpdate,
  validateCreateAdmin,
};
