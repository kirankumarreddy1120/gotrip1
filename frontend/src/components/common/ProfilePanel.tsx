import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useNotifications } from '../../context/NotificationContext';

interface ProfilePanelProps {
  title: string;
  subtitle: string;
  roleLabel: string;
  initialValues: {
    fullName: string;
    email: string;
    phone: string;
    location?: string;
    roleDetail: string;
  };
  accountInfo: Array<{ label: string; value: string }>;
  preferences: string[];
}

export default function ProfilePanel({
  title,
  subtitle,
  roleLabel,
  initialValues,
  accountInfo,
  preferences
}: ProfilePanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(initialValues);
  const [passwords, setPasswords] = useState({ current: '', newPassword: '', confirmPassword: '' });
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [preferenceState, setPreferenceState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(preferences.map((item) => [item, true]))
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addNotification } = useNotifications();

  useEffect(() => {
    return () => {
      if (previewImage?.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  const initials = useMemo(() => {
    return formData.fullName
      .split(' ')
      .map((part) => part[0] ?? '')
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U';
  }, [formData.fullName]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPreviewImage((previous) => {
      if (previous?.startsWith('blob:')) {
        URL.revokeObjectURL(previous);
      }
      return URL.createObjectURL(file);
    });
  };

  const handleSave = () => {
    setIsEditing(false);
    addNotification('Profile updated', `${title} was updated successfully.`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-2xl font-semibold text-slate-700">
              {previewImage ? <img src={previewImage} alt="Profile preview" className="h-full w-full object-cover" /> : initials}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">{roleLabel}</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">{subtitle}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Upload photo
            </button>
            <button
              type="button"
              onClick={() => setIsEditing((value) => !value)}
              className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              {isEditing ? 'Cancel' : 'Edit profile'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xl font-semibold text-slate-900">Profile details</h4>
                <p className="mt-1 text-sm text-slate-600">Update personal information and role-specific details.</p>
              </div>
              {isEditing ? (
                <button type="button" onClick={handleSave} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                  Save changes
                </button>
              ) : null}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Full name</span>
                <input
                  value={formData.fullName}
                  onChange={(event) => setFormData((current) => ({ ...current, fullName: event.target.value }))}
                  disabled={!isEditing}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </label>
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Email</span>
                <input
                  value={formData.email}
                  onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                  disabled={!isEditing}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </label>
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Phone</span>
                <input
                  value={formData.phone}
                  onChange={(event) => setFormData((current) => ({ ...current, phone: event.target.value }))}
                  disabled={!isEditing}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </label>
              {formData.location ? (
                <label className="block text-sm text-slate-700">
                  <span className="mb-2 block font-medium">Location</span>
                  <input
                    value={formData.location}
                    onChange={(event) => setFormData((current) => ({ ...current, location: event.target.value }))}
                    disabled={!isEditing}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                  />
                </label>
              ) : null}
              <label className="block text-sm text-slate-700 md:col-span-2">
                <span className="mb-2 block font-medium">Role detail</span>
                <input
                  value={formData.roleDetail}
                  onChange={(event) => setFormData((current) => ({ ...current, roleDetail: event.target.value }))}
                  disabled={!isEditing}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </label>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="text-xl font-semibold text-slate-900">Change password</h4>
            <p className="mt-1 text-sm text-slate-600">This is a UI-only password experience for the mock dashboard.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Current password</span>
                <input
                  type="password"
                  value={passwords.current}
                  onChange={(event) => setPasswords((current) => ({ ...current, current: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400"
                />
              </label>
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">New password</span>
                <input
                  type="password"
                  value={passwords.newPassword}
                  onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400"
                />
              </label>
              <label className="block text-sm text-slate-700">
                <span className="mb-2 block font-medium">Confirm password</span>
                <input
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={(event) => setPasswords((current) => ({ ...current, confirmPassword: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-cyan-400"
                />
              </label>
            </div>
            <button type="button" className="mt-4 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
              Update password
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="text-xl font-semibold text-slate-900">Manage preferences</h4>
            <div className="mt-6 space-y-3">
              {preferences.map((item) => (
                <div key={item} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium text-slate-700">{item}</span>
                  <button
                    type="button"
                    onClick={() => setPreferenceState((current) => ({ ...current, [item]: !current[item] }))}
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${preferenceState[item] ? 'bg-cyan-50 text-cyan-700' : 'bg-slate-200 text-slate-700'}`}
                  >
                    {preferenceState[item] ? 'On' : 'Off'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="text-xl font-semibold text-slate-900">Account information</h4>
            <div className="mt-6 space-y-3">
              {accountInfo.map((item) => (
                <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-1 font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
