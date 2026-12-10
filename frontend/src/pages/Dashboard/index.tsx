import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import apiClient from '../../lib/apiClient';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await apiClient.get('/auth/me');
        setProfile(response.data?.user ?? response.data?.data?.user ?? null);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Unable to load your profile.');
      }
    }

    loadProfile();
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900">
      <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 shadow-lg">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Dashboard</p>
            <h1 className="text-3xl font-bold">Welcome back, {user?.fullName || user?.email || 'traveller'}!</h1>
          </div>
          <button
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-semibold">Your account</h2>
            <dl className="mt-4 space-y-3 text-sm text-slate-600">
              <div>
                <dt className="font-medium text-slate-900">Email</dt>
                <dd>{profile?.email || user?.email || '—'}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">Role</dt>
                <dd>{profile?.role || user?.role || 'traveller'}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-semibold">Next steps</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-600">
              <li>Book a ride or local guide</li>
              <li>Explore curated travel recommendations</li>
              <li>Manage your profile and upcoming trips</li>
            </ul>
          </div>
        </div>

        {error ? <p className="mt-6 text-sm text-red-600">{error}</p> : null}
      </div>
    </main>
  );
}
