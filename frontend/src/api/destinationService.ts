export interface Destination {
  id: string;
  name: string;
  state: string;
  region: string;
  rating: number;
  bestTimeToVisit: string;
  image: string;
  priceRange: {
    min: number;
    max: number;
  };
}

const mockDestinations: Destination[] = [
  {
    id: 'dst-001',
    name: 'Alleppey Lagoon',
    state: 'Kerala',
    region: 'South India',
    rating: 4.9,
    bestTimeToVisit: 'Nov - Feb',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
    priceRange: { min: 15200, max: 26800 }
  },
  {
    id: 'dst-002',
    name: 'Shimla Ridge',
    state: 'Himachal Pradesh',
    region: 'North India',
    rating: 4.8,
    bestTimeToVisit: 'Mar - Jun',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
    priceRange: { min: 13900, max: 24800 }
  }
];

const mockDelay = () => new Promise((resolve) => window.setTimeout(resolve, 180));

export const destinationService = {
  async getDestinations() {
    await mockDelay();
    return { data: mockDestinations };
  },

  async getDestinationById(id: string) {
    await mockDelay();
    return { data: mockDestinations.find((destination) => destination.id === id) ?? null };
  },

  async searchDestinations(query: string) {
    await mockDelay();
    const normalized = query.toLowerCase();
    return {
      data: mockDestinations.filter((destination) =>
        destination.name.toLowerCase().includes(normalized) || destination.state.toLowerCase().includes(normalized)
      )
    };
  }
};

export default destinationService;
