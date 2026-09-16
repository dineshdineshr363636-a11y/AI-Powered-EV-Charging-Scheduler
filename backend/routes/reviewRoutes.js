const express = require('express');
const router = express.Router();
const { createReview, getStationReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { reviewValidator } = require('../validators/validators');

router.post('/', protect, reviewValidator, createReview);
router.get('/station/:stationId', getStationReviews);

module.exports = router;
