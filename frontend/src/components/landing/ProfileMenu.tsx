import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../lib/apiClient';
import apiClient from '../../lib/apiClient';

interface ProfileData {
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  profileImage?: string;
  profilePicture?: string;
  profilePhoto?: string;
  preferredLanguage?: string;
  bio?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  licenseNumber?: string;
  languages?: string[];
  experience?: number;
  governmentId?: string;
  avatar?: string;
};

interface ProfileDraft {
  fullName: string;
  phoneNumber: string;
  profileImage: string;
  preferredLanguage: string;
  bio: string;
  vehicleType: string;
  vehicleNumber: string;
  licenseNumber: string;
  languages: string;
  experience: string;
  governmentId: string;
}

const profilePaths: Record<string, string> = {
  traveller: '/traveller/profile',
  driver: '/driver/profile',
  guide: '/guide/profile',
  admin: '/auth/me'
};

const roleLabels: Record<string, string> = {
  traveller: 'Traveller',
  driver: 'Cab Driver',
  guide: 'Tour Guide',
  admin: 'Admin'
};

const dashboardPaths: Record<string, string> = {
  traveller: '/traveller',
  driver: '/driver',
  guide: '/guide',
  admin: '/admin'
};

function createDraft(profile: ProfileData | null, fallbackName = ''): ProfileDraft {
  return {
    fullName: profile?.fullName || profile?.name || fallbackName,
    phoneNumber: profile?.phoneNumber || profile?.phone || '',
    profileImage: profile?.profileImage || profile?.profilePicture || profile?.profilePhoto || profile?.avatar || '',
    preferredLanguage: profile?.preferredLanguage || '',
    bio: profile?.bio || '',
    vehicleType: profile?.vehicleType || '',
    vehicleNumber: profile?.vehicleNumber || '',
    licenseNumber: profile?.licenseNumber || '',
    languages: profile?.languages?.join(', ') || '',
    experience: profile?.experience?.toString() || '',
    governmentId: profile?.governmentId || ''
  };
}

