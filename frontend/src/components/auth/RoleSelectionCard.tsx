interface RoleSelectionCardProps {
  title: string;
  description: string;
  illustration: string;
  accent: string;
  onLogin: () => void;
  onRegister: () => void;
}

export default function RoleSelectionCard({ title, description, illustration, accent, onLogin, onRegister }: RoleSelectionCardProps) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className={`flex h-20 w-20 items-center justify-center rounded-[1.5rem] text-4xl ${accent}`}>{illustration}</div>
      <h3 className="mt-6 text-2xl font-semibold text-slate-900">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button onClick={onLogin} className="flex-1 rounded-full bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700">
          Login
        </button>
        <button onClick={onRegister} className="flex-1 rounded-full border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-600">
          Register
        </button>
      </div>
    </div>
  );
}
