const Review = require('../models/Review');
const Station = require('../models/Station');

// @desc    Create a review for a station
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res, next) => {
  try {
    const { stationId, bookingId, rating, comment } = req.body;

    const station = await Station.findById(stationId);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    const review = await Review.create({
      userId: req.user.id,
      stationId,
      bookingId,
      rating,
      comment
    });

    // Recalculate station average rating
    const reviews = await Review.find({ stationId });
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

    station.rating = Math.round(avgRating * 10) / 10;
    station.totalRatings = reviews.length;
    await station.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      data: review
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for a station
// @route   GET /api/stations/:stationId/reviews
// @access  Public
exports.getStationReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ stationId: req.params.stationId })
      .populate('userId', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    next(err);
  }
};
