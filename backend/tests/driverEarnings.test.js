const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDriverEarningsQuery } = require('../validators/driverEarningsValidator');

test('validateDriverEarningsQuery parses date filters and pagination', () => {
  const result = validateDriverEarningsQuery({
    startDate: '2025-01-01',
    endDate: '2025-01-31',
    page: '2',
    limit: '5'
  });

  assert.equal(result.success, true);
  assert.equal(result.filters.startDate, '2025-01-01');
  assert.equal(result.filters.endDate, '2025-01-31');
  assert.equal(result.pagination.page, 2);
  assert.equal(result.pagination.limit, 5);
});

test('validateDriverEarningsQuery rejects invalid pagination', () => {
  const result = validateDriverEarningsQuery({ page: '0', limit: '-1' });

  assert.equal(result.success, false);
  assert.match(result.message, /page|limit/i);
});
