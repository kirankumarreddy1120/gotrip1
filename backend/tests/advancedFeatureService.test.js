const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildRouteVisualization,
  getAiItineraryRecommendations,
  deriveLocationPayload
} = require('../services/advancedFeatureService');

test('buildRouteVisualization returns normalized route data from selected places', () => {
  const result = buildRouteVisualization([
    { name: 'Hyderabad', state: 'Telangana', coordinates: { lat: 17.385, lng: 78.4867 }, distance: 0 },
    { name: 'Srisailam', state: 'Andhra Pradesh', coordinates: { lat: 16.0739, lng: 78.8687 }, distance: 220 },
    { name: 'Visakhapatnam', state: 'Andhra Pradesh', coordinates: { lat: 17.6868, lng: 83.2185 }, distance: 340 }
  ], 'Hyderabad', 'Visakhapatnam');

  assert.equal(result.route.length, 3);
  assert.equal(result.totalDistanceKm, 560);
  assert.equal(result.summary.start, 'Hyderabad');
  assert.equal(result.summary.destination, 'Visakhapatnam');
});

test('getAiItineraryRecommendations returns a ranked recommendation list', () => {
  const result = getAiItineraryRecommendations('Hyderabad', 'Visakhapatnam', ['Srisailam', 'Nagarjuna Sagar']);

  assert.ok(result.recommendations.length >= 2);
  assert.equal(result.recommendations[0].stop, 'Srisailam');
  assert.ok(result.recommendations.some((item) => item.stop === 'Nagarjuna Sagar'));
});

test('deriveLocationPayload normalizes live location payloads for realtime broadcasting', () => {
  const result = deriveLocationPayload({ tripId: 'trip-1', latitude: '17.385', longitude: '78.4867', speed: '25' });

  assert.equal(result.tripId, 'trip-1');
  assert.equal(result.latitude, 17.385);
  assert.equal(result.longitude, 78.4867);
  assert.equal(result.speed, 25);
});
