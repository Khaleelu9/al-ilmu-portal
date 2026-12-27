import { Link } from 'react-router-dom';
import { CalendarDays, ChevronDown, LogOut, Menu, MoonStar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { defaultSession, defaultTerm, schoolInfo } from '../../data/mockData.js';

const TITLES = {
  admin: { title: 'Administrator Dashboard', subtitle: 'Full school overview & management' },
  teacher: { title: 'Teacher Dashboard', subtitle: 'Attendance, grading & classes' },
  student: { title: 'Student / Parent Dashboard', subtitle: 'Results, attendance & timetable' },
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatToday() {
  const d = new Date();
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Glass top header: mobile menu trigger, page title, live date,
 * session/term selector and the signed-in user.
 */
export default function DashboardHeader({ onOpenMobile, collapsed }) {
  const { user, role, signOut } = useAuth();
  const meta = TITLES[role] || TITLES.student;

  return (
    <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="glass mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue ring-1 ring-brand-blue/20 transition hover:bg-brand-blue/15 lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[12px] text-slate-500 sm:block">{meta.subtitle}</p>
        </div>

        {/* Session / term */}
        <div className="hidden items-center gap-2 md:flex">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/70 px-2.5 py-1.5 text-[12px] font-bold text-brand-blue ring-1 ring-white/60">
            <CalendarDays size={14} aria-hidden="true" />
            {defaultSession}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-gold/15 px-2.5 py-1.5 text-[12px] font-bold text-amber-700 ring-1 ring-brand-gold/35">
            {defaultTerm}
            <ChevronDown size={13} aria-hidden="true" />
          </span>
        </div>

        {/* Live date */}
        <span className="hidden items-center gap-1.5 text-[12px] font-semibold text-slate-500 xl:inline-flex">
          <MoonStar size={14} className="text-brand-sky" aria-hidden="true" />
          {formatToday()}
        </span>

        {/* User */}
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard/profile"
            className="flex items-center gap-2.5 rounded-xl bg-white/70 px-2 py-1.5 ring-1 ring-white/60 transition hover:bg-white"
            title="View profile"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-blue to-brand-sky text-[12px] font-extrabold text-white">
              {user?.initials}
            </span>
            <span className="hidden min-w-0 flex-col leading-tight sm:flex">
              <span className="max-w-[150px] truncate text-[13px] font-bold text-slate-800">
                {user?.name}
              </span>
              <span className="text-[10.5px] font-semibold uppercase tracking-wide text-brand-orange">
                {user?.roleLabel}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={signOut}
            title="Logout"
            aria-label="Logout"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-orange/10 text-brand-orange ring-1 ring-brand-orange/25 transition hover:bg-brand-orange hover:text-white"
          >
            <LogOut size={16} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Mobile session strip */}
      <div className="mx-auto mt-2 flex max-w-[1400px] gap-2 overflow-x-auto pb-1 md:hidden">
        <span className="shrink-0 rounded-lg bg-white/70 px-2.5 py-1.5 text-[11.5px] font-bold text-brand-blue ring-1 ring-white/60">
          {defaultSession}
        </span>
        <span className="shrink-0 rounded-lg bg-brand-gold/15 px-2.5 py-1.5 text-[11.5px] font-bold text-amber-700 ring-1 ring-brand-gold/35">
          {defaultTerm}
        </span>
        <span className="shrink-0 rounded-lg bg-white/70 px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 ring-1 ring-white/60">
          {formatToday()}
        </span>
      </div>

      <span className="sr-only">{schoolInfo.badgeName} portal — {collapsed ? 'collapsed' : 'expanded'} sidebar</span>
    </header>
  );
}
