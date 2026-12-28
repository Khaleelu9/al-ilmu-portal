import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, LogOut, Menu, MoonStar } from 'lucide-react';

import ThemeToggle from '../common/ThemeToggle.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchSessions } from '../../services/structure.js';
import { schoolInfo } from '../../data/mockData.js';

const TITLES = {
  admin: {
    title: 'Central Administrator',
    subtitle: 'Students, staff, classes and sessions — one place',
  },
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
 * Glass top header: mobile menu trigger, page title, live date, the active
 * academic session, the light/dark toggle and the signed-in administrator.
 */
export default function DashboardHeader({ onOpenMobile, collapsed }) {
  const { user, signOut } = useAuth();
  const meta = TITLES.admin;

  const [sessionName, setSessionName] = useState('');

  useEffect(() => {
    let alive = true;
    fetchSessions()
      .then((rows) => {
        if (!alive) return;
        const active = rows.find((s) => s.is_active) || rows[0];
        setSessionName(active?.name || '');
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="glass mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy/10 text-navy ring-1 ring-navy/25 transition hover:bg-navy/15 lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-extrabold text-ink sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[12px] font-semibold text-ink-2 sm:block">
            {meta.subtitle}
          </p>
        </div>

        {/* Active academic session */}
        {sessionName && (
          <span className="hidden items-center gap-1.5 rounded-lg bg-emerald-tint px-2.5 py-1.5 text-[12px] font-extrabold text-emerald-strong ring-1 ring-emerald/40 md:inline-flex">
            <CalendarDays size={14} aria-hidden="true" />
            {sessionName}
          </span>
        )}

        {/* Live date */}
        <span className="hidden items-center gap-1.5 text-[12px] font-bold text-ink-2 xl:inline-flex">
          <MoonStar size={14} className="text-gold" aria-hidden="true" />
          {formatToday()}
        </span>

        <ThemeToggle compact className="shrink-0" />

        {/* User */}
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard/profile"
            className="flex items-center gap-2.5 rounded-xl bg-surface/80 px-2 py-1.5 ring-1 ring-line transition hover:bg-surface"
            title="View profile"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-navy to-emerald text-[12px] font-extrabold text-white">
              {user?.initials}
            </span>
            <span className="hidden min-w-0 flex-col leading-tight sm:flex">
              <span className="max-w-[150px] truncate text-[13px] font-bold text-ink">
                {user?.name}
              </span>
              <span className="text-[10.5px] font-extrabold uppercase tracking-wide text-gold-strong">
                {user?.roleLabel}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={signOut}
            title="Logout"
            aria-label="Logout"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold-strong ring-1 ring-gold/40 transition hover:bg-gold hover:text-white"
          >
            <LogOut size={16} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Mobile strip */}
      <div className="mx-auto mt-2 flex max-w-[1400px] gap-2 overflow-x-auto pb-1 md:hidden">
        {sessionName && (
          <span className="shrink-0 rounded-lg bg-emerald-tint px-2.5 py-1.5 text-[11.5px] font-extrabold text-emerald-strong ring-1 ring-emerald/40">
            {sessionName}
          </span>
        )}
        <span className="shrink-0 rounded-lg bg-surface/80 px-2.5 py-1.5 text-[11.5px] font-bold text-ink ring-1 ring-line">
          {formatToday()}
        </span>
      </div>

      <span className="sr-only">
        {schoolInfo.badgeName} portal — {collapsed ? 'collapsed' : 'expanded'} sidebar
      </span>
    </header>
  );
}
