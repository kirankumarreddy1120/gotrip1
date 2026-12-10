const { validateWishlistPayload } = require('../validators/wishlistValidator');
const { getWishlist, addToWishlist, removeFromWishlist } = require('../services/wishlistService');

async function getTravellerWishlistController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const wishlist = await getWishlist(req.user.sub);

    return res.status(200).json({ success: true, data: wishlist });
  } catch (error) {
    return next(error);
  }
}

async function addTravellerWishlistController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const validation = validateWishlistPayload(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const wishlist = await addToWishlist(req.user.sub, validation.destinationId);

    return res.status(201).json({ success: true, data: wishlist });
  } catch (error) {
    return next(error);
  }
}

async function removeTravellerWishlistController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const wishlist = await removeFromWishlist(req.user.sub, req.params.id);

    return res.status(200).json({ success: true, data: wishlist });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTravellerWishlistController,
  addTravellerWishlistController,
  removeTravellerWishlistController
};
