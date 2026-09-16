const express = require('express');
const router = express.Router();
const {
  getDashboardMetrics,
  getAllUsers,
  toggleUserStatus,
  getAllBookings,
  getAllPayments,
  getAnalytics
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin')); // All admin routes require admin role

router.get('/dashboard', getDashboardMetrics);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/bookings', getAllBookings);
router.get('/payments', getAllPayments);
router.get('/analytics', getAnalytics);

module.exports = router;
