import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCheck,
  Clock,
  RefreshCw,
  Save,
  UserPlus,
  Users,
} from 'lucide-react';

import { useToast } from '../../components/common/Toast.jsx';
import { fetchDayMarks, fetchRoster, saveDayMarks } from '../../services/attendance.js';
import { fetchClasses, fetchSections, fetchSessions } from '../../services/structure.js';
import { isRtlClass } from '../../lib/sectionMeta.js';

const todayISO = () => new Date().toISOString().slice(0, 10);

const STATUSES = [
  { value: 'Present', on: 'bg-emerald-strong text-white ring-emerald/40' },
  { value: 'Late', on: 'bg-gold-strong text-white ring-gold/40' },
  { value: 'Absent', on: 'bg-rose-700 text-white ring-rose-400/40' },
];

const inputCls =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none transition focus:border-emerald disabled:opacity-60';

function longDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Daily roll call — pick a section, class and date, mark every student
 * Present / Late / Absent, and save to `public.attendance`. The dashboard's
 * "Present Today" / "Absent Today" cards count these rows live.
 */
export default function AttendancePage() {
  const toast = useToast();

  const [sections, setSections] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sectionId, setSectionId] = useState('');
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [day, setDay] = useState(todayISO());

  const [roster, setRoster] = useState([]);
  const [marks, setMarks] = useState({});
  const [loadingStructure, setLoadingStructure] = useState(true);
  const [loadingRoll, setLoadingRoll] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  /* ---------------------------------------------------------- structure */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [secs, ses] = await Promise.all([fetchSections(), fetchSessions()]);
        if (!alive) return;
        setSections(secs);
        setSessions(ses);
        if (secs.length) setSectionId((id) => id || secs[0].id);
      } catch (err) {
        if (alive) setError(err.message);
      } finally {
        if (alive) setLoadingStructure(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!sectionId) return;
    let alive = true;
    (async () => {
      try {
        const list = await fetchClasses({ sectionId });
        if (!alive) return;
        setClasses(list);
        setClassId((id) => (list.some((c) => c.id === id) ? id : list[0]?.id || ''));
      } catch (err) {
        if (alive) setError(err.message);
      }
    })();
    return () => {
      alive = false;
    };
  }, [sectionId]);

  /* --------------------------------------------------------------- roll */
  const loadRoll = useCallback(async () => {
    if (!classId) {
      setRoster([]);
      setMarks({});
      setLoadingRoll(false);
      return;
    }
    setLoadingRoll(true);
    setError('');
    try {
      const [students, existing] = await Promise.all([fetchRoster(classId), fetchDayMarks(day)]);
      setRoster(students);
      const onlyClass = {};
      for (const s of students) if (existing[s.id]) onlyClass[s.id] = existing[s.id];
      setMarks(onlyClass);
    } catch (err) {
      setError(err.message);
      setRoster([]);
      setMarks({});
    } finally {
      setLoadingRoll(false);
    }
  }, [classId, day]);

  useEffect(() => {
    loadRoll();
  }, [loadRoll]);

  /* ------------------------------------------------------------ derived */
  const activeSession = sessions.find((s) => s.is_active) || null;

  const groupedClasses = useMemo(() => {
    if (!classes.length) return null;
    const hasCategories = classes.some((c) => c.category);
    if (!hasCategories) return null;
    const groups = [];
    for (const c of classes) {
      const key = c.category || '';
      let group = groups.find((g) => g.key === key);
      if (!group) {
        group = { key, items: [] };
        groups.push(group);
      }
      group.items.push(c);
    }
    return groups;
  }, [classes]);

  const summary = useMemo(() => {
    const counts = { Present: 0, Late: 0, Absent: 0 };
    for (const s of roster) {
      const st = marks[s.id];
      if (st) counts[st] += 1;
    }
    return {
      ...counts,
      unmarked: roster.length - (counts.Present + counts.Late + counts.Absent),
    };
  }, [roster, marks]);

  const currentSection = sections.find((s) => s.id === sectionId);
  const currentClass = classes.find((c) => c.id === classId);

  /* ------------------------------------------------------------- actions */
  function toggleMark(studentId, status) {
    setMarks((m) => {
      const next = { ...m };
      if (next[studentId] === status) delete next[studentId];
      else next[studentId] = status;
      return next;
    });
  }

  function markAllPresent() {
    setMarks(Object.fromEntries(roster.map((s) => [s.id, 'Present'])));
  }

  async function handleSave() {
    if (!roster.length) return;
    setSaving(true);
    try {
      const written = await saveDayMarks({
        day,
        classId,
        sessionId: activeSession?.id || null,
        marks,
      });
      toast.push(
        written
          ? `Saved ${written} mark${written === 1 ? '' : 's'} for ${currentClass?.name || 'class'} · ${longDate(day)}`
          : 'Nothing to save — mark at least one student first.',
      );
      if (written) loadRoll();
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setSaving(false);
    }
  }

  /* --------------------------------------------------------------- views */
  if (loadingStructure) {
    return (
      <div className="glass-panel flex items-center gap-3 rounded-2xl px-5 py-10 text-sm font-bold text-ink-2">
        <RefreshCw size={18} className="animate-spin text-emerald" aria-hidden="true" />
        Loading sections and classes…
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* header */}
      <div className="glass-panel flex flex-wrap items-end justify-between gap-4 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
            Daily roll call
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Attendance
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            Mark each student Present, Late or Absent — the dashboard counts update with these
            records.
          </p>
        </div>
        {activeSession && (
          <span className="rounded-xl border border-line bg-surface px-3.5 py-2 text-[13px] font-extrabold text-ink-2">
            Session {activeSession.name}
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      )}

      {/* controls */}
      <div className="glass-panel rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
          <label className="block min-w-[190px] flex-1">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Section</span>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className={inputCls}
              disabled={!sections.length}
            >
              {sections.length === 0 && <option value="">No sections</option>}
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block min-w-[220px] flex-1">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Class / level</span>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className={inputCls}
              disabled={!classes.length}
            >
              {classes.length === 0 && <option value="">No classes in this section</option>}
              {groupedClasses
                ? groupedClasses.map((g) => (
                    <optgroup key={g.key || 'general'} label={g.key || 'General'}>
                      {g.items.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                  ))
                : classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
            </select>
          </label>

          <label className="block lg:w-56">
            <span className="mb-1.5 block text-[13px] font-bold text-ink">Date</span>
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value || todayISO())}
              className={inputCls}
            />
          </label>

          <button
            type="button"
            onClick={markAllPresent}
            disabled={loadingRoll || !roster.length}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-surface-2 disabled:opacity-60"
          >
            <CheckCheck size={16} strokeWidth={2.4} aria-hidden="true" /> Mark all present
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loadingRoll || !roster.length}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-strong disabled:opacity-60"
          >
            {saving ? (
              <>
                <RefreshCw size={16} className="animate-spin" aria-hidden="true" /> Saving…
              </>
            ) : (
              <>
                <Save size={16} strokeWidth={2.4} aria-hidden="true" /> Save roll call
              </>
            )}
          </button>
        </div>
      </div>

      {/* summary chips */}
      <div className="flex flex-wrap gap-2.5">
        <SummaryChip label="Present" count={summary.Present} cls="bg-emerald-tint text-emerald-strong ring-emerald/30" />
        <SummaryChip label="Late" count={summary.Late} cls="bg-gold-tint text-gold-strong ring-gold/30" />
        <SummaryChip label="Absent" count={summary.Absent} cls="bg-rose-50 text-rose-700 ring-rose-200" />
        <SummaryChip label="Not marked" count={summary.unmarked} cls="bg-surface-2 text-ink-2 ring-line" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-[12px] font-extrabold text-ink-2 ring-1 ring-line">
          <CalendarCheck size={13} strokeWidth={2.5} aria-hidden="true" />
          {longDate(day)}
        </span>
      </div>

      {/* roll call */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
              <Users size={17} strokeWidth={2.3} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[15px] font-extrabold text-ink sm:text-base">
                {currentClass ? currentClass.name : 'Select a class'}
                {currentSection ? ` · ${currentSection.name}` : ''}
              </h2>
              <p className="text-[11.5px] font-semibold text-ink-2">
                {loadingRoll
                  ? 'Loading roll…'
                  : `${roster.length} active student${roster.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wide text-ink-2">
            <Clock size={13} strokeWidth={2.5} aria-hidden="true" /> One mark per student per day
          </span>
        </div>

        {loadingRoll ? (
          <p className="px-5 py-10 text-center text-sm font-bold text-ink-2">
            <RefreshCw size={16} className="mr-2 inline animate-spin text-emerald" aria-hidden="true" />
            Loading the class roll…
          </p>
        ) : roster.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-[15px] font-extrabold text-ink">No active students in this class</p>
            <p className="mt-1 text-sm font-semibold text-ink-2">
              Register students into {currentClass?.name || 'this class'} and they will appear here
              for roll call.
            </p>
            <Link
              to="/dashboard/students/new"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong"
            >
              <UserPlus size={16} /> Register student
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-2 p-4 sm:p-5">
            {roster.map((s) => {
              const rtl = isRtlClass(s.full_name || '');
              return (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-sm font-extrabold text-white">
                    {(s.full_name || '?').trim().charAt(0).toUpperCase()}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span
                        className={`block truncate text-[14px] font-bold text-ink ${rtl ? 'arabic' : ''}`}
                        dir={rtl ? 'rtl' : undefined}
                      >
                        {s.full_name}
                      </span>
                      {s.arabic_name && (
                        <span className="arabic text-[13px] font-semibold text-ink-2" lang="ar" dir="rtl">
                          {s.arabic_name}
                        </span>
                      )}
                    </span>
                    <span className="block font-mono text-[11px] font-bold text-ink-2">
                      {s.admission_no}
                    </span>
                  </span>

                  <div className="flex gap-1.5" role="group" aria-label={`Mark ${s.full_name}`}>
                    {STATUSES.map((st) => {
                      const on = marks[s.id] === st.value;
                      return (
                        <button
                          key={st.value}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleMark(s.id, st.value)}
                          className={`rounded-lg px-3 py-1.5 text-[12px] font-extrabold transition ${
                            on ? st.on : 'bg-surface text-ink ring-1 ring-line hover:bg-surface-2'
                          }`}
                        >
                          {st.value}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function SummaryChip({ label, count, cls }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-extrabold ring-1 ring-inset ${cls}`}
    >
      {label}
      <span className="tabular-nums">{count}</span>
    </span>
  );
}
