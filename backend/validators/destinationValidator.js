function validateDestinationQuery(query = {}) {
  const page = Number.parseInt(query.page, 10) || 1;
  const limit = Number.parseInt(query.limit, 10) || 10;
  const sortBy = query.sortBy || 'destinationName';
  const sortOrder = query.sortOrder === 'desc' ? -1 : 1;

  const filters = {};
  if (query.search) {
    filters.destinationName = { $regex: query.search, $options: 'i' };
  }
  if (query.state) {
    filters.state = { $regex: query.state, $options: 'i' };
  }
  if (query.category) {
    filters.category = { $regex: query.category, $options: 'i' };
  }

  return {
    page: Math.max(page, 1),
    limit: Math.min(Math.max(limit, 1), 50),
    filters,
    sort: { [sortBy]: sortOrder }
  };
}

module.exports = {
  validateDestinationQuery
};
