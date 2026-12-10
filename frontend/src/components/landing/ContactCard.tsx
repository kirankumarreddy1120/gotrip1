export default function ContactCard() {
  return (
    <div className="overflow-hidden rounded-[2.2rem] border border-white/15 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-0 text-white shadow-[0_28px_90px_-26px_rgba(2,6,23,0.65)]">
      <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="p-5 sm:p-8 lg:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Plan your stay</p>
          <h3 className="mt-3 text-3xl font-semibold sm:text-4xl">Let us craft your next unforgettable India itinerary.</h3>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Share your travel dates, preferred style, and destinations. We will design a premium trip plan with trusted partners and seamless support.
          </p>

          <div className="mt-8 rounded-[1.6rem] border border-white/10 bg-white/10 p-4 backdrop-blur-xl">
            <div className="h-48 overflow-hidden rounded-[1.25rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.22),_transparent_45%),linear-gradient(135deg,_rgba(255,255,255,0.16),_rgba(15,23,42,0.45))]">
              <div className="flex h-full items-center justify-center text-center text-sm text-slate-200">
                <div>
                  <p className="text-lg font-semibold text-white">Google Map Placeholder</p>
                  <p className="mt-2 text-slate-300">Delhi • Mumbai • Bengaluru</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-white/10 p-5 backdrop-blur-xl sm:p-8 lg:border-l lg:border-t-0 lg:p-12">
          <form className="space-y-4" aria-label="Contact form">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-200" htmlFor="contact-name">
                <span className="mb-2 block">Your name</span>
                <input id="contact-name" name="name" type="text" autoComplete="name" required className="w-full rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400" placeholder="Your name" />
              </label>
              <label className="text-sm font-medium text-slate-200" htmlFor="contact-email">
                <span className="mb-2 block">Email</span>
                <input id="contact-email" name="email" type="email" autoComplete="email" required className="w-full rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400" placeholder="Email" />
              </label>
            </div>
            <label className="block text-sm font-medium text-slate-200" htmlFor="contact-phone">
              <span className="mb-2 block">Phone</span>
              <input id="contact-phone" name="phone" type="tel" autoComplete="tel" className="w-full rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400" placeholder="Phone" />
            </label>
            <label className="block text-sm font-medium text-slate-200" htmlFor="contact-message">
              <span className="mb-2 block">Trip details</span>
              <textarea id="contact-message" name="message" rows={4} required className="w-full rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-400" placeholder="Tell us about your trip" />
            </label>
            <button type="submit" className="w-full rounded-full bg-cyan-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-cyan-700 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 dark:hover:bg-cyan-500">
              Send Inquiry
            </button>
          </form>

          <div className="mt-8 space-y-3 text-sm text-slate-200">
            <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-3">
              <p className="font-semibold text-white">Office Address</p>
              <p className="mt-1">12, Garden Street, Connaught Place, New Delhi, India</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-3">
              <p className="font-semibold text-white">Phone</p>
              <p className="mt-1">+91 98765 43210</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-3">
              <p className="font-semibold text-white">Email</p>
              <p className="mt-1">hello@gotripindia.com</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-3">
              <p className="font-semibold text-white">Working Hours</p>
              <p className="mt-1">Mon–Sat • 9:00 AM to 8:00 PM</p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <a href="#" aria-label="Instagram" className="rounded-full border border-white/15 bg-white/10 p-3 text-white transition hover:bg-cyan-500 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">IG</a>
            <a href="#" aria-label="Facebook" className="rounded-full border border-white/15 bg-white/10 p-3 text-white transition hover:bg-cyan-500 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">FB</a>
            <a href="#" aria-label="X" className="rounded-full border border-white/15 bg-white/10 p-3 text-white transition hover:bg-cyan-500 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">X</a>
            <a href="#" aria-label="LinkedIn" className="rounded-full border border-white/15 bg-white/10 p-3 text-white transition hover:bg-cyan-500 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">LI</a>
          </div>
        </div>
      </div>
    </div>
  );
}
