export interface CabOptionData {
  id: number;
  name: string;
  vehicleType: string;
  image: string;
  driverPhoto: string;
  driverName: string;
  vehicleNumber: string;
  rating: string;
  fare: number;
  seats: number;
  luggageCapacity: string;
  estimatedArrival: string;
  badge: string;
  description: string;
  airConditioned: boolean;
}

export const mockCabOptions: CabOptionData[] = [
  {
    id: 1,
    name: 'Mini',
    vehicleType: 'Hatchback',
    image: 'https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=900&q=80',
    driverPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    driverName: 'Ravi Kumar',
    vehicleNumber: 'TS 09 AB 1234',
    rating: '4.8',
    fare: 1299,
    seats: 4,
    luggageCapacity: '1 suitcase',
    estimatedArrival: '12 mins',
    badge: 'Budget friendly',
    description: 'Compact and efficient for city hops and short intercity rides.',
    airConditioned: true
  },
  {
    id: 2,
    name: 'Sedan',
    vehicleType: 'Executive Sedan',
    image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
    driverPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    driverName: 'Meera Rao',
    vehicleNumber: 'TS 05 CD 5678',
    rating: '4.9',
    fare: 1899,
    seats: 4,
    luggageCapacity: '2 suitcases',
    estimatedArrival: '10 mins',
    badge: 'Most booked',
    description: 'Balanced comfort and style for premium airport and sightseeing transfers.',
    airConditioned: true
  },
  {
    id: 3,
    name: 'SUV',
    vehicleType: 'Premium SUV',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
    driverPhoto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    driverName: 'Arjun Sethi',
    vehicleNumber: 'TS 11 EF 9012',
    rating: '4.9',
    fare: 2499,
    seats: 6,
    luggageCapacity: '4 suitcases',
    estimatedArrival: '9 mins',
    badge: 'Spacious',
    description: 'Perfect for groups, family trips, and larger baggage needs.',
    airConditioned: true
  },
  {
    id: 4,
    name: 'Luxury',
    vehicleType: 'Luxury Sedan',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
    driverPhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    driverName: 'Nisha Verma',
    vehicleNumber: 'TS 01 GH 3456',
    rating: '5.0',
    fare: 3499,
    seats: 4,
    luggageCapacity: '5 suitcases',
    estimatedArrival: '8 mins',
    badge: 'Premium comfort',
    description: 'A first-class ride for travelers who want elevated comfort and privacy.',
    airConditioned: true
  }
];
