const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDriverEarningsQuery } = require('../validators/driverEarningsValidator');

test('validateDriverEarningsQuery parses date filters and pagination', () => {
  const result = validateDriverEarningsQuery({
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    page: '2',
    limit: '5'
  });

  assert.equal(result.success, true);
  assert.deepEqual(result.filters, { startDate: '2024-01-01', endDate: '2024-01-31' });
  assert.deepEqual(result.pagination, { page: 2, limit: 5 });
});

test('validateDriverEarningsQuery rejects invalid pagination', () => {
  const result = validateDriverEarningsQuery({ page: '0', limit: '-1' });

  assert.equal(result.success, false);
  assert.match(result.message, /positive integer/i);
});
