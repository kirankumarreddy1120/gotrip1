import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TripPlannerHeader from '../../components/tripplanner/TripPlannerHeader';
import TripStopCard from '../../components/tripplanner/TripStopCard';
import TripSummaryCard from '../../components/tripplanner/TripSummaryCard';
import { useApp } from '../../hooks/useApp';
import { useAdvancedTripFeatures } from '../../hooks/useAdvancedTripFeatures';
import { useTravellerApi, travellerApi } from '../../hooks/useTravellerApi';
import { stateTouristPlaces } from '../../data/locationData';

interface Stop {
  id: number;
  name: string;
  state: string;
  description: string;
  gallery: string[];
  distance: string;
  time: string;
  rating: string;
  fee: string;
  season: string;
  hours: string;
  stay: string;
  weather: string;
  crowdLevel: string;
  difficulty: string;
  recommendedDuration: string;
  foodAvailability: string;
  parkingAvailability: string;
}

const stops: Stop[] = [
  {
    id: 1,
    name: 'Hyderabad',
    state: 'Telangana',
    description: 'Begin your journey from the city of pearls with food, heritage, and a strong gateway to the interior.',
    gallery: [
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1524253482453-3fed8d2fe12b?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?auto=format&fit=crop&w=600&q=80'
    ],
    distance: 'Start',
    time: '0.5 hrs',
    rating: '4.8',
    fee: '₹0',
    season: 'Year-round',
    hours: '24/7',
    stay: '1 night',
    weather: '32°C',
    crowdLevel: 'Moderate',
    difficulty: 'Easy',
    recommendedDuration: '2-3 hrs',
    foodAvailability: 'Plenty',
    parkingAvailability: 'Available'
  },
  {
    id: 2,
    name: 'Srisailam',
    state: 'Andhra Pradesh',
    description: 'A spiritual hill town surrounded by river views, misty hills, and ancient temple heritage.',
    gallery: [
      'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=80'
    ],
    distance: '220 km',
    time: '4.5 hrs',
    rating: '4.7',
    fee: '₹50',
    season: 'Oct - Mar',
    hours: '6 AM - 8 PM',
    stay: '1 night',
    weather: '24°C',
    crowdLevel: 'High',
    difficulty: 'Moderate',
    recommendedDuration: '4-5 hrs',
    foodAvailability: 'Good',
    parkingAvailability: 'Limited'
  },
  {
    id: 3,
    name: 'Nagarjuna Sagar',
    state: 'Telangana',
    description: 'Enjoy one of India’s largest dams with panoramic reservoirs, heritage sites, and serene cruises.',
    gallery: [
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=600&q=80'
    ],
    distance: '165 km',
    time: '3 hrs',
    rating: '4.6',
    fee: '₹30',
    season: 'Nov - Feb',
    hours: '9 AM - 6 PM',
    stay: '1 night',
    weather: '28°C',
    crowdLevel: 'Low',
    difficulty: 'Easy',
    recommendedDuration: '2-4 hrs',
    foodAvailability: 'Moderate',
    parkingAvailability: 'Available'
  },
  {
    id: 4,
    name: 'Vijayawada',
    state: 'Andhra Pradesh',
    description: 'A lively riverside city known for food, temples, and a smooth stop before the coast.',
    gallery: [
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80'
    ],
    distance: '140 km',
    time: '2.5 hrs',
    rating: '4.5',
    fee: '₹20',
    season: 'All year',
    hours: '8 AM - 10 PM',
    stay: '1 night',
    weather: '33°C',
    crowdLevel: 'Moderate',
    difficulty: 'Easy',
    recommendedDuration: '3-4 hrs',
    foodAvailability: 'Excellent',
    parkingAvailability: 'Available'
  },
  {
    id: 5,
    name: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    description: 'Conclude your road trip at the Bay of Bengal with beaches, cafés, and sea-facing viewpoints.',
    gallery: [
      'https://images.unsplash.com/photo-1468413253725-0d5181091126?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=600&q=80'
    ],
    distance: '340 km',
    time: '6 hrs',
    rating: '4.9',
    fee: '₹0',
    season: 'Oct - Mar',
    hours: '6 AM - 10 PM',
    stay: '2 nights',
    weather: '29°C',
    crowdLevel: 'High',
    difficulty: 'Easy',
    recommendedDuration: '4-6 hrs',
    foodAvailability: 'Excellent',
    parkingAvailability: 'Limited'
  }
];

interface TripPlannerLocationState {
  source?: string;
  destination?: string;
  travelDate?: string;
  travellers?: string | number;
}

