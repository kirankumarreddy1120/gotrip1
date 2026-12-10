import destinationsData from '../data/destinations.json';
import packagesData from '../data/packages.json';
import guidesData from '../data/guides.json';
import driversData from '../data/drivers.json';
import usersData from '../data/users.json';
import bookingsData from '../data/bookings.json';
import reviewsData from '../data/reviews.json';
import notificationsData from '../data/notifications.json';

export interface ApiResponse<T> {
  success: boolean;
  data: T[];
  meta?: {
    total: number;
    generatedAt: string;
  };
}

export interface DestinationItem {
  id: string;
  name: string;
  slug: string;
  state: string;
  region: string;
  description: string;
  image: string;
  highlights: string[];
  bestTimeToVisit: string;
  averageStayDays: number;
  rating: number;
  popularityScore: number;
  activities: string[];
  coordinates: { lat: number; lng: number };
  priceRange: { min: number; max: number; currency: string };
  tags: string[];
}

export interface PackageItem {
  id: string;
  slug: string;
  title: string;
  destinationId: string;
  durationDays: number;
  priceFrom: number;
  currency: string;
  coverImage: string;
  highlights: string[];
  includes: string[];
  excludes: string[];
  rating: number;
  reviewsCount: number;
  tripType: string;
  travelers: string;
  difficulty: string;
  isFeatured: boolean;
  itinerary: Array<{ day: number; title: string; description: string }>;
}

export interface GuideItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  speciality: string;
  languages: string[];
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  pricePerDay: number;
  availability: string;
  profileImage: string;
}

export interface DriverItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  vehicleType: string;
  vehicleModel: string;
  licenseNumber: string;
  rating: number;
  reviewsCount: number;
  pricePerKm: number;
  serviceAreas: string[];
  availability: string;
  profileImage: string;
}

export interface UserItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  city: string;
  state: string;
  isVerified: boolean;
  preferences: {
    travelStyle: string;
    interests: string[];
    preferredRegions: string[];
  };
  avatar: string;
}

export interface BookingItem {
  id: string;
  userId: string;
  packageId: string;
  destinationId: string;
  guideId: string;
  driverId: string;
  status: string;
  travelDate: string;
  returnDate: string;
  travellers: number;
  amount: number;
  currency: string;
  paymentStatus: string;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  userId: string;
  targetType: string;
  targetId: string;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

const destinations = destinationsData as ApiResponse<DestinationItem>;
const packages = packagesData as ApiResponse<PackageItem>;
const guides = guidesData as ApiResponse<GuideItem>;
const drivers = driversData as ApiResponse<DriverItem>;
const users = usersData as ApiResponse<UserItem>;
const bookings = bookingsData as ApiResponse<BookingItem>;
const reviews = reviewsData as ApiResponse<ReviewItem>;
const notifications = notificationsData as ApiResponse<NotificationItem>;

function get<T>(response: ApiResponse<T>) {
  return response.data;
}

export const mockServices = {
  getDestinations: () => get<DestinationItem>(destinations),
  getPackages: () => get<PackageItem>(packages),
  getGuides: () => get<GuideItem>(guides),
  getDrivers: () => get<DriverItem>(drivers),
  getUsers: () => get<UserItem>(users),
  getBookings: () => get<BookingItem>(bookings),
  getReviews: () => get<ReviewItem>(reviews),
  getNotifications: () => get<NotificationItem>(notifications),
  getFeaturedPackages: () => get<PackageItem>(packages).filter((item) => item.isFeatured),
  getDestinationBySlug: (slug: string) => get<DestinationItem>(destinations).find((item) => item.slug === slug),
  getUserByRole: (role: string) => get<UserItem>(users).find((item) => item.role === role),
  getBookingsByUserId: (userId: string) => get<BookingItem>(bookings).filter((item) => item.userId === userId)
};

export const mockApi = {
  get: async <T>(loader: () => T) => loader(),
  post: async <T>(loader: () => T) => loader()
};
