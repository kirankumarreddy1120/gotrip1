import { useNavigate } from 'react-router-dom';
import RoleSelectionCard from '../../components/auth/RoleSelectionCard';

const roles = [
  {
    title: 'Traveller',
    loginRole: 'traveller',
    description: 'Plan your ideal getaway, book stays, rides, and local experiences in one place.',
    illustration: '🧳',
    accent: 'bg-cyan-50 text-cyan-700',
    registerPath: '/register/traveller'
  },
  {
    title: 'Cab Driver',
    loginRole: 'driver',
    description: 'Accept ride requests, manage your schedule, and grow your travel business.',
    illustration: '🚖',
    accent: 'bg-amber-50 text-amber-700',
    registerPath: '/register/driver'
  },
  {
    title: 'Tour Guide',
    loginRole: 'guide',
    description: 'Showcase your expertise, connect with travelers, and manage guided trips.',
    illustration: '🗺️',
    accent: 'bg-emerald-50 text-emerald-700',
    registerPath: '/register/guide'
  }
];

export default function LoginSelectionPage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Choose your access</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Sign in as the traveler, driver, or guide you want to be.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Select the role that fits your journey and continue with a smooth, secure login experience.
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
              onLogin={() => navigate('/login', { state: { role: role.loginRole, explicitRoleSignIn: true } })}
              onRegister={() => navigate(role.registerPath)}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button onClick={() => navigate('/login', { state: { role: 'admin', explicitRoleSignIn: true } })} className="text-sm font-medium text-slate-600 transition hover:text-cyan-600">
            Admin Login →
          </button>
        </div>
      </div>
    </main>
  );
}
