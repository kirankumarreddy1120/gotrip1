function validateDriverEarningsQuery(query = {}) {
  const page = Number.parseInt(query.page, 10);
  const limit = Number.parseInt(query.limit, 10);
  const startDate = typeof query.startDate === 'string' && query.startDate.trim() ? query.startDate.trim() : undefined;
  const endDate = typeof query.endDate === 'string' && query.endDate.trim() ? query.endDate.trim() : undefined;

  if ((Number.isNaN(page) || page < 1) && query.page !== undefined) {
    return {
      success: false,
      message: 'page must be a positive integer'
    };
  }

  if ((Number.isNaN(limit) || limit < 1) && query.limit !== undefined) {
    return {
      success: false,
      message: 'limit must be a positive integer'
    };
  }

  return {
    success: true,
    filters: {
      startDate,
      endDate
    },
    pagination: {
      page: Number.isNaN(page) || page < 1 ? 1 : page,
      limit: Number.isNaN(limit) || limit < 1 ? 10 : limit
    }
  };
}

module.exports = {
  validateDriverEarningsQuery
};
