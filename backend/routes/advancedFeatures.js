const express = require('express');
const { authenticate } = require('../middlewares/auth');
const {
  buildRouteVisualization,
  getAiItineraryRecommendations,
  deriveLocationPayload
} = require('../services/advancedFeatureService');

const router = express.Router();

router.get('/route-visualization', authenticate, (req, res) => {
  const stops = Array.isArray(req.query.stops) ? req.query.stops : [];
  const source = String(req.query.source || 'Hyderabad');
  const destination = String(req.query.destination || 'Visakhapatnam');

  const payload = buildRouteVisualization(
    stops.map((stop) => ({
      name: stop,
      distance: 0
    })),
    source,
    destination
  );

  return res.status(200).json({ success: true, data: payload });
});

router.get('/ai-itinerary-recommendations', authenticate, (req, res) => {
  const source = String(req.query.source || 'Hyderabad');
  const destination = String(req.query.destination || 'Visakhapatnam');
  const selectedStops = String(req.query.selectedStops || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const payload = getAiItineraryRecommendations(source, destination, selectedStops);
  return res.status(200).json({ success: true, data: payload });
});

router.post('/broadcast-location', authenticate, (req, res) => {
  const payload = deriveLocationPayload(req.body || {});
  return res.status(200).json({ success: true, data: payload });
});

module.exports = router;
