const express = require('express');
const router = express.Router();
const {
  getStationPrediction,
  getStationCongestion,
  getRecommendations,
  predict,
  getForecast
} = require('../controllers/aiController');

router.get('/recommendations', getRecommendations);
router.get('/prediction/:stationId', getStationPrediction);
router.get('/congestion/:stationId', getStationCongestion);
router.get('/forecast/:stationId', getForecast);
router.post('/predict', predict);

module.exports = router;
