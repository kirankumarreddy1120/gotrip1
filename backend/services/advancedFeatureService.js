function coerceNumber(value, fallback = 0) {
  const numeric = Number.parseFloat(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function buildRouteVisualization(stops = [], source = 'Source', destination = 'Destination') {
  const normalizedStops = (Array.isArray(stops) ? stops : []).map((stop, index) => {
    const distanceKm = coerceNumber(stop.distance ?? stop.distanceKm ?? stop.distanceInKm ?? 0);
    const coordinates = stop.coordinates || { lat: 0, lng: 0 };

    return {
      id: stop.id ?? index + 1,
      name: stop.name || `Stop ${index + 1}`,
      state: stop.state || 'India',
      coordinates: {
        lat: coerceNumber(coordinates.lat ?? coordinates.latitude, 0),
        lng: coerceNumber(coordinates.lng ?? coordinates.longitude, 0)
      },
      distanceKm,
      time: stop.time || `${index + 1}.0h`
    };
  });

  const totalDistanceKm = normalizedStops.reduce((sum, stop) => sum + stop.distanceKm, 0);

  return {
    route: normalizedStops,
    totalDistanceKm,
    summary: {
      start: source,
      destination,
      stopsCount: normalizedStops.length
    }
  };
}

function getAiItineraryRecommendations(source = '', destination = '', selectedStops = []) {
  const stopPool = [
    {
      stop: 'Srisailam',
      reason: 'Best scenic spiritual stop with a strong hill-route profile',
      score: 98
    },
    {
      stop: 'Nagarjuna Sagar',
      reason: 'A peaceful reservoir detour that balances history and water views',
      score: 94
    },
    {
      stop: 'Vijayawada',
      reason: 'Strong food and riverfront stop for a comfortable mid-route break',
      score: 92
    },
    {
      stop: 'Visakhapatnam',
      reason: 'Ideal final coastal arrival with prepared traveller comforts and sea views',
      score: 97
    }
  ];

  const matchedRecommendations = stopPool
    .filter((item) => selectedStops.includes(item.stop) || item.stop === destination)
    .sort((left, right) => right.score - left.score)
    .map((item) => ({
      stop: item.stop,
      reason: item.reason,
      score: item.score,
      source,
      destination
    }));

  if (matchedRecommendations.length > 0) {
    return {
      source,
      destination,
      recommendations: matchedRecommendations
    };
  }

  return {
    source,
    destination,
    recommendations: stopPool
      .filter((item) => item.stop !== destination)
      .slice(0, 2)
      .map((item) => ({
        stop: item.stop,
        reason: item.reason,
        score: item.score,
        source,
        destination
      }))
  };
}

function deriveLocationPayload(payload = {}) {
  return {
    tripId: payload.tripId || 'unassigned-trip',
    latitude: coerceNumber(payload.latitude, 0),
    longitude: coerceNumber(payload.longitude, 0),
    speed: coerceNumber(payload.speed, 0),
    timestamp: payload.timestamp || new Date().toISOString()
  };
}

function bindRealtimeTrips(io) {
  if (!io) {
    return;
  }

  io.on('connection', (socket) => {
    socket.on('join-trip', (tripId) => {
      if (tripId) {
        socket.join(String(tripId));
      }
    });

    socket.on('trip-location-update', (payload) => {
      const normalized = deriveLocationPayload(payload);
      io.to(String(normalized.tripId)).emit('trip-location-update', normalized);
    });

    socket.on('schedule-ride-update', (payload) => {
      if (payload?.tripId) {
        io.to(String(payload.tripId)).emit('schedule-ride-update', payload);
      }
    });
  });
}

module.exports = {
  buildRouteVisualization,
  getAiItineraryRecommendations,
  deriveLocationPayload,
  bindRealtimeTrips
};
