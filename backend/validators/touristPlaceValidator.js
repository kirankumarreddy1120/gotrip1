function validateTouristPlaceQuery(query = {}) {
  const page = Number.parseInt(query.page, 10) || 1;
  const limit = Number.parseInt(query.limit, 10) || 10;
  const minRating = Number.parseFloat(query.rating) || null;

  const filters = {};
  if (query.search) {
    filters.name = { $regex: query.search, $options: 'i' };
  }
  if (query.category) {
    filters.category = { $regex: query.category, $options: 'i' };
  }
  if (query.destination) {
    filters.destination = query.destination;
  }
  if (minRating !== null) {
    filters.rating = { $gte: minRating };
  }

  return {
    page: Math.max(page, 1),
    limit: Math.min(Math.max(limit, 1), 50),
    filters
  };
}

module.exports = {
  validateTouristPlaceQuery
};
