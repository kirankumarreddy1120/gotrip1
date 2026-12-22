import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import apiClient from '../../lib/apiClient';

interface ProfileSummary {
  name?: string;
  fullName?: string;
  profileImage?: string;
  profilePicture?: string;
  profilePhoto?: string;
  avatar?: string;
}

const profilePaths: Record<string, string> = {
  traveller: '/traveller/profile',
  driver: '/driver/profile',
  guide: '/guide/profile'
};

const dashboardPaths: Record<string, string> = {
  traveller: '/traveller',
  driver: '/driver',
  guide: '/guide',
  admin: '/admin'
};

const roleLabels: Record<string, string> = {
  traveller: 'Traveller',
  driver: 'Cab Driver',
  guide: 'Tour Guide',
  admin: 'Admin'
};

export default function ProfileDashboardLink({ darkMode }: { darkMode: boolean }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileSummary | null>(null);
  const role = user?.role?.toLowerCase() || '';
  const name = profile?.fullName || profile?.name || user?.fullName || user?.email || 'Account';
  const image = profile?.profileImage || profile?.profilePicture || profile?.profilePhoto || profile?.avatar || user?.avatar;
  const roleLabel = roleLabels[role] || 'Account';
  const initials = name.split(/\s+/).map((part) => part[0] || '').slice(0, 2).join('').toUpperCase() || 'U';

  useEffect(() => {
    const profilePath = profilePaths[role];
    let isCurrent = true;

    if (!profilePath) {
      setProfile(null);
      return () => {
        isCurrent = false;
      };
    }

    apiClient.get<{ data?: ProfileSummary; user?: ProfileSummary }>(profilePath)
      .then((response) => {
        const nextProfile = response.data?.data || response.data?.user || response.data as ProfileSummary;
        if (isCurrent && nextProfile && typeof nextProfile === 'object') setProfile(nextProfile);
      })
      .catch(() => {
        if (isCurrent) setProfile(null);
      });

    return () => {
      isCurrent = false;
    };
  }, [role, user?.id]);

  function openDashboard() {
    navigate(dashboardPaths[role] || '/dashboard', {
      state: { dashboardSection: 'Profile' }
    });
  }

  return (
    <button
      type="button"
      onClick={openDashboard}
      aria-label={`Open ${roleLabel} dashboard profile`}
      title={`Open ${roleLabel} dashboard`}
      className={`flex max-w-[220px] items-center gap-2 rounded-full border px-2 py-1.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${darkMode ? 'border-slate-700/50 bg-slate-800/50 hover:bg-slate-800' : 'border-slate-300/60 bg-white/50 hover:bg-white/80'}`}
    >
      {image ? (
        <img src={image} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-xs font-bold text-white">{initials}</span>
      )}
      <span className="hidden min-w-0 text-left sm:block">
        <span className={`block max-w-28 truncate text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{name}</span>
        <span className={`block text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{roleLabel}</span>
      </span>
    </button>
  );
}