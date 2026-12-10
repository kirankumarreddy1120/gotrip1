const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getTravellerProfileController, updateTravellerProfileController } = require('../controllers/travellerProfileController');
const { getTravellerDestinationsController, getTravellerDestinationByIdController } = require('../controllers/destinationController');
const { getTravellerTouristPlacesController, getTravellerTouristPlaceByIdController } = require('../controllers/touristPlaceController');
const { getTravellerWishlistController, addTravellerWishlistController, removeTravellerWishlistController } = require('../controllers/wishlistController');

const router = express.Router();

router.get('/profile', authenticate, getTravellerProfileController);
router.put('/profile', authenticate, updateTravellerProfileController);
router.get('/destinations', authenticate, getTravellerDestinationsController);
router.get('/destinations/:id', authenticate, getTravellerDestinationByIdController);
router.get('/tourist-places', authenticate, getTravellerTouristPlacesController);
router.get('/tourist-places/:id', authenticate, getTravellerTouristPlaceByIdController);
router.post('/wishlist', authenticate, addTravellerWishlistController);
router.delete('/wishlist/:id', authenticate, removeTravellerWishlistController);
router.get('/wishlist', authenticate, getTravellerWishlistController);

module.exports = router;
