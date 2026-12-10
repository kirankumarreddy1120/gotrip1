import api from './api';

export interface TripPlanPayload {
  sourceLocation: string;
  destinationId: string;
  selectedTouristPlaces: string[];
}

export const tripPlannerService = {
  createTripPlan: async (payload: TripPlanPayload) => api.post('/trip-planner', payload),
  getTripPlan: async (tripPlanId: string) => api.get(`/trip-planner/${tripPlanId}`),
  updateTripPlan: async (tripPlanId: string, payload: TripPlanPayload) => api.put(`/trip-planner/${tripPlanId}`, payload),
  deleteTripPlan: async (tripPlanId: string) => api.delete(`/trip-planner/${tripPlanId}`)
};
