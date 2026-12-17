import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/landing/Navbar';
import Hero from '../../components/landing/Hero';
import SectionHeading from '../../components/landing/SectionHeading';
import DestinationCard from '../../components/landing/DestinationCard';
import FeatureCard from '../../components/landing/FeatureCard';
import ServiceCard from '../../components/landing/ServiceCard';
import StepItem from '../../components/landing/StepItem';
import FAQItem from '../../components/landing/FAQItem';
import ContactCard from '../../components/landing/ContactCard';
import Footer from '../../components/landing/Footer';
import { mockServices } from '../../services/mockData';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../hooks/useApp';

const categories = [
  { label: 'All', icon: '✨', description: 'Everything' },
  { label: 'Beach', icon: '🏖️', description: 'Coastal escape' },
  { label: 'Hill Station', icon: '🏔️', description: 'Cooler air' },
  { label: 'Adventure', icon: '🧗', description: 'Thrill seekers' },
  { label: 'Wildlife', icon: '🦁', description: 'Nature trails' },
  { label: 'Historical', icon: '🏰', description: 'Heritage stays' },
  { label: 'Spiritual', icon: '🕉️', description: 'Quiet retreats' },
  { label: 'Luxury', icon: '💎', description: 'Premium comfort' },
  { label: 'Family', icon: '👨‍👩‍👧‍👦', description: 'Kid-friendly' },
  { label: 'Solo', icon: '🧳', description: 'Personal pace' },
  { label: 'Road Trip', icon: '🚗', description: 'Open roads' }
];

const destinations = mockServices.getDestinations().map((item) => ({
  title: item.name,
  description: item.description,
  image: item.image,
  tag: item.tags[0] ?? 'Travel',
  state: item.state,
  rating: item.rating.toFixed(1),
  reviews: `${Math.round(item.popularityScore / 10)}k`,
  days: `${item.averageStayDays - 1}-${item.averageStayDays + 1} days`,
  price: `₹${item.priceRange.min.toLocaleString('en-IN')}`,
  season: item.bestTimeToVisit,
  category: item.tags[0] ?? 'Travel',
  categories: item.tags
}));

const features = [
  { title: 'Handpicked stays', description: 'Curated premium hotels, villas, and boutique retreats for every trip style.', icon: '🏡', stat: '120+', accent: 'from-cyan-500 to-sky-600' },
  { title: 'Trusted local drivers', description: 'Reliable chauffeurs and airport transfers with comfort-first service.', icon: '🚗', stat: '24/7', accent: 'from-amber-500 to-orange-600' },
  { title: 'Certified guides', description: 'Knowledgeable local guides for immersive cultural and natural experiences.', icon: '🗺️', stat: '95%', accent: 'from-emerald-500 to-teal-600' },
  { title: 'Flexible planning', description: 'Adjust your itinerary with concierge support and instant booking updates.', icon: '✨', stat: '3 min', accent: 'from-violet-500 to-fuchsia-600' }
];

const services = [
  { title: 'Stay Booking', description: 'Reserve premium lodgings with flexible checkout, breakfast, and concierge perks.', accent: 'bg-cyan-100 text-cyan-700' },
  { title: 'Ride Services', description: 'Book private transfers, city rides, and scenic road trips with vetted drivers.', accent: 'bg-amber-100 text-amber-700' },
  { title: 'Guided Tours', description: 'Explore iconic landmarks and hidden gems with local experts and custom plans.', accent: 'bg-emerald-100 text-emerald-700' }
];

const featuredPackages = mockServices.getFeaturedPackages().map((item) => ({
  name: item.title,
  duration: `${item.durationDays} Days / ${item.durationDays - 1} Nights`,
  price: `₹${item.priceFrom.toLocaleString('en-IN')}`,
  cities: item.highlights.slice(0, 3).join(' • '),
  rating: item.rating.toFixed(1),
  image: item.coverImage
}));

