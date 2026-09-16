const express = require('express');
const router = express.Router();
const { updatePort, deletePort } = require('../controllers/portController');
const { getPortSlots } = require('../controllers/slotController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/:portId/slots', getPortSlots);
router.put('/:id', protect, authorize('admin'), updatePort);
router.delete('/:id', protect, authorize('admin'), deletePort);

module.exports = router;
