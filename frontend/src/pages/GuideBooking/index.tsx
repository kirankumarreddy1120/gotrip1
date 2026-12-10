import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import GuideOptionCard from '../../components/guides/GuideOptionCard';
import { mockGuideOptions } from '../../data/mockGuides';
import { useApp } from '../../hooks/useApp';

const languageOptions = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi'];
const experienceOptions = ['Any', '5+ years', '7+ years', '10+ years'];
const ratingOptions = ['Any', '4.5+', '4.8+', '5.0'];

interface CabSummaryState {
  name?: string;
  driverName?: string;
  fare?: number;
  estimatedArrival?: string;
  vehicleNumber?: string;
}

interface TripSummaryState {
  selectedPlaces?: string[];
  totalDistance?: string;
  totalDays?: string;
  budget?: string;
  fuel?: string;
  hotelNights?: string;
  route?: string;
  selectedCab?: CabSummaryState;
}

export default function GuideBookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as TripSummaryState | undefined) ?? {};
  const { selectedCab, selectedGuide, setSelectedGuide, updateBooking } = useApp();
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [selectedExperience, setSelectedExperience] = useState('Any');
  const [selectedRating, setSelectedRating] = useState('Any');
  const [selectedGuideId, setSelectedGuideId] = useState<number>(2);

  const activeCab = state.selectedCab ?? selectedCab ?? {};

  const tripDays = useMemo(() => {
    const parsed = Number((state.totalDays ?? '1 day').match(/\d+/)?.[0] || '1');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }, [state.totalDays]);

  const filteredGuides = useMemo(() => {
    return mockGuideOptions.filter((guide) => {
      const matchesLanguage = guide.languages.includes(selectedLanguage);
      const years = Number(guide.experience.match(/\d+/)?.[0] || '0');
      const matchesExperience =
        selectedExperience === 'Any' ||
        (selectedExperience === '5+ years' && years >= 5) ||
        (selectedExperience === '7+ years' && years >= 7) ||
        (selectedExperience === '10+ years' && years >= 10);
      const ratingValue = Number(guide.rating);
      const matchesRating =
        selectedRating === 'Any' ||
        (selectedRating === '4.5+' && ratingValue >= 4.5) ||
        (selectedRating === '4.8+' && ratingValue >= 4.8) ||
        (selectedRating === '5.0' && ratingValue === 5);

      return matchesLanguage && matchesExperience && matchesRating;
    });
  }, [selectedLanguage, selectedExperience, selectedRating]);

  const currentGuide = filteredGuides.find((guide) => guide.id === selectedGuideId) ?? filteredGuides[0] ?? mockGuideOptions[1];

  useEffect(() => {
    if (selectedGuide?.id) {
      setSelectedGuideId(Number(selectedGuide.id));
    }
  }, [selectedGuide?.id]);

  useEffect(() => {
    setSelectedGuide({
      id: currentGuide.id.toString(),
      name: currentGuide.name,
      experience: currentGuide.experience,
      pricePerDay: currentGuide.pricePerDay,
      rating: Number(currentGuide.rating),
      language: selectedLanguage
    });
    updateBooking({
      status: 'pending',
      route: state.route ?? 'Hyderabad → Visakhapatnam',
      selectedCab: state.selectedCab ?? selectedCab ?? undefined,
      selectedGuide: {
        id: currentGuide.id.toString(),
        name: currentGuide.name,
        experience: currentGuide.experience,
        pricePerDay: currentGuide.pricePerDay,
        rating: Number(currentGuide.rating),
        language: selectedLanguage
      },
      selectedLanguage,
      tripDays
    });
  }, [currentGuide, selectedLanguage, selectedGuide, setSelectedGuide, state.route, state.selectedCab, selectedCab, tripDays, updateBooking]);

  const guideTotal = useMemo(() => {
    const cabFare = Number(activeCab.fare ?? 0);
    const guideCharge = Number(currentGuide.pricePerDay ?? 0) * tripDays;
    return cabFare + guideCharge + 250;
  }, [activeCab.fare, currentGuide.pricePerDay, tripDays]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">Step 2: Guide selection</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">Choose your local guide</h1>
            <p className="mt-2 text-sm text-slate-600">Select a language and pick from verified guides for a personalized experience.</p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center rounded-full border border-slate-300 bg-white/60 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white hover:border-cyan-400"
          >
            ← Back
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-5">
            <section className="rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Filter guides</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">Refine by language, experience, and rating</h2>
                </div>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Language</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {languageOptions.map((language) => (
                      <button
                        key={language}
                        onClick={() => setSelectedLanguage(language)}
                        className={`rounded-full px-3 py-2 text-sm font-semibold transition ${selectedLanguage === language ? 'bg-cyan-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'}`}
                      >
                        {language}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">Experience</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {experienceOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => setSelectedExperience(option)}
                          className={`rounded-full px-3 py-2 text-sm font-semibold transition ${selectedExperience === option ? 'bg-cyan-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'}`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700">Rating</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {ratingOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => setSelectedRating(option)}
                          className={`rounded-full px-3 py-2 text-sm font-semibold transition ${selectedRating === option ? 'bg-cyan-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'}`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="space-y-4">
              {filteredGuides.map((guide) => {
                const isSelected = currentGuide?.id === guide.id;
                return (
                  <GuideOptionCard
                    key={guide.id}
                    guide={guide}
                    isSelected={isSelected}
                    onSelect={setSelectedGuideId}
                  />
                );
              })}
            </div>
          </div>

          <aside className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_20px_70px_-28px_rgba(2,6,23,0.7)] lg:sticky lg:top-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Booking summary</p>
            <h3 className="mt-2 text-2xl font-semibold">Your guide + cab plan</h3>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Route</p>
                <p className="mt-2 text-sm leading-6 text-slate-100">{state.route ?? 'Hyderabad → Visakhapatnam'}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Selected language</p>
                <p className="mt-2 text-sm leading-6 text-slate-100">{selectedLanguage}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Selected guide</p>
                <p className="mt-2 text-sm leading-6 text-slate-100">{currentGuide.name} • {currentGuide.experience}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Cab fare</p>
                <p className="mt-2 text-sm leading-6 text-slate-100">₹{Number(activeCab.fare ?? 0).toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Guide charge</p>
                <p className="mt-2 text-sm leading-6 text-slate-100">₹{(currentGuide.pricePerDay * tripDays).toLocaleString('en-IN')} for {tripDays} day{tripDays > 1 ? 's' : ''}</p>
              </div>
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-300">Estimated total</p>
                <p className="mt-2 text-2xl font-semibold text-white">₹{guideTotal.toLocaleString('en-IN')}</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/booking-summary', {
                state: {
                  ...state,
                  selectedGuide: {
                    name: currentGuide.name,
                    experience: currentGuide.experience,
                    pricePerDay: currentGuide.pricePerDay,
                    rating: currentGuide.rating
                  },
                  selectedLanguage,
                  tripDays
                }
              })}
              className="mt-6 w-full rounded-full bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              Continue to booking summary
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
