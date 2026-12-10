const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDriverRideRequestQuery } = require('../validators/driverRideRequestValidator');

test('validateDriverRideRequestQuery parses pagination, sorting, and filtering', () => {
  const result = validateDriverRideRequestQuery({
    page: '2',
    limit: '5',
    sortBy: 'travelDate',
    sortOrder: 'desc',
    status: 'pending',
    search: 'Goa'
  });

  assert.equal(result.success, true);
  assert.equal(result.pagination.page, 2);
  assert.equal(result.pagination.limit, 5);
  assert.equal(result.sort.sortBy, 'travelDate');
  assert.equal(result.sort.sortOrder, 'desc');
  assert.equal(result.filter.status, 'pending');
  assert.equal(result.filter.search, 'Goa');
});

test('validateDriverRideRequestQuery rejects invalid sort order', () => {
  const result = validateDriverRideRequestQuery({
    sortOrder: 'sideways'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /sortOrder/i);
});
