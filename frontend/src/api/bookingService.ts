export interface Booking {
  id: string;
  bookingNumber: string;
  travellerId: string;
  itineraryId: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  amount: number;
  currency: string;
  createdAt: string;
}

const mockBookings: Booking[] = [
  {
    id: 'booking-001',
    bookingNumber: 'GT-1001',
    travellerId: 'traveller-001',
    itineraryId: 'trip-001',
    status: 'confirmed',
    amount: 34900,
    currency: 'INR',
    createdAt: '2026-07-20T10:00:00.000Z'
  }
];

const mockDelay = () => new Promise((resolve) => window.setTimeout(resolve, 180));

export const bookingService = {
  async getBookings() {
    await mockDelay();
    return { data: mockBookings };
  },

  async getBookingById(id: string) {
    await mockDelay();
    return { data: mockBookings.find((booking) => booking.id === id) ?? null };
  },

  async createBooking(payload: Partial<Booking>) {
    await mockDelay();
    const nextBooking: Booking = {
      id: `booking-${Date.now()}`,
      bookingNumber: `GT-${Math.floor(1000 + Math.random() * 9000)}`,
      travellerId: payload.travellerId ?? 'traveller-001',
      itineraryId: payload.itineraryId ?? 'trip-001',
      status: 'pending',
      amount: payload.amount ?? 0,
      currency: payload.currency ?? 'INR',
      createdAt: new Date().toISOString()
    };

    return { data: nextBooking };
  },

  async updateBookingStatus(id: string, status: Booking['status']) {
    await mockDelay();
    const booking = mockBookings.find((entry) => entry.id === id);

    if (!booking) {
      return { data: null };
    }

    booking.status = status;
    return { data: booking };
  }
};

export default bookingService;
