export interface Driver {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  vehicleModel: string;
  vehicleType: string;
  licenseNumber: string;
  rating: number;
  availability: 'Available' | 'Busy' | 'Offline';
  reviewsCount: number;
}

const mockDrivers: Driver[] = [
  {
    id: 'driver-001',
    fullName: 'Sanjay Rao',
    email: 'sanjay@gotrip.in',
    phone: '+91 99887 11223',
    vehicleModel: 'Toyota Etios',
    vehicleType: 'Sedan',
    licenseNumber: 'TS 04 AB 1234',
    rating: 4.9,
    availability: 'Available',
    reviewsCount: 312
  }
];

const mockDelay = () => new Promise((resolve) => window.setTimeout(resolve, 180));

export const driverService = {
  async getDrivers() {
    await mockDelay();
    return { data: mockDrivers };
  },

  async getDriverById(id: string) {
    await mockDelay();
    return { data: mockDrivers.find((driver) => driver.id === id) ?? null };
  },

  async updateAvailability(id: string, availability: Driver['availability']) {
    await mockDelay();
    const driver = mockDrivers.find((entry) => entry.id === id);

    if (!driver) {
      return { data: null };
    }

    driver.availability = availability;
    return { data: driver };
  }
};

export default driverService;
