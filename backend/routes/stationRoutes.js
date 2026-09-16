const express = require('express');
const router = express.Router();
const {
  getStations,
  getNearbyStations,
  createNearbyStations,
  getStationById,
  createStation,
  updateStation,
  deleteStation
} = require('../controllers/stationController');
const { getStationPorts, addPort } = require('../controllers/portController');
const { getStationSlots } = require('../controllers/slotController');
const { getStationReviews, createReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { stationValidator, reviewValidator } = require('../validators/validators');

// Public routes
router.get('/', getStations);
router.get('/nearby', getNearbyStations);
router.post('/create-nearby', createNearbyStations);
router.get('/:id', getStationById);
router.get('/:stationId/ports', getStationPorts);
router.get('/:stationId/slots', getStationSlots);
router.get('/:stationId/reviews', getStationReviews);

// Protected routes
router.post('/:stationId/reviews', protect, reviewValidator, createReview);

// Admin-only station management
router.post('/', protect, authorize('admin'), stationValidator, createStation);
router.post('/:stationId/ports', protect, authorize('admin'), addPort);
router.put('/:id', protect, authorize('admin'), updateStation);
router.delete('/:id', protect, authorize('admin'), deleteStation);

module.exports = router;
