function validateDriverRideRequestQuery(query = {}) {
  const page = Number.parseInt(query.page, 10);
  const limit = Number.parseInt(query.limit, 10);
  const sortBy = typeof query.sortBy === 'string' && query.sortBy.trim() ? query.sortBy.trim() : 'createdAt';
  const sortOrder = typeof query.sortOrder === 'string' && query.sortOrder.trim() ? query.sortOrder.trim().toLowerCase() : 'asc';
  const status = typeof query.status === 'string' && query.status.trim() ? query.status.trim() : undefined;
  const search = typeof query.search === 'string' && query.search.trim() ? query.search.trim() : undefined;

  if (sortOrder !== 'asc' && sortOrder !== 'desc') {
    return {
      success: false,
      message: 'sortOrder must be either asc or desc'
    };
  }

  return {
    success: true,
    pagination: {
      page: Number.isNaN(page) || page < 1 ? 1 : page,
      limit: Number.isNaN(limit) || limit < 1 ? 10 : limit
    },
    sort: {
      sortBy,
      sortOrder
    },
    filter: {
      status,
      search
    }
  };
}

module.exports = {
  validateDriverRideRequestQuery
};
