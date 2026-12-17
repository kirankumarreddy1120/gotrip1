import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { indiaLocations, stateTouristPlaces } from '../../data/locationData';

const headlineWords = ['Explore', 'Incredible', 'India', 'with', 'GoTrip'];
const stats = [
  { value: '50k+', label: 'Happy Travellers' },
  { value: '500+', label: 'Destinations' },
  { value: '1k+', label: 'Verified Guides' },
  { value: '300+', label: 'Verified Drivers' }
];

export default function Hero() {
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [source, setSource] = useState('Telangana');
  const [destination, setDestination] = useState('Hyderabad');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travellers, setTravellers] = useState(2);
  const [focusedField, setFocusedField] = useState<'source' | 'destination' | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showSourceSuggestions, setShowSourceSuggestions] = useState(false);

  const sourceOptions = indiaLocations;
  const destinationOptions = stateTouristPlaces[source] ?? [];

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = () => {
    if (startDate && endDate && endDate < startDate) {
      return;
    }

    const start = startDate ? new Date(`${startDate}T00:00:00`) : null;
    const end = endDate ? new Date(`${endDate}T00:00:00`) : null;
    const calculatedDays = start && end
      ? Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1)
      : 1;
    const travelDate = start && end
      ? `${start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} - ${end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
      : start
        ? start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Flexible';

    setIsSearching(true);
    window.setTimeout(() => {
      navigate('/trip-planner', {
        state: {
          source,
          destination,
          travelDate,
          travelStartDate: startDate,
          travelEndDate: endDate,
          totalTravelDays: calculatedDays,
          travellers: travellers.toString()
        }
      });
    }, 1000);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSearch();
  };

  const handleSwap = () => {
    const destinationState = Object.entries(stateTouristPlaces).find(([, places]) =>
      places.includes(destination)
    )?.[0];
    const destinationPlace = stateTouristPlaces[source]?.[0];
    if (destinationState) {
      setSource(destinationState);
    }
    if (destinationPlace) {
      setDestination(destinationPlace);
    }
  };

  const handleSelectSource = (place: string) => {
    setSource(place);
    setDestination(stateTouristPlaces[place]?.[0] ?? '');
    setShowSourceSuggestions(false);
  };

  const handleSelectDestination = (place: string) => {
    setDestination(place);
    setShowSuggestions(false);
  };

  return (
    <section id="home" className="relative isolate overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={{ y: scrollY * 0.12, scale: 1.04 }}
        transition={{ type: 'spring', stiffness: 40, damping: 20 }}
      >
        <img
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80"
          alt="Scenic India landscape"
          className="h-full w-full object-cover"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-slate-950/65" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.25),_transparent_35%),linear-gradient(120deg,_rgba(2,6,23,0.8)_0%,_rgba(2,6,23,0.45)_100%)]" />
      </motion.div>

      <div className="absolute inset-0 overflow-hidden">
        <motion.div animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} className="absolute left-[8%] top-[18%] hidden rounded-full border border-white/15 bg-white/10 p-3 text-2xl shadow-lg backdrop-blur-md sm:block">
          ✈️
        </motion.div>
        <motion.div animate={{ y: [0, 16, 0], rotate: [0, -5, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="absolute right-[10%] top-[22%] hidden rounded-full border border-cyan-300/20 bg-cyan-400/10 p-3 text-2xl shadow-lg backdrop-blur-md sm:block">
          🧭
        </motion.div>
        <motion.div animate={{ y: [0, -10, 0], x: [0, 10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} className="absolute bottom-[24%] right-[12%] hidden rounded-full border border-white/15 bg-slate-900/40 p-3 text-2xl shadow-lg backdrop-blur-md sm:block">
          📷
        </motion.div>
      </div>

      <div className="relative mx-auto flex min-h-[82vh] max-w-7xl items-center px-3 py-12 sm:min-h-[92vh] sm:px-6 sm:py-20 lg:px-8 lg:py-32">
        <div className="grid w-full gap-6 sm:gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="max-w-3xl text-white">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="inline-flex max-w-full items-center rounded-full border border-cyan-400/30 bg-white/10 px-3 py-1 text-[11px] font-medium text-cyan-100 shadow-[0_8px_30px_-12px_rgba(6,182,212,0.55)] backdrop-blur sm:text-sm">
              ✦ Curated luxury stays, trusted drivers, and expert local guides
            </motion.div>

            <h1 className="mt-6 text-[2.15rem] font-semibold leading-[0.95] tracking-tight sm:text-5xl lg:text-7xl">
              {headlineWords.map((word, index) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 + index * 0.08 }}
                  className={`mr-3 inline-block ${index === 1 || index === 2 ? 'bg-gradient-to-r from-cyan-200 via-sky-300 to-cyan-100 bg-clip-text text-transparent' : ''}`}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:mt-6 sm:text-lg sm:leading-8">
              Plan your complete journey with destinations, local guides and trusted cab drivers.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-4">
              <motion.a href="#destinations" whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="rounded-full bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_16px_40px_-12px_rgba(6,182,212,0.65)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
                Explore Packages
              </motion.a>
              <motion.a href="#how-it-works" whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
                How it works
              </motion.a>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-8 grid gap-3 grid-cols-2 xl:grid-cols-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75 + index * 0.08 }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left shadow-[0_10px_30px_-16px_rgba(2,6,23,0.7)] backdrop-blur"
                >
                  <div className="text-xl font-semibold text-white sm:text-2xl">{stat.value}</div>
                  <div className="mt-1 text-sm text-slate-300">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-xl rounded-[2rem] border border-white/15 bg-white/12 p-2 shadow-[0_35px_120px_-35px_rgba(2,6,23,0.8)] backdrop-blur-xl sm:p-4">
            <div className="rounded-[1.6rem] border border-white/15 bg-slate-950/70 p-3 text-white shadow-[0_20px_60px_-24px_rgba(2,6,23,0.95)] backdrop-blur-2xl sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Trip planner</p>
                  <h2 className="mt-2 text-2xl font-semibold">Plan your next escape</h2>
                </div>
                <div className="rounded-full border border-cyan-400/20 bg-cyan-500/15 px-3 py-1 text-sm font-medium text-cyan-200">Live</div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4" aria-label="Trip planner form">
                <div className="relative">
                  <label htmlFor="source" className="mb-2 block text-sm text-slate-300">Source</label>
                  <div className={`rounded-2xl border px-3 py-2.5 transition-all sm:px-4 sm:py-3 ${focusedField === 'source' ? 'border-cyan-400/70 bg-white/20 shadow-[0_0_0_2px_rgba(6,182,212,0.2)]' : 'border-white/15 bg-white/10'}`}>
                    <div className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6-5.8-6-11a6 6 0 1112 0c0 5.2-6 11-6 11z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <input
                        id="source"
                        name="source"
                        autoComplete="off"
                        aria-label="Source city"
                        value={source}
                        onChange={(event) => {
                          setSource(event.target.value);
                          setShowSourceSuggestions(true);
                          const exactState = stateTouristPlaces[event.target.value];
                          if (exactState) {
                            setDestination(exactState[0]);
                          }
                        }}
                        readOnly
                        onFocus={() => {
                          setFocusedField('source');
                          setShowSourceSuggestions(true);
                        }}
                        onBlur={() => window.setTimeout(() => setShowSourceSuggestions(false), 120)}
                        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
                        placeholder="From"
                      />
                    </div>
                    {showSourceSuggestions && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-white/10 bg-slate-900/95 p-2 text-sm shadow-lg" role="listbox" aria-label="Source cities">
                        {sourceOptions.map((place) => (
                          <button key={place} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => handleSelectSource(place)} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
                            <span>{place}</span>
                            <span className="text-cyan-300">Source</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <label htmlFor="destination" className="mb-2 block text-sm text-slate-300">Destination</label>
                  <div className={`rounded-2xl border px-3 py-2.5 transition-all sm:px-4 sm:py-3 ${focusedField === 'destination' ? 'border-cyan-400/70 bg-white/20 shadow-[0_0_0_2px_rgba(6,182,212,0.2)]' : 'border-white/15 bg-white/10'}`}>
                    <div className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6-5.8-6-11a6 6 0 1112 0c0 5.2-6 11-6 11z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <input
                        id="destination"
                        name="destination"
                        autoComplete="off"
                        aria-label="Destination city"
                        value={destination}
                        onChange={(event) => {
                          setDestination(event.target.value);
                          setShowSuggestions(true);
                        }}
                        readOnly
                        onFocus={() => {
                          setFocusedField('destination');
                          setShowSuggestions(true);
                        }}
                        onBlur={() => window.setTimeout(() => setShowSuggestions(false), 120)}
                        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
                        placeholder="Where to?"
                      />
                    </div>
                    {showSuggestions && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-white/10 bg-slate-900/95 p-2 text-sm shadow-lg" role="listbox" aria-label="Destinations">
                        {destinationOptions.map((place) => (
                          <button key={place} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => handleSelectDestination(place)} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
                            <span>{place}</span>
                            <span className="text-cyan-300">Popular</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSwap}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-sm font-medium text-cyan-100 backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-auto"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10M7 7v10M17 17H7M17 17V7" />
                    </svg>
                    Swap source & destination
                  </motion.button>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label className="block text-sm text-slate-300">Travel Dates</label>
                    {startDate && endDate && endDate >= startDate && (
                      <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-cyan-200">
                        {Math.max(1, Math.round((new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) / 86400000) + 1)} days
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 transition-all hover:border-cyan-400/50">
                      <label htmlFor="travel-start-date" className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-slate-400">From</label>
                      <input
                        id="travel-start-date"
                        name="travel-start-date"
                        type="date"
                        value={startDate}
                        min={new Date().toISOString().slice(0, 10)}
                        onChange={(event) => {
                          setStartDate(event.target.value);
                          if (endDate && event.target.value > endDate) setEndDate(event.target.value);
                        }}
                        className="w-full bg-transparent text-sm text-white outline-none [&::-webkit-calendar-picker-indicator]:opacity-80"
                      />
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 transition-all hover:border-cyan-400/50">
                      <label htmlFor="travel-end-date" className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-slate-400">To</label>
                      <input
                        id="travel-end-date"
                        name="travel-end-date"
                        type="date"
                        value={endDate}
                        min={startDate || new Date().toISOString().slice(0, 10)}
                        onChange={(event) => setEndDate(event.target.value)}
                        className="w-full bg-transparent text-sm text-white outline-none [&::-webkit-calendar-picker-indicator]:opacity-80"
                      />
                    </div>
                  </div>
                  {startDate && endDate && endDate < startDate && (
                    <p className="mt-2 text-xs font-medium text-rose-300">End date must be on or after the start date.</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">Travellers</label>
                  <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 transition-all hover:border-cyan-400/50 sm:px-4 sm:py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <svg className="h-4 w-4 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16 19a4 4 0 00-8 0M12 13a4 4 0 100-8 4 4 0 000 8z" />
                        </svg>
                        <span className="text-sm text-white">{travellers} {travellers === 1 ? 'traveller' : 'travellers'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setTravellers((value) => Math.max(1, value - 1))} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-900/50 text-lg text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950" aria-label="Decrease traveller count">−</button>
                        <button type="button" onClick={() => setTravellers((value) => value + 1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-cyan-500/20 text-lg text-cyan-200 transition hover:bg-cyan-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950" aria-label="Increase traveller count">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              <motion.button
                onClick={handleSearch}
                disabled={isSearching}
                whileHover={{ scale: 1.01, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-[0_16px_40px_-12px_rgba(6,182,212,0.55)] transition duration-200 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:mt-6"
              >
                {isSearching ? (
                  <>
                    <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="inline-block h-4 w-4 rounded-full border-2 border-slate-950 border-t-transparent" />
                    <span>Curating your journey...</span>
                  </>
                ) : (
                  'Search Trip'
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: [0, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80">
        <div className="flex flex-col items-center gap-2 text-sm font-medium">
          <span>Scroll down</span>
          <span className="text-xl">⌄</span>
        </div>
      </motion.div>
    </section>
  );
}
