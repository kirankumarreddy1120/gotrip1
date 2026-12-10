const footerColumns = [
  {
    title: 'Company',
    links: ['About', 'Destinations', 'How It Works', 'Careers']
  },
  {
    title: 'Traveller',
    links: ['Book a Trip', 'Trip Planner', 'My Bookings', 'Support']
  },
  {
    title: 'Drivers',
    links: ['Become a Driver', 'Driver Dashboard', 'Earnings', 'Safety']
  },
  {
    title: 'Guides',
    links: ['Become a Guide', 'Guide Dashboard', 'Tours', 'Resources']
  },
  {
    title: 'Support',
    links: ['Help Center', 'Contact Us', 'Live Chat', 'Status']
  },
  {
    title: 'Legal',
    links: ['Privacy', 'Terms', 'Cookies', 'Security']
  }
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-2xl font-semibold text-white">GoTrip India</p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
              Premium travel booking experiences for modern explorers, combining stays, transport, guides, and seamless planning in one beautiful platform.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#" className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm text-slate-200 transition hover:-translate-y-0.5 hover:bg-cyan-500 hover:text-slate-950">Instagram</a>
              <a href="#" className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm text-slate-200 transition hover:-translate-y-0.5 hover:bg-cyan-500 hover:text-slate-950">Facebook</a>
              <a href="#" className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm text-slate-200 transition hover:-translate-y-0.5 hover:bg-cyan-500 hover:text-slate-950">X</a>
            </div>
          </div>

          <div className="rounded-[1.9rem] border border-white/10 bg-white/10 p-6 shadow-[0_20px_40px_-20px_rgba(2,6,23,0.55)] backdrop-blur-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Newsletter</p>
            <h3 className="mt-3 text-xl font-semibold text-white">Stay inspired with travel updates.</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">Get curated destination ideas and premium offers in your inbox.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input className="w-full rounded-full border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus-visible:border-cyan-400" placeholder="Enter your email" aria-label="Email address" />
              <button className="rounded-full bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">Subscribe</button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-6">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-white">{column.title}</h4>
              <ul className="mt-4 space-y-2 text-sm text-slate-400">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#home" className="transition hover:text-cyan-300">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GoTrip India. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <a href="#home" className="transition hover:text-cyan-300">Privacy</a>
            <a href="#home" className="transition hover:text-cyan-300">Terms</a>
            <a href="#home" className="transition hover:text-cyan-300">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
