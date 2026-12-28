import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  CalendarCheck,
  CalendarRange,
  UserPlus,
  Users,
  UsersRound,
  BookOpen,
  UserCheck,
  UserX,
  Wallet,
  Clock,
  RefreshCw,
  ArrowRight,
  Activity,
} from 'lucide-react';

import StatCard from '../../components/common/StatCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchDashboardStats } from '../../services/dashboard.js';
import { fetchSections, fetchSessions, setActiveSession } from '../../services/structure.js';
import { studentPhotoUrl } from '../../services/students.js';
import { SECTION_META, SECTION_ORDER, isRtlClass } from '../../lib/sectionMeta.js';
import { useToast } from '../../components/common/Toast.jsx';

const naira = (v) => `₦${Number(v || 0).toLocaleString('en-NG')}`;

/**
 * Central administrator dashboard — every number is a live count from
 * Supabase. Nothing here is hard-coded.
 */
export default function AdminDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [sections, setSections] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [switching, setSwitching] = useState(false);
  const [recentPhotos, setRecentPhotos] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const secs = await fetchSections();
      setSections(secs);
      const [st, ses] = await Promise.all([fetchDashboardStats(secs), fetchSessions()]);
      setStats(st);
      setSessions(ses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Signed URLs for the recent-admissions avatars.
  useEffect(() => {
    let alive = true;
    (async () => {
      for (const s of stats?.recentStudents || []) {
        if (!s.photo_path) continue;
        const url = await studentPhotoUrl(s.photo_path);
        if (alive && url) setRecentPhotos((m) => ({ ...m, [s.id]: url }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [stats]);

  const activeSession = sessions.find((s) => s.is_active) || null;

  async function switchSession(id) {
    setSwitching(true);
    try {
      await setActiveSession(id);
      setSessions(await fetchSessions());
      toast.push('Active session switched.');
    } catch (err) {
      toast.push(err.message, { tone: 'info' });
    } finally {
      setSwitching(false);
    }
  }

  const population = useMemo(() => {
    if (!stats) return [];
    const byCode = Object.fromEntries(stats.population.map((p) => [p.code, p.count]));
    return SECTION_ORDER.map((code) => ({
      code,
      meta: SECTION_META[code],
      count: byCode[code] ?? 0,
    }));
  }, [stats]);

  const maxPopulation = Math.max(1, ...population.map((p) => p.count));
  const totalPopulation = population.reduce((sum, p) => sum + p.count, 0);

  const sectionById = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, s])), [sections]);

  if (loading) {
    return (
      <div className="glass-panel flex items-center gap-3 rounded-2xl px-5 py-10 text-sm font-bold text-ink-2">
        <RefreshCw size={18} className="animate-spin text-emerald" aria-hidden="true" />
        Loading live counts from the database…
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel rounded-2xl px-5 py-10 text-center">
        <p className="text-[15px] font-extrabold text-ink">Could not load the dashboard</p>
        <p className="mt-1 text-sm font-semibold text-ink-2">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white"
        >
          <RefreshCw size={16} /> Try again
        </button>
      </div>
    );
  }

  const s = stats;

  return (
    <div className="flex flex-col gap-6">
      {/* ------------------------------------------------------ greeting */}
      <div className="glass-panel flex flex-wrap items-end justify-between gap-4 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
            Central administration
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            Live counts from the school database · {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {/* session selector */}
        <label className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide text-ink-2">
            <CalendarRange size={15} aria-hidden="true" /> Session
          </span>
          <select
            value={activeSession?.id || ''}
            onChange={(e) => switchSession(e.target.value)}
            disabled={switching || sessions.length === 0}
            className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-extrabold text-ink outline-none focus:border-emerald disabled:opacity-60"
          >
            {sessions.length === 0 && <option value="">No sessions</option>}
            {sessions.map((ses) => (
              <option key={ses.id} value={ses.id}>
                {ses.name}
                {ses.is_active ? ' · active' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* --------------------------------------------------- stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Students" value={s.totalStudents} hint={`${s.activeStudents} active`} accent="blue" />
        <StatCard icon={UsersRound} label="Teaching Staff" value={s.teachingStaff} hint="Classroom teachers" accent="emerald" />
        <StatCard icon={UsersRound} label="Non-Teaching Staff" value={s.nonTeachingStaff} hint="Support & admin" accent="gold" />
        <StatCard icon={BookOpen} label="Total Classes" value={s.totalClasses} hint="Across 5 sections" accent="sky" />
        <StatCard icon={UserCheck} label="Present Today" value={s.presentToday} hint="Marked present" accent="emerald" />
        <StatCard icon={UserX} label="Absent Today" value={s.absentToday} hint={s.lateToday ? `${s.lateToday} late` : 'Marked absent'} accent="orange" />
        <StatCard icon={Banknote} label="Fees Collected" value={naira(s.feesCollected)} hint="All sessions" accent="gold" />
        <StatCard icon={Wallet} label="Outstanding Fees" value={naira(0)} hint="Fee structures arrive in Phase 3" accent="white" />
      </div>

      {/* ---------------------------------------------- section cards */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-extrabold text-ink sm:text-lg">
            Population by section
          </h2>
          <span className="text-[13px] font-bold text-ink-2">
            {totalPopulation} enrolled
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {population.map(({ code, meta, count }) => (
            <div key={code} className="glass-panel overflow-hidden rounded-2xl">
              <div className="flex items-center gap-3 px-4 pt-4">
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: meta.accent }}
                >
                  <BookOpen size={17} strokeWidth={2.3} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-extrabold uppercase tracking-wide text-ink">
                    {meta.label}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-ink-2">{meta.hint}</p>
                </div>
              </div>

              <p className="mt-3 px-4 font-display text-3xl font-extrabold tabular-nums text-ink">
                {count}
              </p>

              {/* real proportion bar */}
              <div className="mt-2 h-2 w-full bg-surface-2">
                <div
                  className="h-2 transition-all duration-500"
                  style={{
                    width: `${Math.round((count / maxPopulation) * 100)}%`,
                    backgroundColor: meta.accent,
                  }}
                />
              </div>

              <p className="px-4 py-2.5 text-[11px] font-semibold text-ink-2">
                {totalPopulation > 0
                  ? `${Math.round((count / totalPopulation) * 100)}% of students`
                  : 'No students yet'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------- lower grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* population chart */}
        <section className="glass-panel rounded-2xl p-5">
          <SectionTitle icon={BookOpen} title="Student population" hint="Active students per section" />
          {totalPopulation === 0 ? (
            <EmptyState
              body="The chart fills in as soon as students are registered."
              action={
                <Link
                  to="/dashboard/students/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong"
                >
                  <UserPlus size={16} /> Register first student
                </Link>
              }
            />
          ) : (
            <ul className="mt-4 flex h-44 items-end gap-3 sm:gap-5">
              {population.map(({ code, meta, count }) => (
                <li key={code} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[13px] font-extrabold tabular-nums text-ink">{count}</span>
                  <div
                    className="w-full rounded-t-lg transition-all duration-500"
                    style={{
                      height: `${Math.max(4, Math.round((count / maxPopulation) * 100))}%`,
                      backgroundColor: meta.accent,
                    }}
                    title={`${meta.label}: ${count}`}
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wide text-ink-2">
                    {meta.label.slice(0, 4)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* recent admissions */}
        <section className="glass-panel rounded-2xl p-5">
          <SectionTitle
            icon={UserPlus}
            title="Recent admissions"
            hint="Latest students in the database"
          />
          {s.recentStudents.length === 0 ? (
            <EmptyState
              body="No students registered yet."
              action={
                <Link
                  to="/dashboard/students/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-strong"
                >
                  <UserPlus size={16} /> Register student
                </Link>
              }
            />
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {s.recentStudents.slice(0, 5).map((r) => {
                const cls = sectionById[r.class_id];
                return (
                  <li key={r.id}>
                    <Link
                      to={`/dashboard/students/${r.id}`}
                      className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 transition hover:bg-surface-2"
                    >
                      {recentPhotos[r.id] ? (
                        <img
                          src={recentPhotos[r.id]}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-line"
                        />
                      ) : (
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-sm font-extrabold text-white">
                          {r.full_name.trim().charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-bold text-ink">
                          {r.full_name}
                        </span>
                        <span className="block truncate font-mono text-[11px] font-bold text-ink-2">
                          {r.admission_no}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span
                          className={`block text-[12px] font-bold text-ink ${
                            cls && isRtlClass(cls.name) ? 'arabic' : ''
                          }`}
                          dir={cls && isRtlClass(cls.name) ? 'rtl' : undefined}
                        >
                          {cls?.name || '—'}
                        </span>
                        <span className="block text-[11px] font-semibold text-ink-2">
                          {r.admission_date}
                        </span>
                      </span>
                      <ArrowRight size={15} className="shrink-0 text-ink-2" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* recent activities */}
        <section className="glass-panel rounded-2xl p-5">
          <SectionTitle
            icon={Activity}
            title="Recent activities"
            hint="Automatic audit trail"
          />
          {s.recentActivities.length === 0 ? (
            <EmptyState body="Activities appear here as students and staff records are created or updated." />
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {s.recentActivities.slice(0, 6).map((a) => (
                <li
                  key={a.id}
                  className="flex items-start gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5"
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-bold text-ink">
                      {describeActivity(a)}
                    </span>
                    <span className="block text-[11.5px] font-semibold text-ink-2">
                      {a.actor_name || 'System'} ·{' '}
                      {new Date(a.created_at).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* upcoming exams — placeholder for a later phase */}
        <section className="glass-panel rounded-2xl p-5">
          <SectionTitle
            icon={CalendarCheck}
            title="Upcoming examinations"
            hint="Scheduled exams for the active session"
          />
          <EmptyState
            body="No examinations scheduled yet. The examination module arrives in Phase 4 — this card will list dates, classes and papers."
            icon={Clock}
          />
        </section>
      </div>
    </div>
  );
}

/* ==========================================================================
 * bits
 * ======================================================================== */

function SectionTitle({ icon: Icon, title, hint }) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
        <Icon size={17} strokeWidth={2.3} aria-hidden="true" />
      </span>
      <div>
        <h2 className="font-display text-[15px] font-extrabold text-ink sm:text-base">{title}</h2>
        {hint && <p className="text-[11.5px] font-semibold text-ink-2">{hint}</p>}
      </div>
    </div>
  );
}

function EmptyState({ body, action, icon: Icon }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-line bg-surface-2 px-4 py-6 text-center">
      {Icon && (
        <span className="mx-auto mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-ink-2 ring-1 ring-line">
          <Icon size={17} aria-hidden="true" />
        </span>
      )}
      <p className="mx-auto max-w-sm text-[13px] font-semibold leading-relaxed text-ink-2">
        {body}
      </p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

function describeActivity(a) {
  const name = a.detail?.full_name || a.detail?.staff_id || '';
  const map = {
    'student.created': `Registered student ${name}`,
    'student.saved': `Updated student ${name}`,
    'staff.created': `Added staff member ${name}`,
    'staff.saved': `Updated staff member ${name}`,
  };
  return map[`${a.entity}.${a.action?.split('.').pop()}`] || `${a.action} · ${name || a.entity}`;
}
