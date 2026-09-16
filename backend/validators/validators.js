const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array()
    });
  }
  next();
};

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('phone').optional().trim(),
  validate
];

const loginValidator = [
  body('email').isEmail().withMessage('Please provide a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

const stationValidator = [
  body('name').trim().notEmpty().withMessage('Station name is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('latitude').isFloat().withMessage('Valid latitude is required'),
  body('longitude').isFloat().withMessage('Valid longitude is required'),
  body('pricing').isFloat({ min: 0 }).withMessage('Pricing must be a positive number'),
  validate
];

const bookingValidator = [
  body('stationId').notEmpty().withMessage('Station ID is required'),
  body('portId').notEmpty().withMessage('Port ID is required'),
  body('slotId').notEmpty().withMessage('Slot ID is required'),
  body('bookingDate').notEmpty().withMessage('Booking date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime').notEmpty().withMessage('End time is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Valid amount is required'),
  validate
];

const reviewValidator = [
  body('stationId').notEmpty().withMessage('Station ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5'),
  body('comment').trim().notEmpty().withMessage('Comment is required'),
  validate
];

module.exports = {
  validate,
  registerValidator,
  loginValidator,
  stationValidator,
  bookingValidator,
  reviewValidator
};
