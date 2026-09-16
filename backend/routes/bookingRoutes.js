const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookingById,
  cancelBooking,
  getAllBookings
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { bookingValidator } = require('../validators/validators');

router.use(protect); // All booking routes require authentication

router.route('/')
  .post(bookingValidator, createBooking)
  .get(getAllBookings);

router.route('/:id')
  .get(getBookingById);

router.put('/:id/cancel', cancelBooking);

module.exports = router;
