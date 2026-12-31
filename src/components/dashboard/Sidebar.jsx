import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  Users,
  UsersRound,
  UserPlus,
  X,
} from 'lucide-react';

import Logo from '../common/Logo.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { schoolInfo } from '../../data/mockData.js';

/**
 * Central administrator navigation — Phase 1 is admin-only, so there are no
 * teacher or student entries here yet.
 */
const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/admissions', label: 'Admissions', icon: Inbox },
  { to: '/dashboard/students', label: 'Students', icon: Users },
  { to: '/dashboard/staff', label: 'Staff', icon: UsersRound },
  { to: '/dashboard/classes', label: 'Classes & Sections', icon: BookOpen },
  { to: '/dashboard/attendance', label: 'Attendance', icon: ClipboardCheck },
  { to: '/dashboard/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/dashboard/accounts', label: 'School Accounts', icon: UserPlus },
  { to: '/dashboard/operations', label: 'School Operations', icon: ClipboardList },
  { to: '/dashboard/profile', label: 'My Profile', icon: UserRound },
];

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const nav = (item, index) => {
    const Icon = item.icon;
    const label = collapsed ? null : item.label;

    return (
      <NavLink
        key={`${item.label}-${index}`}
        to={item.to}
        end={item.end}
        onClick={onCloseMobile}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold transition ${
            isActive
              ? 'bg-gradient-to-r from-brand-gold to-amber-400 text-navy-dark shadow-[0_10px_24px_-14px_rgba(217,119,6,0.95)]'
              : 'text-white hover:bg-white/15'
          } ${collapsed ? 'justify-center px-0' : ''}`
        }
      >
        <Icon size={18} strokeWidth={2.3} className="shrink-0" aria-hidden="true" />
        {label && <span className="truncate">{label}</span>}
      </NavLink>
    );
  };

  return (
    <>
      {/* Desktop / tablet sidebar */}
      <aside
        className={`glass-dark fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/15 transition-all duration-300 lg:flex ${
          collapsed ? 'w-[84px]' : 'w-[268px]'
        }`}
      >
        <Brand collapsed={collapsed} />

        <nav className="mt-4 flex-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
          {!collapsed && (
            <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
              Menu
            </p>
          )}
          <div className="flex flex-col gap-1.5">{NAV.map(nav)}</div>

          {!collapsed && (
            <>
              <div className="my-4 h-px bg-white/25" />
              <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                School
              </p>
              <div className="rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15">
                <p className="text-[12px] font-extrabold text-white">
                  {schoolInfo.levelsOffered[0]} · {schoolInfo.levelsOffered[1]}
                </p>
                <p className="mt-0.5 text-[11.5px] font-semibold text-white/80">
                  {schoolInfo.levelsOffered.slice(2).join(' · ')}
                </p>
              </div>
            </>
          )}
        </nav>

        <div className="border-t border-white/15 p-3">
          {!collapsed && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15">
              <Avatar initials={user?.initials} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-white">{user?.name}</p>
                <p className="truncate text-[11px] font-semibold text-white/80">
                  {user?.roleLabel}
                </p>
              </div>
            </div>
          )}

          {!collapsed && (
            <div className="mb-3">
              <ThemeToggle className="w-full justify-center" />
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className={`flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-brand-orange/85 hover:text-white ${
                collapsed ? 'justify-center px-0' : ''
              }`}
            >
              <LogOut size={18} strokeWidth={2.3} aria-hidden="true" />
              {!collapsed && 'Logout'}
            </button>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 transition hover:bg-white/30 lg:flex"
            >
              <Menu
                size={17}
                className={`transition ${collapsed ? '' : 'rotate-90'}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile off-canvas */}
      <aside
        className={`glass-dark fixed inset-y-0 left-0 z-50 flex w-[276px] flex-col border-r border-white/15 transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-hidden={!mobileOpen}
      >
        <Brand collapsed={false} onClose={onCloseMobile} />

        <nav className="mt-4 flex-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
          <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/80">
            Menu
          </p>
          <div className="flex flex-col gap-1.5">{NAV.map(nav)}</div>
        </nav>

        <div className="border-t border-white/15 p-3">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15">
            <Avatar initials={user?.initials} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-white">{user?.name}</p>
              <p className="truncate text-[11px] font-semibold text-white/80">
                {user?.roleLabel}
              </p>
            </div>
          </div>

          <div className="mb-3">
            <ThemeToggle className="w-full justify-center" />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-brand-orange/85 hover:text-white"
          >
            <LogOut size={18} strokeWidth={2.3} aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

function Brand({ collapsed, onClose }) {
  return (
    <div
      className={`flex items-center gap-2.5 border-b border-white/15 px-3 py-4 ${
        collapsed ? 'justify-center px-0' : ''
      }`}
    >
      <Logo size={40} variant="light" />
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[13.5px] font-extrabold text-white">
            {schoolInfo.badgeName}
          </p>
          <p className="truncate text-[10.5px] font-semibold text-white/80">School Portal</p>
        </div>
      )}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-lg p-1.5 text-white hover:bg-white/15"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

function Avatar({ initials }) {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-gold to-amber-500 text-[13px] font-extrabold text-navy-dark">
      {initials || 'A'}
    </span>
  );
}
