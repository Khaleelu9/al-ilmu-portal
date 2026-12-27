import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookMarked,
  CalendarCheck,
  FileSpreadsheet,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  NotebookPen,
  Timer,
  UserRound,
  Users,
  X,
} from 'lucide-react';

import Logo from '../common/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { schoolInfo, demoAccounts } from '../../data/mockData.js';

/** Role → navigation model. Section links scroll to an anchor on the dashboard. */
const NAV = {
  admin: [
    { type: 'link', to: '/dashboard/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { type: 'anchor', href: '#users', label: 'User Management', icon: Users },
    { type: 'anchor', href: '#session', label: 'Session & Term', icon: Timer },
    { type: 'anchor', href: '#announcements', label: 'Announcements', icon: Bell },
    { type: 'link', to: '/dashboard/profile', label: 'Profile', icon: UserRound },
  ],
  teacher: [
    { type: 'link', to: '/dashboard/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { type: 'anchor', href: '#attendance', label: 'Daily Attendance', icon: CalendarCheck },
    { type: 'anchor', href: '#grades', label: 'CA & Exam Grades', icon: NotebookPen },
    { type: 'link', to: '/dashboard/profile', label: 'Profile', icon: UserRound },
  ],
  student: [
    { type: 'link', to: '/dashboard/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { type: 'anchor', href: '#timetable', label: 'Weekly Timetable', icon: Timer },
    { type: 'anchor', href: '#results', label: 'Term Results', icon: FileSpreadsheet },
    { type: 'link', to: '/dashboard/profile', label: 'Profile', icon: UserRound },
  ],
};

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const items = NAV[role] || NAV.student;

  const handleLogout = () => {
    signOut();
    navigate('/login', { replace: true });
  };

  const goTo = (item) => {
    onCloseMobile();

    if (item.type === 'link') {
      navigate(item.to);
      return;
    }

    // Anchor links: go home first if we're on a different dashboard page.
    const onDashboardPage = location.pathname.startsWith('/dashboard/');
    const target = item.href;

    if (!onDashboardPage || location.pathname === '/dashboard') {
      navigate(`/dashboard/${role}${target}`);
      return;
    }

    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', target);
    } else {
      navigate(`/dashboard/${role}${target}`);
    }
  };

  const nav = (item, index) => {
    const Icon = item.icon;
    const label = collapsed ? null : item.label;

    if (item.type === 'link') {
      return (
        <NavLink
          key={`${item.label}-${index}`}
          to={item.to}
          end={item.end}
          onClick={onCloseMobile}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition ${
              isActive
                ? 'bg-gradient-to-r from-brand-gold to-amber-400 text-brand-blue-dark shadow-[0_10px_24px_-14px_rgba(234,179,8,0.95)]'
                : 'text-white/80 hover:bg-white/15 hover:text-white'
            } ${collapsed ? 'justify-center px-0' : ''}`
          }
        >
          <Icon size={18} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
          {label && <span className="truncate">{label}</span>}
        </NavLink>
      );
    }

    return (
      <button
        key={`${item.label}-${index}`}
        type="button"
        onClick={() => goTo(item)}
        title={collapsed ? item.label : undefined}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-white/80 transition hover:bg-white/15 hover:text-white ${
          collapsed ? 'justify-center px-0' : ''
        }`}
      >
        <Icon size={18} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
        {label && <span className="truncate">{label}</span>}
      </button>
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
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
              Menu
            </p>
          )}
          <div className="flex flex-col gap-1.5">{items.map(nav)}</div>

          <div className="my-4 h-px bg-white/15" />

          {!collapsed && (
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
              Academics
            </p>
          )}
          <div className={`flex flex-col gap-1.5 ${collapsed ? 'opacity-70' : ''}`}>
            <QuickFact icon={BookMarked} label="Levels" value="Nursery · Primary · JSS" collapsed={collapsed} />
            <QuickFact icon={ListChecks} label="Meals / day" value="2 · plan optional" collapsed={collapsed} />
          </div>
        </nav>

        <div className="border-t border-white/15 p-3">
          {!collapsed && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15">
              <Avatar initials={user?.initials} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-white">{user?.name}</p>
                <p className="truncate text-[11px] text-white/60">{user?.roleLabel}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className={`flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold text-white/85 transition hover:bg-brand-orange/85 hover:text-white ${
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
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white ring-1 ring-white/20 transition hover:bg-white/25 lg:flex"
            >
              <Menu size={17} className={`transition ${collapsed ? '' : 'rotate-90'}`} aria-hidden="true" />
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
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
            Menu
          </p>
          <div className="flex flex-col gap-1.5">{items.map(nav)}</div>
        </nav>

        <div className="border-t border-white/15 p-3">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15">
            <Avatar initials={user?.initials} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-white/60">{user?.roleLabel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold text-white/85 transition hover:bg-brand-orange/85 hover:text-white"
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
    <div className={`flex items-center gap-2.5 border-b border-white/15 px-3 py-4 ${collapsed ? 'justify-center px-0' : ''}`}>
      <Logo size={40} variant="light" />
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[13.5px] font-extrabold text-white">
            {schoolInfo.badgeName}
          </p>
          <p className="truncate text-[10.5px] text-white/60">School Portal</p>
        </div>
      )}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/15 hover:text-white"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

function QuickFact({ icon: Icon, label, value, collapsed }) {
  return (
    <div
      title={collapsed ? `${label}: ${value}` : undefined}
      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-white/70 ${
        collapsed ? 'justify-center px-0' : ''
      }`}
    >
      <Icon size={16} strokeWidth={2.2} className="shrink-0 text-brand-sky-light" aria-hidden="true" />
      {!collapsed && (
        <span className="min-w-0 flex-1 truncate text-[12px]">
          {label}: <span className="font-semibold text-white/90">{value}</span>
        </span>
      )}
    </div>
  );
}

function Avatar({ initials }) {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-gold to-amber-500 text-[13px] font-extrabold text-brand-blue-dark">
      {initials || demoAccounts.student.initials}
    </span>
  );
}
