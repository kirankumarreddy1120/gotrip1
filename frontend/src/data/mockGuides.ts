export interface GuideOptionData {
  id: number;
  name: string;
  photo: string;
  experience: string;
  languages: string[];
  verified: boolean;
  rating: string;
  completedTours: string;
  pricePerDay: number;
  specialty: string;
}

export const mockGuideOptions: GuideOptionData[] = [
  {
    id: 1,
    name: 'Aarav Menon',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    experience: '8 years',
    languages: ['English', 'Hindi', 'Telugu'],
    verified: true,
    rating: '4.9',
    completedTours: '146',
    pricePerDay: 2400,
    specialty: 'Heritage walks'
  },
  {
    id: 2,
    name: 'Sowmya Reddy',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    experience: '6 years',
    languages: ['English', 'Telugu', 'Tamil'],
    verified: true,
    rating: '4.8',
    completedTours: '98',
    pricePerDay: 2200,
    specialty: 'Food trails'
  },
  {
    id: 3,
    name: 'Kunal Shah',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    experience: '10 years',
    languages: ['English', 'Hindi', 'Marathi', 'Gujarati'],
    verified: true,
    rating: '5.0',
    completedTours: '184',
    pricePerDay: 2800,
    specialty: 'Luxury itineraries'
  },
  {
    id: 4,
    name: 'Niranjana Iyer',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    experience: '7 years',
    languages: ['English', 'Malayalam', 'Kannada', 'Tamil'],
    verified: true,
    rating: '4.7',
    completedTours: '112',
    pricePerDay: 2300,
    specialty: 'Nature escapes'
  },
  {
    id: 5,
    name: 'Riya Das',
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    experience: '5 years',
    languages: ['English', 'Hindi', 'Bengali', 'Punjabi'],
    verified: true,
    rating: '4.8',
    completedTours: '87',
    pricePerDay: 2100,
    specialty: 'City storytelling'
  }
];
