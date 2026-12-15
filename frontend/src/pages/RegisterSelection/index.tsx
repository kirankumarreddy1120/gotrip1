import { useNavigate } from 'react-router-dom';
import RoleSelectionCard from '../../components/auth/RoleSelectionCard';

const roles = [
  {
    title: 'Traveller',
    description: 'Create an account to plan your ideal getaway, book stays, rides, and local experiences.',
    illustration: '🧳',
    accent: 'bg-cyan-50 text-cyan-700',
    registerPath: '/register/traveller'
  },
  {
    title: 'Cab Driver',
    description: 'Join as a driver to manage your schedule, accept ride requests, and grow your business.',
    illustration: '🚖',
    accent: 'bg-amber-50 text-amber-700',
    registerPath: '/register/driver'
  },
  {
    title: 'Tour Guide',
    description: 'Register to showcase your expertise, connect with travelers, and manage guided trips.',
    illustration: '🗺️',
    accent: 'bg-emerald-50 text-emerald-700',
    registerPath: '/register/guide'
  }
];

export default function RegisterSelectionPage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Create your account</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Choose your role and begin your GoTrip journey.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Pick the role that fits you best and continue to the next step in your travel experience.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {roles.map((role) => (
            <RoleSelectionCard
              key={role.title}
              title={role.title}
              description={role.description}
              illustration={role.illustration}
              accent={role.accent}
              onLogin={() => navigate('/login', { state: { role: role.title === 'Traveller' ? 'traveller' : role.title === 'Cab Driver' ? 'driver' : 'guide', explicitRoleSignIn: true } })}
              onRegister={() => navigate(role.registerPath)}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button onClick={() => navigate('/')} className="text-sm font-medium text-slate-600 transition hover:text-cyan-600">
            Back to home →
          </button>
        </div>
      </div>
    </main>
  );
}