export default function ProfileMenu({ darkMode }: { darkMode: boolean }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [draft, setDraft] = useState<ProfileDraft>(() => createDraft(null));

  const role = user?.role?.toLowerCase() || '';
  const profilePath = profilePaths[role];
  const dashboardPath = dashboardPaths[role] || '/dashboard';
  const name = profile?.fullName || profile?.name || user?.fullName || user?.email || 'Account';
  const email = profile?.email || user?.email || '';
  const image = profile?.profileImage || profile?.profilePicture || profile?.profilePhoto || profile?.avatar || user?.avatar || '';
  const roleLabel = roleLabels[role] || 'Account';
  const initials = name.split(/\s+/).map((part) => part[0] || '').slice(0, 2).join('').toUpperCase() || 'U';

  useEffect(() => {
    let isCurrent = true;

    if (!profilePath) {
      setProfile(null);
      return () => {
        isCurrent = false;
      };
    }

    setProfileLoading(true);
    setProfileError('');
    apiClient.get<{ data?: ProfileData; user?: ProfileData }>(profilePath)
      .then((response) => {
        const nextProfile = response.data?.data || response.data?.user || response.data as ProfileData;
        if (isCurrent && nextProfile && typeof nextProfile === 'object') {
          setProfile(nextProfile);
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) setProfileError(getErrorMessage(error));
      })
      .finally(() => {
        if (isCurrent) setProfileLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [profilePath, user?.id]);

  function openProfile(edit: boolean) {
    setDraft(createDraft(profile, user?.fullName || ''));
    setIsEditing(edit && role !== 'admin');
    setSaveError('');
    setMenuOpen(false);
    setDialogOpen(true);
  }

  function openDashboardSection(section: string) {
    setMenuOpen(false);
    navigate(dashboardPath, { state: { dashboardSection: section } });
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profilePath || role === 'admin') return;

    const payload = role === 'traveller'
      ? {
          fullName: draft.fullName,
          phoneNumber: draft.phoneNumber,
          profilePicture: draft.profileImage,
          preferredLanguage: draft.preferredLanguage,
          bio: draft.bio
        }
      : role === 'driver'
        ? {
            fullName: draft.fullName,
            phoneNumber: draft.phoneNumber,
            profileImage: draft.profileImage,
            vehicleType: draft.vehicleType,
            vehicleNumber: draft.vehicleNumber,
            licenseNumber: draft.licenseNumber
          }
        : {
            fullName: draft.fullName,
            phoneNumber: draft.phoneNumber,
            profileImage: draft.profileImage,
            languages: draft.languages.split(',').map((language) => language.trim()).filter(Boolean),
            experience: Number(draft.experience) || 0,
            governmentId: draft.governmentId,
            bio: draft.bio
          };

    setIsSaving(true);
    setSaveError('');
    try {
      const response = await apiClient.put<{ data?: ProfileData }>(profilePath, payload);
      setProfile(response.data?.data || {
        ...profile,
        name: draft.fullName,
        phone: draft.phoneNumber,
        profileImage: draft.profileImage
      });
      setIsEditing(false);
    } catch (error: unknown) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/', { replace: true });
  }

  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 disabled:opacity-70 ${darkMode ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'}`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Profile: ${name}, ${roleLabel}`}
        className={`flex max-w-[220px] items-center gap-2 rounded-full border px-2 py-1.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${darkMode ? 'border-slate-700/50 bg-slate-800/50 hover:bg-slate-800' : 'border-slate-300/60 bg-white/50 hover:bg-white/80'}`}
      >
        {image ? (
          <img src={image} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-xs font-bold text-white">{initials}</span>
        )}
        <span className="hidden min-w-0 text-left xl:block">
          <span className={`block max-w-32 truncate text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{name}</span>
          <span className={`block text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{roleLabel}</span>
        </span>
        <span aria-hidden="true" className="hidden text-xs text-slate-500 xl:inline">⌄</span>
      </button>

      {menuOpen ? (
        <div role="menu" className={`absolute right-0 z-[70] mt-3 w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border shadow-xl ${darkMode ? 'border-slate-700 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900'}`}>
          <div className={`flex items-center gap-3 border-b px-4 py-4 ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
            {image ? <img src={image} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-600 font-bold text-white">{initials}</span>}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className={`truncate text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{roleLabel}{email ? ` · ${email}` : ''}</p>
            </div>
          </div>
          {profileError ? <p className="px-4 pt-3 text-xs text-rose-600">Profile details could not be loaded.</p> : null}
          <div className="p-2">
            <button type="button" role="menuitem" onClick={() => openProfile(false)} className="w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cyan-50 hover:text-cyan-800">View Profile</button>
            {role !== 'admin' ? <button type="button" role="menuitem" onClick={() => openProfile(true)} className="w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cyan-50 hover:text-cyan-800">Edit Profile</button> : null}
            {role === 'traveller' ? <button type="button" role="menuitem" onClick={() => openDashboardSection('Booking History')} className="w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cyan-50 hover:text-cyan-800">My Bookings</button> : null}
            {role === 'driver' ? <button type="button" role="menuitem" onClick={() => openDashboardSection('Ride Requests')} className="w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cyan-50 hover:text-cyan-800">Ride Requests</button> : null}
            {role === 'guide' ? <button type="button" role="menuitem" onClick={() => openDashboardSection('Tour Requests')} className="w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cyan-50 hover:text-cyan-800">Guide Requests</button> : null}
            <button type="button" role="menuitem" onClick={() => openDashboardSection('Settings')} className="w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cyan-50 hover:text-cyan-800">Settings</button>
            <button type="button" role="menuitem" onClick={handleLogout} className="mt-1 w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-50">Logout</button>
          </div>
        </div>
      ) : null}

      {dialogOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setDialogOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title" onClick={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">{roleLabel}</p>
                <h2 id="profile-dialog-title" className="mt-1 text-2xl font-semibold">{isEditing ? 'Edit Profile' : 'View Profile'}</h2>
              </div>
              <button type="button" onClick={() => setDialogOpen(false)} aria-label="Close profile" className="rounded-full p-2 text-slate-500 hover:bg-slate-100">✕</button>
            </div>

            {profileLoading ? <p className="mt-6 text-sm text-slate-500">Loading profile…</p> : (
              <form className="mt-5 space-y-4" onSubmit={saveProfile}>
                <label className="block text-sm font-medium text-slate-700">Full name
                  <input required value={draft.fullName} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, fullName: event.target.value }))} className={inputClass} />
                </label>
                <label className="block text-sm font-medium text-slate-700">Email
                  <input value={email} readOnly className={inputClass} />
                </label>
                <label className="block text-sm font-medium text-slate-700">Phone
                  <input value={draft.phoneNumber} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, phoneNumber: event.target.value }))} className={inputClass} />
                </label>
                {role !== 'admin' ? <label className="block text-sm font-medium text-slate-700">Profile picture URL
                  <input type="url" value={draft.profileImage} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, profileImage: event.target.value }))} className={inputClass} />
                </label> : null}
                {role === 'traveller' ? <>
                  <label className="block text-sm font-medium text-slate-700">Preferred language
                    <input value={draft.preferredLanguage} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, preferredLanguage: event.target.value }))} className={inputClass} />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">About
                    <textarea value={draft.bio} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))} className={inputClass} rows={3} />
                  </label>
                </> : null}
                {role === 'driver' ? <>
                  <label className="block text-sm font-medium text-slate-700">Vehicle type
                    <input value={draft.vehicleType} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, vehicleType: event.target.value }))} className={inputClass} />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">Vehicle number
                    <input value={draft.vehicleNumber} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, vehicleNumber: event.target.value }))} className={inputClass} />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">License number
                    <input value={draft.licenseNumber} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, licenseNumber: event.target.value }))} className={inputClass} />
                  </label>
                </> : null}
                {role === 'guide' ? <>
                  <label className="block text-sm font-medium text-slate-700">Languages (comma separated)
                    <input value={draft.languages} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, languages: event.target.value }))} className={inputClass} />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">Years of experience
                    <input type="number" min="0" value={draft.experience} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, experience: event.target.value }))} className={inputClass} />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">About
                    <textarea value={draft.bio} disabled={!isEditing} onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))} className={inputClass} rows={3} />
                  </label>
                </> : null}
                {saveError ? <p role="alert" className="text-sm text-rose-700">{saveError}</p> : null}
                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setDialogOpen(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Close</button>
                  {isEditing ? <button type="submit" disabled={isSaving} className="rounded-full bg-cyan-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{isSaving ? 'Saving…' : 'Save changes'}</button> : null}
                </div>
              </form>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}