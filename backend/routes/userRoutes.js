const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  updatePassword,
  getUserBookings,
  getUserPayments,
  addVehicle,
  getVehicles
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All user routes are protected

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/password', updatePassword);
router.get('/bookings', getUserBookings);
router.get('/payments', getUserPayments);
router.route('/vehicles').get(getVehicles).post(addVehicle);

module.exports = router;
