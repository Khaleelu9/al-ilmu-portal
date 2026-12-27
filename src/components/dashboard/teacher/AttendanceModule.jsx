import { useMemo, useState } from 'react';
import { CalendarCheck, CalendarDays, CheckCheck, RotateCcw } from 'lucide-react';

import { useToast } from '../../common/Toast.jsx';
import StatusBadge from '../../common/StatusBadge.jsx';
import {
  classes,
  demoAccounts,
  students,
  studentsInClass,
  weeklySchedule,
} from '../../../data/mockData.js';

const STATUSES = [
  { id: 'present', label: 'Present', badge: 'emerald', className: 'bg-emerald-600 text-white ring-emerald-600' },
  { id: 'late', label: 'Late', badge: 'gold', className: 'bg-amber-500 text-white ring-amber-500' },
  { id: 'absent', label: 'Absent', badge: 'red', className: 'bg-rose-600 text-white ring-rose-600' },
];

const EMPTY = 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50';

/**
 * Daily attendance: pick a class and a day (the school runs Mon–Sun),
 * toggle each learner Present / Absent / Late, then save.
 */
export default function AttendanceModule() {
  const { push } = useToast();
  const teacherClasses = demoAccounts.teacher.assignedClasses;

  const [classId, setClassId] = useState(teacherClasses[0] || classes[9].id);
  const [day, setDay] = useState(() => {
    const idx = new Date().getDay(); // 0 = Sunday
    return weeklySchedule[idx === 0 ? 6 : idx - 1].day;
  });
  const [marks, setMarks] = useState({});
  const [savedAt, setSavedAt] = useState(null);

  const roster = useMemo(() => studentsInClass(classId), [classId]);
  const dayMeta = weeklySchedule.find((d) => d.day === day);
  const kinds = (dayMeta?.blocks || []).map((b) => b.kind);

  const tally = STATUSES.reduce(
    (acc, s) => ({ ...acc, [s.id]: roster.filter((r) => marks[r.id] === s.id).length }),
    {},
  );
  const unmarked = roster.length - Object.values(marks).filter((v) => STATUSES.some((s) => s.id === v)).length;

  const setStatus = (id, status) => setMarks((m) => ({ ...m, [id]: status }));

  const markAll = (status) => {
    const next = {};
    roster.forEach((r) => {
      next[r.id] = status;
    });
    setMarks(next);
  };

  const reset = () => {
    setMarks({});
    setSavedAt(null);
  };

  const save = () => {
    if (roster.length === 0) {
      push('This class has no students yet.', { tone: 'info' });
      return;
    }
    if (unmarked > 0) {
      push(`${unmarked} student${unmarked === 1 ? '' : 's'} still unmarked.`, { tone: 'info' });
      return;
    }
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSavedAt(stamp);
    push(`Attendance saved for ${classes.find((c) => c.id === classId)?.name} · ${day}`);
  };

  return (
    <section
      id="attendance"
      className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white ring-1 ring-white/40">
            <CalendarCheck size={18} strokeWidth={2.3} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
              Daily Attendance
            </h2>
            <p className="text-[12.5px] text-slate-500">
              {roster.length} on roll{savedAt ? ` · saved ${savedAt}` : ''}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => markAll('present')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-[12.5px] font-bold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
          >
            <CheckCheck size={14} aria-hidden="true" /> All present
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-[12.5px] font-bold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-200"
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>

      {/* Class + day selectors */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="att-class" className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Class
          </label>
          <select
            id="att-class"
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setMarks({});
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-sky focus:bg-white focus:ring-2 focus:ring-brand-sky/25"
          >
            {classes
              .filter((c) => teacherClasses.includes(c.id))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.level}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label htmlFor="att-day" className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Day (school week runs Mon – Sun)
          </label>
          <select
            id="att-day"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-sky focus:bg-white focus:ring-2 focus:ring-brand-sky/25"
          >
            {weeklySchedule.map((d) => (
              <option key={d.day} value={d.day}>
                {d.day} —{' '}
                {d.blocks.map((b) => (b.kind === 'western' ? 'Western' : b.kind === 'tahfiz' ? 'Tahfiz' : 'Islamiyya')).join(' + ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* What runs today */}
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-brand-blue/6 px-3.5 py-2.5 ring-1 ring-brand-blue/15">
        <CalendarDays size={15} className="text-brand-blue" aria-hidden="true" />
        <span className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-brand-blue">
          {day} runs
        </span>
        {kinds.map((k) => (
          <span
            key={k}
            className="rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-brand-blue-dark ring-1 ring-brand-blue/20"
          >
            {k === 'western' ? 'Western Education' : k === 'tahfiz' ? 'Qur\'anic Memorisation (Tahfiz)' : 'Islamiyya'}
          </span>
        ))}
      </div>

      {/* Tally */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {STATUSES.map((s) => (
          <div key={s.id} className="rounded-xl bg-slate-50 px-3 py-2.5 text-center ring-1 ring-slate-200/70">
            <p className="font-display text-xl font-extrabold text-slate-700">{tally[s.id]}</p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Roster */}
      <ul className="mt-4 flex flex-col gap-2">
        {roster.map((s, i) => {
          const current = marks[s.id];
          return (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10 text-[11px] font-extrabold text-brand-blue">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-slate-800">{s.name}</p>
                  <p className="font-mono text-[11px] text-slate-400">{s.id}</p>
                </div>
              </div>

              <div className="flex gap-1.5" role="group" aria-label={`Attendance for ${s.name}`}>
                {STATUSES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatus(s.id, st.id)}
                    aria-pressed={current === st.id}
                    className={`rounded-lg px-3 py-1.5 text-[12px] font-bold ring-1 ring-inset transition ${
                      current === st.id ? st.className : EMPTY
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </li>
          );
        })}

        {roster.length === 0 && (
          <li className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-bold text-slate-500">No students on this roll yet</p>
            <p className="mt-1 text-[13px] text-slate-400">Records arrive once the backend is connected.</p>
          </li>
        )}
      </ul>

      {/* Summary + save */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3.5 py-3 ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge skin="emerald">{tally.present} present</StatusBadge>
          <StatusBadge skin="gold">{tally.late} late</StatusBadge>
          <StatusBadge skin="red">{tally.absent} absent</StatusBadge>
          {unmarked > 0 && <StatusBadge skin="slate">{unmarked} unmarked</StatusBadge>}
        </div>

        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
        >
          <CheckCheck size={16} strokeWidth={2.4} aria-hidden="true" />
          Save attendance
        </button>
      </div>

      <p className="mt-2 text-[11.5px] text-slate-400">
        Demo roster sample: {students.length} learners loaded from mock data.
      </p>
    </section>
  );
}
