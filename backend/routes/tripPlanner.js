const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { createTripPlanController, getTripPlanController, updateTripPlanController, deleteTripPlanController } = require('../controllers/tripPlannerController');

const router = express.Router();

router.post('/', authenticate, createTripPlanController);
router.get('/:id', authenticate, getTripPlanController);
router.put('/:id', authenticate, updateTripPlanController);
router.delete('/:id', authenticate, deleteTripPlanController);

module.exports = router;