export default function TripPlannerPage() {
  const location = useLocation();
  const tripDetails = (location.state as TripPlannerLocationState | undefined) ?? {};
  const { setSelectedDestination, setSelectedPackage, updateBooking } = useApp();
  const { data: destinationsData, loading: destinationsLoading, error: destinationsError } = useTravellerApi({ request: () => travellerApi.getDestinations({ limit: 6, page: 1 }), dependencies: [] });
  const { data: placesData, loading: placesLoading, error: placesError } = useTravellerApi({ request: () => travellerApi.getTouristPlaces({ limit: 6, page: 1 }), dependencies: [] });
  const source = tripDetails.source?.trim() || 'Hyderabad';
  const destination = tripDetails.destination?.trim() || 'Visakhapatnam';
  const travelDate = tripDetails.travelDate || 'Flexible';
  const travellers = tripDetails.travellers?.toString() || '2';

  const destinationList = (((destinationsData as { success?: boolean; data?: Array<{ _id?: string; name?: string; state?: string; description?: string; gallery?: string[] }> } | undefined)?.data ?? (destinationsData as unknown as Array<{ _id?: string; name?: string; state?: string; description?: string; gallery?: string[] }> | undefined) ?? [])) as Array<{ _id?: string; name?: string; state?: string; description?: string; gallery?: string[] }>;
  const touristPlaces = (((placesData as { success?: boolean; data?: Array<{ _id?: string; name?: string; state?: string; description?: string; gallery?: string[] }> } | undefined)?.data ?? (placesData as unknown as Array<{ _id?: string; name?: string; state?: string; description?: string; gallery?: string[] }> | undefined) ?? [])) as Array<{ _id?: string; name?: string; state?: string; description?: string; gallery?: string[] }>;
  const apiStops = useMemo(() => {
    const fromDestinations = destinationList.slice(0, 5).map((item, index) => ({
      id: index + 1,
      name: item.name || 'Destination',
      state: item.state || 'India',
      description: item.description || 'Curated travel stop from your itinerary.',
      gallery: item.gallery || [],
      distance: index === 0 ? 'Start' : `${(index + 1) * 85} km`,
      time: `${(index + 1) * 1.6} hrs`,
      rating: '4.7',
      fee: '₹0',
      season: 'Year-round',
      hours: '24/7',
      stay: '1 night',
      weather: '24°C',
      crowdLevel: 'Moderate',
      difficulty: 'Easy',
      recommendedDuration: '2-3 hrs',
      foodAvailability: 'Good',
      parkingAvailability: 'Available'
    }));

    const fromPlaces = touristPlaces.slice(0, 5).map((item, index) => ({
      id: fromDestinations.length + index + 1,
      name: item.name || 'Tourist place',
      state: item.state || 'India',
      description: item.description || 'Member experience from GoTrip.',
      gallery: item.gallery || [],
      distance: `${(index + 2) * 70} km`,
      time: `${(index + 1) * 1.2} hrs`,
      rating: '4.8',
      fee: '₹50',
      season: 'Year-round',
      hours: '8 AM - 8 PM',
      stay: '1 night',
      weather: '28°C',
      crowdLevel: 'Low',
      difficulty: 'Easy',
      recommendedDuration: '2-4 hrs',
      foodAvailability: 'Excellent',
      parkingAvailability: 'Available'
    }));

    return [...fromDestinations, ...fromPlaces];
  }, [destinationList, touristPlaces]);

  const statePlaces = stateTouristPlaces[source] ?? [];
  const stateStops = useMemo<Stop[]>(() => statePlaces.map((name, index) => ({
    id: index + 1,
    name,
    state: source,
    description: `Explore ${name}, one of the featured tourist destinations in ${source}.`,
    gallery: [
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80'
    ],
    distance: index === 0 ? 'Start' : `${index * 85} km`,
    time: `${index * 1.5} hrs`,
    rating: '4.7',
    fee: '₹50',
    season: 'Year-round',
    hours: '8 AM - 8 PM',
    stay: index === 0 ? 'Start stop' : '1 night',
    weather: '24°C',
    crowdLevel: 'Moderate',
    difficulty: 'Easy',
    recommendedDuration: '2-4 hrs',
    foodAvailability: 'Good',
    parkingAvailability: 'Available'
  })), [source, statePlaces]);

  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3, 4, 5]);
  const itineraryStops = stateStops.length > 0 ? stateStops : apiStops.length > 0 ? apiStops : stops;
  const selectedStopNames = useMemo(() => itineraryStops.filter((stop) => selectedIds.includes(stop.id)).map((stop) => stop.name), [itineraryStops, selectedIds]);
  const { routeData, recommendations } = useAdvancedTripFeatures(source, destination, selectedStopNames);

  useEffect(() => {
    if (itineraryStops.length > 0) {
      setSelectedIds(itineraryStops.slice(0, Math.min(5, itineraryStops.length)).map((stop) => stop.id));
    }
  }, [itineraryStops]);

  const selectedStops = useMemo(() => itineraryStops.filter((stop) => selectedIds.includes(stop.id)), [itineraryStops, selectedIds]);

  const totalDistance = useMemo(() => {
    const numericDistances = selectedStops
      .map((stop) => Number(stop.distance.replace(/[^\d.]/g, '')))
      .filter((value) => !Number.isNaN(value));

    const total = numericDistances.reduce((sum, distance) => sum + distance, 0);
    return `${total.toLocaleString('en-IN')} km`;
  }, [selectedStops]);

  const totalDays = useMemo(() => {
    const count = selectedStops.length > 0 ? Math.max(2, Math.ceil(selectedStops.length / 2)) : 1;
    return `${count} day${count > 1 ? 's' : ''}`;
  }, [selectedStops]);

  const budget = useMemo(() => {
    const feeTotal = selectedStops.reduce((sum, stop) => sum + Number(stop.fee.replace(/[^\d.]/g, '') || '0'), 0);
    return `₹${(feeTotal + 18000 + selectedStops.length * 2500).toLocaleString('en-IN')}`;
  }, [selectedStops]);

  const fuel = useMemo(() => {
    const distanceValue = Number(totalDistance.replace(/[^\d.]/g, '') || '0');
    return `₹${Math.round(distanceValue * 0.08).toLocaleString('en-IN')}`;
  }, [totalDistance]);

  const hotelNights = useMemo(() => {
    const nights = selectedStops.length > 0 ? Math.max(1, Math.ceil(selectedStops.length / 2)) : 0;
    return `${nights} night${nights > 1 ? 's' : ''}`;
  }, [selectedStops]);

  const toggleSelection = (id: number) => {
    setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  useEffect(() => {
    const selectedPlaces = selectedStops.map((stop) => stop.name);
    setSelectedDestination({ id: destination.toLowerCase().replace(/\s+/g, '-'), name: destination, state: source });
    setSelectedPackage({ id: 'custom-itinerary', name: 'Custom itinerary', duration: totalDays, price: Number(budget.replace(/[^\d]/g, '') || '0') });
    updateBooking({
      route: `${source} → ${destination}`,
      travelDate,
      travellers,
      selectedPlaces,
      totalDistance,
      totalDays,
      budget,
      fuel,
      hotelNights,
      status: 'draft'
    });
  }, [budget, destination, fuel, hotelNights, source, selectedStops, totalDays, totalDistance, travellers, travelDate, setSelectedDestination, setSelectedPackage, updateBooking]);

  useEffect(() => {
    if (routeData?.summary) {
      console.info('Route visualization available', routeData.summary);
    }
    if (recommendations?.recommendations?.length) {
      console.info('AI suggestions available', recommendations.recommendations[0]);
    }
  }, [recommendations, routeData]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <TripPlannerHeader source={source} destination={destination} travelDate={travelDate} travellers={travellers} />

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-5">
            <section className="rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Travel route</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-900">{`${source} → ${itineraryStops.map((stop) => stop.name).join(' → ')} → ${destination}`}</h2>
                </div>
                <div className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700">
                  Beautiful timeline cards
                </div>
              </div>

              <div className="mt-8 space-y-4">
                {(destinationsLoading || placesLoading) ? <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">Loading itinerary ideas…</div> : destinationsError || placesError ? <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-6 text-sm text-red-600">{destinationsError || placesError}</div> : itineraryStops.map((stop, index) => {
                  const isLast = index === itineraryStops.length - 1;
                  return (
                    <div key={stop.id} className="relative flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="mt-1 h-4 w-4 rounded-full border-4 border-cyan-500 bg-white" />
                        {!isLast ? <div className="mt-2 h-full min-h-20 w-px bg-slate-300" /> : null}
                      </div>
                      <div className="flex-1">
                        <TripStopCard
                          gallery={stop.gallery}
                          name={stop.name}
                          state={stop.state}
                          description={stop.description}
                          distance={stop.distance}
                          time={stop.time}
                          rating={stop.rating}
                          fee={stop.fee}
                          season={stop.season}
                          hours={stop.hours}
                          stay={stop.stay}
                          weather={stop.weather}
                          crowdLevel={stop.crowdLevel}
                          difficulty={stop.difficulty}
                          recommendedDuration={stop.recommendedDuration}
                          foodAvailability={stop.foodAvailability}
                          parkingAvailability={stop.parkingAvailability}
                          included={selectedIds.includes(stop.id)}
                          onToggle={() => toggleSelection(stop.id)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <TripSummaryCard
            selectedPlaces={selectedStops.map((stop) => stop.name)}
            totalDistance={totalDistance}
            totalDays={totalDays}
            budget={budget}
            fuel={fuel}
            hotelNights={hotelNights}
          />
        </div>
      </div>
    </div>
  );
}
