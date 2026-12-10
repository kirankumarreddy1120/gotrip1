import { useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppContext } from '../../context/AppContext';

const links = [
  { label: 'Destinations', href: '#destinations' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact Us', href: '#contact' }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const { theme, setTheme } = useContext(AppContext);
  const darkMode = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = (window.scrollY / scrollHeight) * 100;
      setScrollProgress(scrolled);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['home', ...links.map((link) => link.href.replace('#', ''))];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target?.id) {
          setActiveSection(visible.target.id);
        }
      },
      { threshold: [0.3, 0.6] }
    );

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, []);

  const shellClass = scrolled
    ? darkMode
      ? 'border-slate-800/40 bg-slate-950/40 backdrop-blur-md'
      : 'border-white/30 bg-white/30 backdrop-blur-md'
    : darkMode
    ? 'border-slate-800/20 bg-slate-950/20 backdrop-blur-sm'
    : 'border-white/20 bg-white/20 backdrop-blur-sm';

  const textClass = darkMode ? 'text-white' : 'text-slate-900';
  const navLinkHoverClass = darkMode ? 'hover:bg-slate-800/50 hover:text-white' : 'hover:bg-cyan-50/80 hover:text-cyan-700';

  const shadowClass = scrolled ? 'shadow-[0_12px_40px_-12px_rgba(15,23,42,0.25)]' : 'shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)]';

  return (
    <>
      {/* Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-sky-600 origin-left z-[60]"
        style={{ scaleX: scrollProgress / 100 }}
        transition={{ type: 'spring', stiffness: 100, damping: 30 }}
      />

      <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${shellClass} ${textClass} ${shadowClass}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          {/* Logo */}
          <motion.a
            href="#home"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 rounded-full px-2 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950"
          >
            <motion.span
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-sky-700 text-base font-bold text-white shadow-[0_10px_30px_-12px_rgba(6,182,212,0.7)] sm:h-11 sm:w-11"
              whileHover={{ rotate: 12 }}
            >
              G
            </motion.span>
            <span className="hidden font-semibold sm:inline-block sm:text-lg dark:text-white">GoTrip India</span>
          </motion.a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((link) => {
              const isActive = activeSection === link.href.replace('#', '') || (link.href === '#home' && activeSection === 'home');
              return (
                <motion.div key={link.label} className="relative">
                  <motion.a
                    href={link.href}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className={`relative rounded-lg px-4 py-2 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ${
                      isActive ? 'text-cyan-600 dark:text-cyan-400' : `${navLinkHoverClass} ${darkMode ? 'text-slate-300' : 'text-slate-600'}`
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-sky-600 rounded-full"
                        layoutId="activeNav"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </motion.a>
                </motion.div>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Icon */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className={`hidden rounded-full p-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 sm:inline-flex ${
                darkMode
                  ? 'hover:bg-slate-800/50 text-slate-300 hover:text-white'
                  : 'hover:bg-cyan-50/80 text-slate-600 hover:text-cyan-700'
              }`}
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </motion.button>

            {/* Notification Icon */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`hidden p-2.5 rounded-full transition relative sm:inline-flex ${
                darkMode
                  ? 'hover:bg-slate-800/50 text-slate-300 hover:text-white'
                  : 'hover:bg-cyan-50/80 text-slate-600 hover:text-cyan-700'
              }`}
              aria-label="Notifications"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <motion.span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} />
            </motion.button>

            {/* Dark Mode Toggle */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1, rotate: 20 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTheme(darkMode ? 'light' : 'dark')}
              className={`hidden rounded-full border px-3 py-2 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 sm:inline-flex ${
                darkMode
                  ? 'border-slate-700/40 bg-slate-800/40 hover:bg-slate-700/60 text-slate-200'
                  : 'border-slate-300/40 bg-slate-100/40 hover:bg-slate-100/80 text-slate-700'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </motion.button>

            {/* Login Button */}
            <motion.a
              href="/login"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className={`hidden rounded-full border px-5 py-2 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 sm:inline-flex ${
                darkMode
                  ? 'border-slate-700/40 bg-slate-800/40 hover:bg-slate-700/60 text-slate-200'
                  : 'border-slate-300/40 bg-white/40 hover:bg-white/80 text-slate-700 hover:border-cyan-400/60'
              }`}
            >
              Login
            </motion.a>

            {/* Sign Up Button */}
            <motion.a
              href="/register-selection"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="hidden rounded-full bg-gradient-to-r from-cyan-600 to-sky-700 px-6 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(6,182,212,0.5)] transition hover:shadow-[0_12px_32px_-8px_rgba(6,182,212,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 sm:inline-flex"
            >
              Sign Up
            </motion.a>

            {/* Mobile Menu Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setOpen((value) => !value)}
              className={`inline-flex rounded-full p-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 md:hidden ${
                darkMode ? 'bg-slate-800/50 hover:bg-slate-800 text-white' : 'bg-slate-100/50 hover:bg-slate-100 text-slate-900'
              }`}
              aria-label="Toggle navigation"
              aria-expanded={open}
              aria-controls="mobile-navigation"
            >
              <motion.svg
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </motion.svg>
            </motion.button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {open ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`overflow-hidden border-t md:hidden ${
                darkMode ? 'border-slate-800/40 bg-slate-950/40' : 'border-white/40 bg-white/40'
              }`}
            >
              <div id="mobile-navigation" className="px-3 py-3 space-y-2 sm:px-4 sm:py-4">
                <nav className="flex flex-col gap-2" aria-label="Mobile">
                  {links.map((link, index) => {
                    const isActive = activeSection === link.href.replace('#', '') || (link.href === '#home' && activeSection === 'home');
                    return (
                      <motion.a
                        key={link.label}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 4 }}
                        className={`rounded-2xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ${
                          isActive
                            ? darkMode
                              ? 'bg-cyan-600/20 text-cyan-400'
                              : 'bg-cyan-600/20 text-cyan-700'
                            : darkMode
                            ? 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                            : 'text-slate-600 hover:bg-cyan-50/80 hover:text-cyan-700'
                        }`}
                      >
                        {link.label}
                      </motion.a>
                    );
                  })}
                </nav>

                <motion.div className="mt-4 pt-4 border-t border-slate-400/20 flex flex-col gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setTheme(darkMode ? 'light' : 'dark')}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      darkMode
                        ? 'border border-slate-700/40 bg-slate-800/40 text-slate-100 hover:bg-slate-700/60'
                        : 'border border-slate-300/40 bg-white/40 text-slate-700 hover:bg-white/80'
                    }`}
                  >
                    {darkMode ? 'Light Mode' : 'Dark Mode'}
                  </motion.button>
                  <motion.a
                    href="/login"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className={`rounded-full px-4 py-2 text-sm font-semibold text-center ${
                      darkMode
                        ? 'border border-slate-700/40 bg-slate-800/40 text-slate-100 hover:bg-slate-700/60'
                        : 'border border-slate-300/40 bg-white/40 text-slate-700 hover:bg-white/80'
                    }`}
                  >
                    Login
                  </motion.a>
                  <motion.a
                    href="/register-selection"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="rounded-full bg-gradient-to-r from-cyan-600 to-sky-700 px-4 py-2.5 text-sm font-semibold text-white text-center"
                  >
                    Sign Up
                  </motion.a>
                </motion.div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
