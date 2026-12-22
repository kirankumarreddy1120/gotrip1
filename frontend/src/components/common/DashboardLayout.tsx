import { type ReactNode } from 'react';
import DashboardRoleSwitcher from './DashboardRoleSwitcher';

interface NavigationItem {
  label: string;
  icon: string;
}

interface DashboardLayoutProps {
  brandTitle: string;
  brandSubtitle: string;
  navigationItems: NavigationItem[];
  activeSection: string;
  onNavigate: (section: string) => void;
  headerEyebrow: string;
  headerTitle: string;
  headerBadge: string;
  children: ReactNode;
}

export default function DashboardLayout({
  brandTitle,
  brandSubtitle,
  navigationItems,
  activeSection,
  onNavigate,
  headerEyebrow,
  headerTitle,
  headerBadge,
  children
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.16),_transparent_40%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 shadow-[0_25px_80px_-30px_rgba(2,132,199,0.45)] backdrop-blur xl:flex-row">
        <aside className="w-full border-b border-slate-200 bg-slate-950 px-4 py-5 text-white xl:w-72 xl:border-b-0 xl:border-r xl:px-6 xl:py-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">{brandTitle}</p>
            <h2 className="mt-3 text-2xl font-semibold">{brandTitle === 'GoTrip' ? 'Traveller Hub' : brandTitle}</h2>
            <p className="mt-2 text-sm text-slate-400">{brandSubtitle}</p>
          </div>

          <nav className="mt-8 flex flex-wrap gap-2 xl:flex-col xl:gap-2" aria-label="Dashboard navigation">
            {navigationItems.map((item) => {
              const isActive = activeSection === item.label;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.label)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${isActive ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">{headerEyebrow}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{headerTitle}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
                {headerBadge}
              </div>
              <DashboardRoleSwitcher />
            </div>
          </div>

          <div className="mt-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
