import { useEffect, useMemo, useState } from 'react';
import { appConfig } from '../config/env';
import apiService from '../services/apiService';

interface RouteVisualizationPayload {
  route: Array<{ name: string; distanceKm: number; coordinates: { lat: number; lng: number } }>;
  totalDistanceKm: number;
  summary: { start: string; destination: string; stopsCount: number };
}

interface RecommendationPayload {
  recommendations: Array<{ stop: string; reason: string; score: number; source: string; destination: string }>;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export function useAdvancedTripFeatures(source: string, destination: string, selectedStops: string[]) {
  const [routeData, setRouteData] = useState<RouteVisualizationPayload | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(() => ({
    source,
    destination,
    selectedStops: selectedStops.join(',')
  }), [destination, selectedStops, source]);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [routeResponse, recommendationResponse] = await Promise.all([
          apiService.get<unknown>('/advanced-features/route-visualization', { cache: false, params: query }),
          apiService.get<unknown>('/advanced-features/ai-itinerary-recommendations', { cache: false, params: query })
        ]);

        const routeEnvelope = routeResponse as ApiEnvelope<RouteVisualizationPayload>;
        const recommendationEnvelope = recommendationResponse as ApiEnvelope<RecommendationPayload>;

        if (isMounted) {
          setRouteData(routeEnvelope.data ?? null);
          setRecommendations(recommendationEnvelope.data ?? null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Unable to load advanced trip features');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, [query]);

  return {
    routeData,
    recommendations,
    loading,
    error,
    mapsApiKey: appConfig.googleMapsApiKey
  };
}
