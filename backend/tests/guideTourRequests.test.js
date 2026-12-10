const test = require('node:test');
const assert = require('node:assert/strict');
const { validateGuideTourRequestQuery } = require('../validators/guideTourRequestValidator');

test('validateGuideTourRequestQuery parses pagination, sorting, and filtering', () => {
  const result = validateGuideTourRequestQuery({
    page: '2',
    limit: '5',
    sortBy: 'travelDate',
    sortOrder: 'desc',
    status: 'confirmed',
    search: 'Bali'
  });

  assert.equal(result.success, true);
  assert.deepEqual(result.pagination, { page: 2, limit: 5 });
  assert.deepEqual(result.sort, { sortBy: 'travelDate', sortOrder: 'desc' });
  assert.deepEqual(result.filter, { status: 'confirmed', search: 'Bali' });
});

test('validateGuideTourRequestQuery rejects invalid sort order', () => {
  const result = validateGuideTourRequestQuery({ sortOrder: 'sideways' });

  assert.equal(result.success, false);
  assert.match(result.message, /sortOrder/i);
});
