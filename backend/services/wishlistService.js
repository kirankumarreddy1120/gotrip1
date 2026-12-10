const { Traveller, Destination } = require('../models');

async function getWishlist(userId) {
  const traveller = await Traveller.findById(userId).populate('wishlist');

  if (!traveller) {
    const error = new Error('Traveller not found');
    error.statusCode = 404;
    throw error;
  }

  return traveller.wishlist;
}

async function addToWishlist(userId, destinationId) {
  const traveller = await Traveller.findById(userId);
  if (!traveller) {
    const error = new Error('Traveller not found');
    error.statusCode = 404;
    throw error;
  }

  const destination = await Destination.findById(destinationId);
  if (!destination) {
    const error = new Error('Destination not found');
    error.statusCode = 404;
    throw error;
  }

  const alreadyExists = traveller.wishlist.some((id) => id.toString() === destinationId);
  if (alreadyExists) {
    const error = new Error('Destination already in wishlist');
    error.statusCode = 409;
    throw error;
  }

  traveller.wishlist.push(destinationId);
  await traveller.save();

  return traveller.wishlist;
}

async function removeFromWishlist(userId, destinationId) {
  const traveller = await Traveller.findById(userId);
  if (!traveller) {
    const error = new Error('Traveller not found');
    error.statusCode = 404;
    throw error;
  }

  const initialLength = traveller.wishlist.length;
  traveller.wishlist = traveller.wishlist.filter((id) => id.toString() !== destinationId);

  if (traveller.wishlist.length === initialLength) {
    const error = new Error('Destination not found in wishlist');
    error.statusCode = 404;
    throw error;
  }

  await traveller.save();
  return traveller.wishlist;
}

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist
};
