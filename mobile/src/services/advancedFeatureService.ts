import api from './api';

export const advancedFeatureService = {
  getItineraryRecommendations: async (source: string, destination: string, selectedStops: string[]) =>
    api.get('/advanced-features/ai-itinerary-recommendations', {
      params: {
        source,
        destination,
        selectedStops: selectedStops.join(',')
      }
    }),

  getRouteVisualization: async (source: string, destination: string, stops: string[]) =>
    api.get('/advanced-features/route-visualization', {
      params: {
        source,
        destination,
        stops
      }
    })
};
