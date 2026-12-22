import { useNavigate } from 'react-router-dom';

const registrationPaths: Record<string, string> = {
  traveller: '/register/traveller',
  driver: '/register/driver',
  guide: '/register/guide'
};

export default function DashboardRoleSwitcher() {
  const navigate = useNavigate();

  return (
    <select
      aria-label="Switch role"
      defaultValue=""
      onChange={(event) => {
        const path = registrationPaths[event.target.value];
        if (path) {
          navigate(path);
        }
      }}
      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
    >
      <option value="" disabled>Switch role</option>
      <option value="traveller">Traveller</option>
      <option value="driver">Cab Driver</option>
      <option value="guide">Tour Guide</option>
    </select>
  );
}