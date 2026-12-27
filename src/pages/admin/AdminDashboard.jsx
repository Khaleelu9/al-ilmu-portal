import { useMemo, useState } from 'react';
import { School, Users, Building2, Utensils, TrendingUp, Activity } from 'lucide-react';

import StatCard from '../../components/common/StatCard.jsx';
import UserManagementTable from '../../components/dashboard/admin/UserManagementTable.jsx';
import SessionTermSelector from '../../components/dashboard/admin/SessionTermSelector.jsx';
import AnnouncementsManager from '../../components/dashboard/admin/AnnouncementsManager.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  classes,
  mealPlanCounts,
  students,
  teachers,
} from '../../data/mockData.js';

export default function AdminDashboard() {
  const [viewClass, setViewClass] = useState('all');

  const counts = useMemo(() => mealPlanCounts(students), []);
  const activeStudents = students.filter((s) => s.status === 'active');
  const activeClasses = classes.length;
  const schoolPct = counts.total ? Math.round((counts.school / counts.total) * 100) : 0;

  const perClass = useMemo(() => {
    return classes.map((c) => ({
      ...c,
      count: activeStudents.filter((s) => s.classId === c.id).length,
    }));
  }, [activeStudents]);

  const shown = viewClass === 'all' ? activeStudents : activeStudents.filter((s) => s.classId === viewClass);

  return (
    <div className="flex flex-col gap-5">
      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={School}
          label="Total Students"
          value={activeStudents.length}
          hint="Nursery through JSS 3"
          accent="blue"
        />
        <StatCard
          icon={Users}
          label="Total Teachers"
          value={teachers.filter((t) => t.status === 'active').length}
          hint="Full-time & subject teachers"
          accent="sky"
        />
        <StatCard
          icon={Building2}
          label="Active Classes"
          value={activeClasses}
          hint="Nursery A → JSS 3"
          accent="gold"
        />
        <StatCard
          icon={Utensils}
          label="Meal Plan Subscribers"
          value={counts.school}
          hint={`${counts.home} on home food · ${schoolPct}% subscribed`}
          accent="emerald"
        />
      </section>

      {/* Meal split bar */}
      <section className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
              Feeding plan split
            </h2>
            <p className="text-[12.5px] text-slate-500">
              Two meals daily — the meal plan is optional for every family.
            </p>
          </div>
          <div className="flex gap-2">
            <StatusBadge skin="emerald">School plan · {counts.school}</StatusBadge>
            <StatusBadge skin="slate">Home food · {counts.home}</StatusBadge>
          </div>
        </div>

        <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200" role="img"
             aria-label={`${counts.school} on the school meal plan, ${counts.home} on home food`}>
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
            style={{ width: `${schoolPct}%` }}
          />
          <div className="h-full flex-1 bg-gradient-to-r from-slate-300 to-slate-400" />
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {[
            { k: 'School Meal Plan', v: counts.school, c: 'text-emerald-600' },
            { k: 'Home Food', v: counts.home, c: 'text-slate-600' },
            { k: 'Total enrolled', v: counts.total, c: 'text-brand-blue' },
          ].map((r) => (
            <div key={r.k} className="rounded-xl bg-white/70 px-3.5 py-2.5 ring-1 ring-white/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{r.k}</p>
              <p className={`font-display text-xl font-extrabold ${r.c}`}>{r.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Session selector + class enrolment */}
      <div className="grid gap-5 xl:grid-cols-[1fr_1.15fr]">
        <SessionTermSelector />

        <section className="rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
                Enrolment by class
              </h2>
              <p className="text-[12.5px] text-slate-500">Tap a class to filter the table below</p>
            </div>
            <TrendingUp size={18} className="text-brand-sky" aria-hidden="true" />
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2">
            <FilterChip active={viewClass === 'all'} onClick={() => setViewClass('all')}>
              All classes
            </FilterChip>
            {perClass.map((c) => (
              <FilterChip
                key={c.id}
                active={viewClass === c.id}
                onClick={() => setViewClass(viewClass === c.id ? 'all' : c.id)}
              >
                {c.name} · {c.count}
              </FilterChip>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 px-3.5 py-3 ring-1 ring-slate-200/70">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Showing
            </p>
            <p className="mt-0.5 font-display text-lg font-extrabold text-brand-blue-dark">
              {shown.length} student{shown.length === 1 ? '' : 's'}
              <span className="ml-2 text-sm font-semibold text-slate-500">
                {viewClass === 'all'
                  ? 'across all classes'
                  : `in ${classes.find((c) => c.id === viewClass)?.name}`}
              </span>
            </p>
          </div>

          <p className="mt-3 flex items-center gap-2 text-[12.5px] text-slate-500">
            <Activity size={14} className="text-brand-orange" aria-hidden="true" />
            Live roster preview — the full directory is below.
          </p>
        </section>
      </div>

      <UserManagementTable />
      <AnnouncementsManager />
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-[12.5px] font-bold transition ${
        active
          ? 'bg-brand-blue text-white shadow-sm'
          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 hover:bg-white'
      }`}
    >
      {children}
    </button>
  );
}
