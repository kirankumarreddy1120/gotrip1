import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.18),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-12">
      <div className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white/90 p-8 text-center shadow-[0_25px_80px_-30px_rgba(15,23,42,0.25)] backdrop-blur sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">We lost the trail.</h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
          The page you are looking for may have moved, been removed, or never existed. Let’s get you back to the journey.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700">
            Back to home
          </Link>
          <Link to="/trip-planner" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:text-cyan-700">
            Open trip planner
          </Link>
        </div>
      </div>
    </div>
  );
}
