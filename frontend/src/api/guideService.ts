export interface Guide {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  languages: string[];
  experienceYears: number;
  rating: number;
  profileImage: string;
  reviewsCount: number;
}

const mockGuides: Guide[] = [
  {
    id: 'guide-001',
    fullName: 'Aarav Sharma',
    email: 'aarav@gotrip.in',
    phone: '+91 98765 44321',
    languages: ['English', 'Hindi', 'Punjabi'],
    experienceYears: 8,
    rating: 4.9,
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    reviewsCount: 320
  }
];

const mockDelay = () => new Promise((resolve) => window.setTimeout(resolve, 180));

export const guideService = {
  async getGuides() {
    await mockDelay();
    return { data: mockGuides };
  },

  async getGuideById(id: string) {
    await mockDelay();
    return { data: mockGuides.find((guide) => guide.id === id) ?? null };
  },

  async updateAvailability(id: string, available: boolean) {
    await mockDelay();
    const guide = mockGuides.find((entry) => entry.id === id);

    if (!guide) {
      return { data: null };
    }

    return { data: { ...guide, available } };
  }
};

export default guideService;