const trendingDestinations = mockServices.getDestinations().slice(0, 8).map((item) => ({
  name: item.name,
  state: item.state,
  rating: item.rating.toFixed(1),
  price: `₹${item.priceRange.min.toLocaleString('en-IN')}`,
  maxPrice: item.priceRange.max,
  description: item.description,
  days: item.averageStayDays,
  highlights: item.highlights,
  activities: item.activities,
  season: item.bestTimeToVisit,
  image: item.image
}));

const stateHighlights = [
  { name: 'Andhra Pradesh', image: 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?auto=format&fit=crop&w=900&q=80' },
  { name: 'Telangana', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80' },
  { name: 'Tamil Nadu', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80' },
  { name: 'Kerala', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80' },
  { name: 'Karnataka', image: 'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=900&q=80' },
  { name: 'Goa', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80' },
  { name: 'Rajasthan', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80' },
  { name: 'Himachal Pradesh', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80' },
  { name: 'Kashmir', image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=900&q=80' },
  { name: 'Maharashtra', image: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=900&q=80' }
];

const topGuides = mockServices.getGuides().slice(0, 4).map((item) => ({
  name: item.fullName,
  languages: item.languages.join(', '),
  experience: `${item.experienceYears} years`,
  rating: item.rating.toFixed(1),
  verified: true,
  toursCompleted: `${item.reviewsCount}+`,
  image: item.profileImage
}));

const trustedDrivers = [
  {
    name: 'Sanjay Rao',
    vehicle: 'Toyota Etios • White',
    rating: '4.9',
    experience: '12 years',
    verified: true,
    available: true
  },
  {
    name: 'Vikram Singh',
    vehicle: 'Honda City • Silver',
    rating: '4.8',
    experience: '9 years',
    verified: true,
    available: true
  },
  {
    name: 'Arif Khan',
    vehicle: 'Innova Crysta • Black',
    rating: '5.0',
    experience: '11 years',
    verified: true,
    available: false
  },
  {
    name: 'Deepak Nair',
    vehicle: 'Swift Dzire • Blue',
    rating: '4.7',
    experience: '7 years',
    verified: true,
    available: true
  }
];

const travelGalleryImages = [
  {
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
    alt: 'Traveler enjoying a sunrise beach walk in Goa',
    category: 'Beach',
    travelerType: 'Family',
    caption: 'Golden-hour beach walk with a relaxed family escape',
    className: 'md:col-span-2 md:row-span-2'
  },
  {
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80',
    alt: 'Solo traveler overlooking a mountain river in Rishikesh',
    category: 'Adventure',
    travelerType: 'Solo',
    caption: 'A quiet solo reset by the river and pine hills',
    className: ''
  },
  {
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80',
    alt: 'Hill station morning view with a traveler enjoying the mist',
    category: 'Hill Station',
    travelerType: 'Couple',
    caption: 'Misty mornings and slow café mornings in the hills',
    className: ''
  },
  {
    src: 'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=1100&q=80',
    alt: 'Road trip stop overlooking tea gardens in Munnar',
    category: 'Road Trip',
    travelerType: 'Friends',
    caption: 'A scenic road trip break surrounded by tea estates',
    className: 'md:col-span-2'
  },
  {
    src: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1000&q=80',
    alt: 'Traveler exploring a heritage fort at sunset',
    category: 'Historical',
    travelerType: 'Solo',
    caption: 'Exploring royal architecture and golden-hour stories',
    className: ''
  },
  {
    src: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1000&q=80',
    alt: 'Luxury traveler relaxing in a mountain resort',
    category: 'Luxury',
    travelerType: 'Luxury',
    caption: 'A premium mountain retreat with private views',
    className: 'md:row-span-2'
  },
  {
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    alt: 'Wildlife safari moment with a traveler in the forest',
    category: 'Wildlife',
    travelerType: 'Family',
    caption: 'A memorable wildlife safari from a first-time family trip',
    className: ''
  },
  {
    src: 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?auto=format&fit=crop&w=1100&q=80',
    alt: 'Spiritual traveler visiting a temple by the river',
    category: 'Spiritual',
    travelerType: 'Solo',
    caption: 'Peaceful temple mornings and thoughtful reflection',
    className: ''
  },
  {
    src: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    alt: 'Family traveler enjoying a lakeside picnic in the mountains',
    category: 'Family',
    travelerType: 'Family',
    caption: 'A warm family picnic with scenic lake views',
    className: 'md:col-span-2'
  }
];

const steps = [
  { number: '1', title: 'Choose Destination', description: 'Pick your ideal base, from beach escapes to mountain retreats.', icon: '🗺️' },
  { number: '2', title: 'Select Tourist Places', description: 'Add must-see attractions and hidden gems to your itinerary.', icon: '📍' },
  { number: '3', title: 'Choose Cab', description: 'Book a comfortable private ride for city transfers or scenic drives.', icon: '🚗' },
  { number: '4', title: 'Select Guide', description: 'Pair your trip with a local expert for deeper cultural experiences.', icon: '🧭' },
  { number: '5', title: 'Secure Payment', description: 'Complete your booking safely with flexible and secure checkout.', icon: '💳' },
  { number: '6', title: 'Enjoy Your Trip', description: 'Set off with everything arranged and support at your fingertips.', icon: '✨' }
];

const testimonials = [
  {
    quote: 'Everything from the villas to the guided city tour felt effortless and beautifully curated.',
    name: 'Maya B.',
    role: 'Traveller',
    country: 'India',
    location: 'Bengaluru',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    rating: '5.0',
    travelDate: 'Apr 2025',
    destination: 'Kerala Backwaters'
  },
  {
    quote: 'We booked a complete weekend escape in a few minutes and loved the premium experience.',
    name: 'Arjun P.',
    role: 'Family getaway',
    country: 'India',
    location: 'Mumbai',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    rating: '4.9',
    travelDate: 'Mar 2025',
    destination: 'Rishikesh Retreat'
  },
  {
    quote: 'The driver and guide were punctual, friendly, and made the trip feel truly special.',
    name: 'Nisha S.',
    role: 'Solo explorer',
    country: 'India',
    location: 'Delhi',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    rating: '5.0',
    travelDate: 'Feb 2025',
    destination: 'Jaipur Heritage'
  }
];

const faqs = [
  { question: 'How do I book?', answer: 'You can book in a few simple steps: choose your destination, select places to visit, add a cab and guide, complete secure payment, and your trip is confirmed instantly.' },
  { question: 'Can I choose my own guide?', answer: 'Yes. You can browse verified local guides, view their specialties, and select the one that best fits your travel style and interests.' },
  { question: 'Can I cancel?', answer: 'Yes, cancellations are possible depending on the package and timing. Our support team will guide you through the refund or reschedule options.' },
  { question: 'How are drivers verified?', answer: 'All drivers are background-checked, profile-verified, and reviewed for safety, punctuality, and service quality before they are listed on GoTrip.' },
  { question: 'What payment methods are accepted?', answer: 'We accept major debit and credit cards, UPI, net banking, and secure digital wallet payments for a smooth checkout experience.' }
];

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { setSelectedDestination, setSelectedPackage } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePackage, setActivePackage] = useState(0);
  const [activeReview, setActiveReview] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [searchCategory, setSearchCategory] = useState('');
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeGalleryCategory, setActiveGalleryCategory] = useState('All');
  const [quickViewTrip, setQuickViewTrip] = useState<(typeof trendingDestinations)[number] | null>(null);

  const visibleCategories = categories.filter((category) =>
    category.label.toLowerCase().includes(searchCategory.toLowerCase()) || category.description.toLowerCase().includes(searchCategory.toLowerCase())
  );

  const filteredDestinations = activeCategory === 'All'
    ? destinations.filter((destination) =>
        searchCategory === '' || destination.category.toLowerCase().includes(searchCategory.toLowerCase()) || destination.title.toLowerCase().includes(searchCategory.toLowerCase())
      )
    : destinations.filter((destination) =>
        destination.categories.some((category) => category === activeCategory) &&
        (
          searchCategory === '' ||
          destination.categories.some((category) => category.toLowerCase().includes(searchCategory.toLowerCase())) ||
          destination.title.toLowerCase().includes(searchCategory.toLowerCase())
        )
      );

  const filteredGalleryImages = activeGalleryCategory === 'All'
    ? travelGalleryImages
    : travelGalleryImages.filter((image) => image.category === activeGalleryCategory);

  const nextPackage = () => setActivePackage((current) => (current + 1) % featuredPackages.length);
  const previousPackage = () => setActivePackage((current) => (current - 1 + featuredPackages.length) % featuredPackages.length);
  const nextReview = () => setActiveReview((current) => (current + 1) % testimonials.length);
  const previousReview = () => setActiveReview((current) => (current - 1 + testimonials.length) % testimonials.length);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePackage((current) => (current + 1) % featuredPackages.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const handlePackageDragStart = (clientX: number) => setDragStartX(clientX);
  const handlePackageDragEnd = (clientX: number) => {
    if (dragStartX === null) return;

    if (clientX - dragStartX > 70) {
      previousPackage();
    } else if (clientX - dragStartX < -70) {
      nextPackage();
    }

    setDragStartX(null);
  };

  const handlePackageBooking = (pkg: (typeof featuredPackages)[number]) => {
    const bookingState = {
      packageName: pkg.name,
      duration: pkg.duration,
      packagePrice: pkg.price,
      destinations: pkg.cities,
    };

    if (isAuthenticated) {
      navigate('/trip-planner', { state: bookingState });
      return;
    }

    navigate('/login', {
      state: {
        redirectTo: '/trip-planner',
        bookingState
      }
    });
  };

  const handleTrendingExplore = (destination: (typeof trendingDestinations)[number]) => {
    const bookingState = {
      source: 'Hyderabad',
      destination: destination.name,
      travelDate: 'Flexible',
      travellers: '2',
      duration: `${destination.days} Days / ${Math.max(1, destination.days - 1)} Nights`,
      packageName: `${destination.name} Trending Trip`
    };

    setSelectedDestination({
      id: destination.name.toLowerCase().replace(/\s+/g, '-'),
      name: destination.name,
      state: destination.state,
      image: destination.image
    });
    setSelectedPackage({
      id: `trending-${destination.name.toLowerCase().replace(/\s+/g, '-')}`,
      name: `${destination.name} Trending Trip`,
      duration: bookingState.duration
    });

    if (isAuthenticated) {
      navigate('/trip-planner', { state: bookingState });
      return;
    }

    navigate('/login', {
      state: {
        redirectTo: '/trip-planner',
        bookingState
      }
    });
  };

  return (
    <div className="overflow-x-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <Hero />

      <main>
        <section id="destinations" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Popular Destinations" title="Stay where the scenery feels cinematic." description="Discover India’s most memorable escapes, from mountain retreats to coastal hideaways." />

          <div className="mt-8 flex flex-col gap-3 rounded-[1.6rem] border border-slate-200/80 bg-white/70 p-3 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.24)] backdrop-blur sm:p-4 dark:border-slate-700 dark:bg-slate-900/70">
            <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
              <svg className="h-4 w-4 text-cyan-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="6" />
                <path strokeLinecap="round" d="M20 20l-4.2-4.2" />
              </svg>
              <input
                value={searchCategory}
                onChange={(event) => setSearchCategory(event.target.value)}
                placeholder="Search categories or destinations"
                className="w-full bg-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </label>

            <div className="-mx-1 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
              {visibleCategories.map((category) => {
                const isActive = activeCategory === category.label;

                return (
                  <button
                    key={category.label}
                    onClick={() => {
                      setActiveCategory(category.label);
                      if (category.label !== 'All') {
                        setSearchCategory(category.label);
                      } else {
                        setSearchCategory('');
                      }
                    }}
                    className={`group relative shrink-0 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'border-cyan-600 bg-cyan-600 text-white shadow-[0_10px_24px_-12px_rgba(6,182,212,0.8)]'
                        : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-cyan-300 hover:text-cyan-700'
                    }`}
                  >
                    <span className="mr-2 text-base transition-transform duration-200 group-hover:scale-110">{category.icon}</span>
                    <span>{category.label}</span>
                    {isActive && (
                      <span className="absolute inset-x-2 -bottom-1 h-1 rounded-full bg-white/80" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:gap-6 lg:grid-cols-3">
            {filteredDestinations.length > 0 ? (
              filteredDestinations.map((destination) => (
                <div key={destination.title} className="transition-all duration-300 ease-out">
                  <DestinationCard {...destination} />
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-[1.5rem] border border-dashed border-slate-300 bg-white/70 p-10 text-center text-slate-600 transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
                No destinations match this category yet.
              </div>
            )}
          </div>
        </section>

        <section id="packages" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Featured Tour Packages" title="Curated escapes with comfort, style, and unforgettable routes" description="Discover handpicked itineraries designed for premium travelers who want more than a checklist—complete journeys with stays, transport, and guides." />

          <div className="mt-12 overflow-hidden rounded-[2rem] border border-slate-200 bg-white/80 p-4 shadow-[0_8px_32px_-8px_rgba(15,23,42,0.15)] backdrop-blur sm:p-6 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-400">Interactive Carousel</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Swipe or use navigation arrows to explore premium tour packages</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous tour package" onClick={previousPackage} className="rounded-full border border-slate-300 bg-white p-2.5 text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-cyan-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">←</button>
                <button type="button" aria-label="Next tour package" onClick={nextPackage} className="rounded-full border border-slate-300 bg-white p-2.5 text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-cyan-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">→</button>
              </div>
            </div>

            <div className="mt-6 overflow-hidden" onTouchStart={(event) => handlePackageDragStart(event.touches[0].clientX)} onTouchEnd={(event) => handlePackageDragEnd(event.changedTouches[0].clientX)} onMouseDown={(event) => handlePackageDragStart(event.clientX)} onMouseUp={(event) => handlePackageDragEnd(event.clientX)}>
              <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${activePackage * 100}%)` }}>
                {featuredPackages.map((pkg) => (
                  <div key={pkg.name} className="w-full shrink-0 px-1 sm:px-2">
                    <article className="group overflow-hidden rounded-[1.85rem] border border-slate-200/80 bg-slate-50 shadow-[0_12px_34px_-16px_rgba(15,23,42,0.18)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_18px_50px_-16px_rgba(15,23,42,0.28)] dark:border-slate-700 dark:bg-slate-900">
                      <div className="relative overflow-hidden">
                        <img src={pkg.image} alt={pkg.name} className="h-64 w-full object-cover transition duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent" />
                        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                          <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 shadow-lg backdrop-blur dark:bg-slate-950/95 dark:text-cyan-400">Best Seller</span>
                          <span className="rounded-full bg-emerald-500/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur">Family</span>
                        </div>
                        <div className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold text-cyan-700 shadow-lg backdrop-blur dark:bg-slate-950/95 dark:text-cyan-400">★ {pkg.rating}</div>
                      </div>

                      <div className="p-6 sm:p-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex-1">
                            <h3 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{pkg.name}</h3>
                            <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">{pkg.cities}</p>
                          </div>
                          <div className="inline-flex rounded-full bg-cyan-100 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-400">{pkg.duration}</div>
                        </div>

                        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
                          <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Starting from</p>
                            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{pkg.price}</p>
                          </div>
                          <button type="button" onClick={() => handlePackageBooking(pkg)} className="rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-700">
                            Book Now
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-2">
              {featuredPackages.map((pkg, index) => (
                <button
                  key={pkg.name}
                  type="button"
                  aria-label={`Show ${pkg.name}`}
                  onClick={() => setActivePackage(index)}
                  className={`h-2.5 rounded-full transition-all ${index === activePackage ? 'w-8 bg-cyan-600' : 'w-2.5 bg-slate-300 hover:bg-slate-400'}`}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="trending-destinations" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Trending now" title="Trending Destinations This Month" description="Discover the most sought-after escapes this month, from serene coasts to elevated mountain retreats." />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {trendingDestinations.map((destination) => (
              <article key={destination.name} className="group overflow-hidden rounded-[1.85rem] border border-slate-200/80 bg-white/95 shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] backdrop-blur transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] dark:border-slate-700 dark:bg-slate-900/95">
                <div className="relative overflow-hidden">
                  <img src={destination.image} alt={destination.name} className="h-52 w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />
                  <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-700 shadow-sm backdrop-blur dark:bg-slate-950/90 dark:text-cyan-400">
                    Trending
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{destination.name}</h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{destination.state}</p>
                    </div>
                    <div className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                      ★ {destination.rating}
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Starting from</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{destination.price}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Best season</span>
                      <span className="font-medium text-cyan-700 dark:text-cyan-400">{destination.season}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setQuickViewTrip(destination)}
                      className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-cyan-500 dark:hover:text-cyan-400"
                    >
                      Quick View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTrendingExplore(destination)}
                      className="flex-1 rounded-full bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-700"
                    >
                      Explore
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {quickViewTrip && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            onClick={() => setQuickViewTrip(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${quickViewTrip.name} trip details`}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-white/20 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative h-56 overflow-hidden rounded-t-[2rem]">
                <img src={quickViewTrip.image} alt={quickViewTrip.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <button
                  type="button"
                  onClick={() => setQuickViewTrip(null)}
                  className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-800 shadow-lg transition hover:bg-white"
                >
                  Close
                </button>
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">{quickViewTrip.state}</p>
                  <h2 className="mt-1 text-2xl font-semibold">{quickViewTrip.name}</h2>
                </div>
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{quickViewTrip.description}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Duration', value: `${quickViewTrip.days} days` },
                    { label: 'Stay', value: `${Math.max(1, quickViewTrip.days - 1)} nights` },
                    { label: 'Estimated cab', value: `₹${(3500 + quickViewTrip.days * 900).toLocaleString('en-IN')}` },
                    { label: 'Trip budget', value: quickViewTrip.price }
                  ].map((detail) => (
                    <div key={detail.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{detail.label}</p>
                      <p className="mt-1.5 font-semibold text-slate-900 dark:text-slate-100">{detail.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-cyan-100 bg-cyan-50/70 p-4 dark:border-cyan-900/50 dark:bg-cyan-950/20">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">Highlights</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {quickViewTrip.highlights.map((highlight) => (
                        <span key={highlight} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-200">{highlight}</span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Trip details</p>
                    <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between gap-3"><span>Best season</span><strong className="text-right text-slate-900 dark:text-slate-100">{quickViewTrip.season}</strong></div>
                      <div className="flex justify-between gap-3"><span>Rating</span><strong className="text-slate-900 dark:text-slate-100">★ {quickViewTrip.rating}</strong></div>
                      <div className="flex justify-between gap-3"><span>Package range</span><strong className="text-right text-slate-900 dark:text-slate-100">{quickViewTrip.price} - ₹{quickViewTrip.maxPrice.toLocaleString('en-IN')}</strong></div>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Popular activities</p>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{quickViewTrip.activities.join(' • ')}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const trip = quickViewTrip;
                    setQuickViewTrip(null);
                    handleTrendingExplore(trip);
                  }}
                  className="mt-6 w-full rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  Explore this trip
                </button>
              </div>
            </div>
          </div>
        )}

        <section id="states" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Explore states" title="Explore India by State" description="Discover the diversity of India through beautifully curated state experiences, from coastlines to mountains and heritage cities." />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stateHighlights.map((state) => (
              <button key={state.name} className="group relative overflow-hidden rounded-[1.9rem] border border-slate-200/80 bg-white text-left shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] dark:border-slate-700 dark:bg-slate-900">
                <div className="relative h-48 overflow-hidden">
                  <img src={state.image} alt={state.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200">Discover</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">{state.name}</h3>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="guides" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Meet our guides" title="Meet Our Top Tour Guides" description="Travel with experts who know the hidden stories, local routes, and premium experiences behind every destination." />

          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {topGuides.map((guide) => (
              <article key={guide.name} className="overflow-hidden rounded-[1.85rem] border border-slate-200/80 bg-white/95 shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] backdrop-blur transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] dark:border-slate-700 dark:bg-slate-900/95">
                <div className="p-5 sm:p-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{guide.name}</h3>
                      {guide.verified && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{guide.languages}</p>
                  </div>

                  <div className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>Experience</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{guide.experience}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Rating</span>
                      <span className="font-semibold text-amber-600">★ {guide.rating}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Tours completed</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{guide.toursCompleted}</span>
                    </div>
                  </div>

                  <button className="mt-6 w-full rounded-full bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-700">
                    View Profile
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="drivers" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Trusted drivers" title="Trusted Cab Drivers" description="Reliable, verified drivers for airport transfers, local sightseeing, and premium road trips across India." />

          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {trustedDrivers.map((driver) => (
              <article key={driver.name} className="rounded-[1.85rem] border border-slate-200/80 bg-white/95 p-6 shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] backdrop-blur transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] dark:border-slate-700 dark:bg-slate-900/95">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{driver.name}</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{driver.vehicle}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">★ {driver.rating}</span>
                </div>

                <div className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Experience</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{driver.experience}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Status</span>
                    <span className={`font-semibold ${driver.verified ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>{driver.verified ? 'Verified' : 'Pending'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Available</span>
                    <span className={`font-semibold ${driver.available ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`}>{driver.available ? 'Yes' : 'Not now'}</span>
                  </div>
                </div>

                <button className="mt-6 w-full rounded-full bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-700">
                  View Profile
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="gallery" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Travel gallery" title="Premium Travel Gallery" description="A curated collection of realistic traveler moments—from serene beach escapes to mountain road trips—designed to feel personal, cinematic, and inspiring." />

          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.label}
                onClick={() => setActiveGalleryCategory(category.label)}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition ${activeGalleryCategory === category.label ? 'border-cyan-600 bg-cyan-600 text-white shadow-lg shadow-cyan-600/15' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-400 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>

          <div className="mt-10 columns-1 gap-4 sm:columns-2 xl:columns-3">
            {filteredGalleryImages.map((image) => (
              <button
                key={image.src}
                onClick={() => setSelectedImage(image.src)}
                className={`group mb-4 block w-full overflow-hidden rounded-[1.8rem] border border-slate-200/80 bg-white shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] dark:border-slate-700 dark:bg-slate-900 ${image.className}`}
              >
                <div className="relative overflow-hidden">
                  <img src={image.src} alt={image.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">{image.category} • {image.travelerType}</p>
                    <p className="mt-2 text-sm font-semibold text-white">{image.caption}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm" onClick={() => setSelectedImage(null)}>
            <div className="relative w-full max-w-5xl rounded-[2rem] border border-white/10 bg-slate-900/90 p-2 shadow-2xl" onClick={(event) => event.stopPropagation()}>
              <button onClick={() => setSelectedImage(null)} className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-800 shadow-lg transition hover:bg-white">
                Close
              </button>
              <img src={selectedImage} alt="Selected travel scene" className="max-h-[80vh] w-full rounded-[1.5rem] object-contain" />
            </div>
          </div>
        )}

        <section id="features" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Why travelers love us" title="Everything for a smooth, premium trip" description="An all-in-one platform combining curated stays, trusted transport, and thoughtful local support—designed for modern explorers." />
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Services" title="Book essentials without friction" description="Combine stays, mobility, and discovery—seamlessly integrated into one elegant travel experience." />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.title} {...service} />
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="How GoTrip Works" title="From inspiration to arrival—a seamless journey" description="Follow every step from choosing your destination to enjoying your trip with complete care and attention to detail." />

          <div className="relative mx-auto mt-12 max-w-5xl">
            <div className="absolute left-5 top-3 bottom-3 w-px bg-gradient-to-b from-cyan-400 via-sky-500 to-transparent sm:left-6" />

            <div className="space-y-4 sm:space-y-5">
              {steps.map((step, index) => (
                <div key={step.title} className="relative pl-12 sm:pl-16">
                  <div className="absolute left-0 top-7 flex h-10 w-10 items-center justify-center rounded-full border border-cyan-200 bg-white text-sm font-semibold text-cyan-700 shadow-sm dark:border-cyan-700/60 dark:bg-slate-900 dark:text-cyan-300 sm:h-11 sm:w-11">
                    {index + 1}
                  </div>
                  <StepItem {...step} index={index} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="Reviews" title="Loved by travelers across India" description="Real stories from real explorers—see why GoTrip is the platform of choice for premium travel experiences." />

          <div className="mt-12 overflow-hidden rounded-[2rem] border border-slate-200 bg-white/80 p-4 shadow-[0_8px_32px_-8px_rgba(15,23,42,0.15)] backdrop-blur sm:p-6 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-400">Guest Stories</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Real journeys, honest experiences, and beautiful memories from travelers like you</p>
              </div>
              <div className="flex gap-2">
                <button onClick={previousReview} className="rounded-full border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-slate-50 hover:border-cyan-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">←</button>
                <button onClick={nextReview} className="rounded-full border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-slate-50 hover:border-cyan-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">→</button>
              </div>
            </div>

            <div className="mt-8 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={testimonials[activeReview].name}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.35 }}
                  className="mx-auto max-w-4xl rounded-[1.95rem] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-slate-100 p-6 shadow-[0_24px_55px_-24px_rgba(15,23,42,0.32)] dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:p-8"
                >
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <span key={index}>★</span>
                        ))}
                      </div>
                      <p className="mt-4 text-lg leading-8 text-slate-700 dark:text-slate-300">“{testimonials[activeReview].quote}”</p>
                    </div>

                    <div className="sm:min-w-[220px]">
                      <div className="flex items-center gap-3">
                        <img src={testimonials[activeReview].image} alt={testimonials[activeReview].name} className="h-14 w-14 rounded-full object-cover ring-4 ring-cyan-100 dark:ring-cyan-950/40" />
                        <div>
                          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{testimonials[activeReview].name}</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{testimonials[activeReview].country}</p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 rounded-[1.25rem] border border-slate-200 bg-white/70 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400">
                        <div className="flex items-center justify-between">
                          <span>Visited</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{testimonials[activeReview].destination}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Location</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{testimonials[activeReview].location}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Trip date</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{testimonials[activeReview].travelDate}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex justify-center gap-2">
              {testimonials.map((testimonial, index) => (
                <button
                  key={testimonial.name}
                  onClick={() => setActiveReview(index)}
                  className={`h-2.5 rounded-full transition-all ${index === activeReview ? 'w-8 bg-cyan-600' : 'w-2.5 bg-slate-300 hover:bg-slate-400'}`}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <SectionHeading eyebrow="FAQ" title="Questions before you begin?" description="Find answers to common questions about booking, cancellations, payments, and more." />
          <div className="mt-12 space-y-3">
            {faqs.map((faq, index) => (
              <FAQItem
                key={faq.question}
                question={faq.question}
                answer={faq.answer}
                isOpen={openFaq === index}
                onToggle={() => setOpenFaq(openFaq === index ? -1 : index)}
              />
            ))}
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <ContactCard />
        </section>
      </main>

      <Footer />
    </div>
  );
}
