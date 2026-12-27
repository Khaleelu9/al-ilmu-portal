import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  Utensils,
  TrendingUp,
  Clock,
} from 'lucide-react';

import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge, { mealPlanSkin } from '../../components/common/StatusBadge.jsx';
import ScheduleGrid from '../../components/schedule/ScheduleGrid.jsx';
import ResultTable from '../../components/dashboard/student/ResultTable.jsx';
import {
  attendanceHistory,
  attendanceSummary,
  classNameOf,
  demoAccounts,
  mealPlanLabel,
} from '../../data/mockData.js';

const STATUS_SKIN = { present: 'emerald', late: 'gold', absent: 'red' };

export default function StudentDashboard() {
  const me = demoAccounts.student;
  const className = classNameOf(me.classId);

  const recent = useMemo(() => attendanceHistory.slice(0, 8), []);
  const pct = attendanceSummary.percentage;

  return (
    <div className="flex flex-col gap-5">
      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={GraduationCap}
          label="Class"
          value={className}
          hint={`${me.subtitle}`}
          accent="blue"
        />
        <StatCard
          icon={CalendarCheck}
          label="Attendance"
          value={`${pct}%`}
          hint={`${attendanceSummary.present} present of ${attendanceSummary.totalDays} days`}
          accent="emerald"
        />
        <StatCard
          icon={TrendingUp}
          label="Term Average"
          value="88%"
          hint="1st Term · 2026/2027"
          accent="gold"
        />
        <StatCard
          icon={Utensils}
          label="Meal Plan"
          value={me.mealPlan === 'school' ? 'School Plan' : 'Home Food'}
          hint={mealPlanLabel(me.mealPlan)}
          accent={me.mealPlan === 'school' ? 'emerald' : 'sky'}
        />
      </section>

      {/* Profile summary */}
      <section className="glass overflow-hidden rounded-3xl">
        <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-orange">
              Profile summary
            </p>

            <div className="mt-3 flex items-center gap-4">
              <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-sky font-display text-xl font-extrabold text-white ring-2 ring-white/60">
                {me.initials}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl font-extrabold text-brand-blue-dark sm:text-2xl">
                  {me.name}
                </h2>
                <p className="font-mono text-[13px] text-slate-500">{me.id}</p>
              </div>
            </div>

            <dl className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <Detail label="Class" value={className} />
              <Detail label="Session / Term" value="2026/2027 · First Term" />
              <Detail label="Guardian" value={me.guardian} />
              <Detail label="Levels" value="JSS 1 – JSS 3 (no SS)" />
            </dl>
          </div>

          {/* Meal plan badge panel */}
          <div className="flex flex-col justify-center gap-3 bg-gradient-to-br from-brand-blue to-brand-sky p-5 text-white sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold">
              Feeding status
            </p>

            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold ring-1 ring-inset ${
                me.mealPlan === 'school'
                  ? 'bg-emerald-500/30 text-emerald-50 ring-emerald-300/50'
                  : 'bg-white/20 text-white ring-white/40'
              }`}
            >
              <Utensils size={16} strokeWidth={2.4} aria-hidden="true" />
              {mealPlanLabel(me.mealPlan)}
            </span>

            <p className="text-[13.5px] leading-relaxed text-white/85">
              {me.mealPlan === 'school'
                ? 'Two freshly cooked meals are served on campus every school day.'
                : 'Food is packed from home — the school serves it at the right time.'}
            </p>

            <p className="rounded-xl bg-white/15 px-3.5 py-2.5 text-[12.5px] font-semibold leading-snug ring-1 ring-white/25">
              The meal plan is optional. Families may switch between the school plan and home food
              at any time.
            </p>

            <div className="mt-1 flex gap-2">
              <StatusBadge skin={mealPlanSkin(me.mealPlan)}>
                {me.mealPlan === 'school' ? 'Subscribed' : 'Home food'}
              </StatusBadge>
              <StatusBadge skin="blue">2 meals / day</StatusBadge>
            </div>
          </div>
        </div>
      </section>

      {/* Attendance overview */}
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
                Attendance overview
              </h2>
              <p className="text-[12.5px] text-slate-500">This academic session</p>
            </div>
            <TrendingUp size={18} className="text-emerald-500" aria-hidden="true" />
          </div>

          {/* Ring */}
          <div className="mt-4 flex items-center gap-5">
            <div
              className="relative h-28 w-28 shrink-0 rounded-full"
              style={{
                background: `conic-gradient(#10B981 ${pct * 3.6}deg, #e2e8f0 0deg)`,
              }}
              role="img"
              aria-label={`${pct}% attendance`}
            >
              <div className="absolute inset-2.5 flex flex-col items-center justify-center rounded-full bg-white">
                <span className="font-display text-2xl font-extrabold text-brand-blue-dark">
                  {pct}%
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  present
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <LegendRow color="bg-emerald-500" label="Present" value={attendanceSummary.present} />
              <LegendRow color="bg-amber-500" label="Late" value={attendanceSummary.late} />
              <LegendRow color="bg-rose-600" label="Absent" value={attendanceSummary.absent} />
              <LegendRow color="bg-slate-300" label="Total days" value={attendanceSummary.totalDays} />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-3 ring-1 ring-slate-200/70">
            <Clock size={15} className="text-brand-sky" aria-hidden="true" />
            <p className="text-[12.5px] text-slate-600">
              Late arrivals are marked on the register and count towards attendance.
            </p>
          </div>
        </section>

        {/* Recent attendance */}
        <section className="rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
                Recent attendance
              </h2>
              <p className="text-[12.5px] text-slate-500">Last {recent.length} school days</p>
            </div>
            <ClipboardList size={18} className="text-brand-blue" aria-hidden="true" />
          </div>

          {/* crisp, high-contrast list */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-100">
                <tr className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  <th className="px-3.5 py-2.5">Date</th>
                  <th className="px-3.5 py-2.5">Day</th>
                  <th className="px-3.5 py-2.5">Note</th>
                  <th className="px-3.5 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {recent.map((a) => (
                  <tr key={a.date} className="hover:bg-slate-50">
                    <td className="px-3.5 py-2.5 font-mono text-[12.5px] text-slate-600">{a.date}</td>
                    <td className="px-3.5 py-2.5 text-[13px] font-semibold text-slate-800">
                      {a.day}
                    </td>
                    <td className="px-3.5 py-2.5 text-[12.5px] text-slate-500">{a.note}</td>
                    <td className="px-3.5 py-2.5 text-right">
                      <StatusBadge skin={STATUS_SKIN[a.status]}>
                        {a.status[0].toUpperCase() + a.status.slice(1)}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Weekly timetable */}
      <section
        id="timetable"
        className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
              Weekly Timetable
            </h2>
            <p className="text-[12.5px] text-slate-500">
              Mon–Fri Western · Thu + Tahfiz · Sat–Sun Tahfiz &amp; Islamiyya
            </p>
          </div>
          <div className="flex gap-2">
            <StatusBadge skin="blue">Western</StatusBadge>
            <StatusBadge skin="orange">Tahfiz</StatusBadge>
            <StatusBadge skin="gold">Islamiyya</StatusBadge>
          </div>
        </div>

        <div className="mt-4">
          <ScheduleGrid variant="glass" />
        </div>
      </section>

      {/* Term results */}
      <ResultTable />
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-xl border border-white/70 bg-white/75 px-3.5 py-2.5 backdrop-blur-md">
      <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-[14px] font-bold text-brand-blue-dark">{value}</dd>
    </div>
  );
}

function LegendRow({ color, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <span className="flex items-center gap-2 text-slate-600">
        <span className={`h-2.5 w-2.5 rounded-full ${color}`} aria-hidden="true" />
        {label}
      </span>
      <span className="font-bold tabular-nums text-slate-800">{value}</span>
    </div>
  );
}
