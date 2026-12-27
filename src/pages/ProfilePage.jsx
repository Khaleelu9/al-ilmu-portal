import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  IdCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Utensils,
  UserRound,
} from 'lucide-react';

import StatusBadge, { mealPlanSkin } from '../components/common/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { classNameOf, mealPlanLabel, schoolInfo } from '../data/mockData.js';

/** Shared /dashboard/profile page — renders whichever role is signed in. */
export default function ProfilePage() {
  const { user, role } = useAuth();

  const rows = [
    { icon: IdCard, label: 'ID', value: user?.id },
    { icon: ShieldCheck, label: 'Role', value: user?.roleLabel },
    { icon: Mail, label: 'Email', value: user?.email },
    { icon: UserRound, label: 'Class / Unit', value: profileUnit(role, user) },
    { icon: CalendarDays, label: 'Session', value: '2026/2027 · First Term' },
    { icon: MapPin, label: 'Campus', value: schoolInfo.address.full },
    { icon: Phone, label: 'School phone', value: schoolInfo.phone },
  ];

  const backTo = `/dashboard/${role || 'student'}`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Link
        to={backTo}
        className="no-print inline-flex w-fit items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-3.5 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to dashboard
      </Link>

      <section className="glass overflow-hidden rounded-3xl">
        <div className="bg-gradient-to-br from-brand-blue via-brand-blue-light to-brand-sky px-5 py-7 text-center text-white sm:px-8">
          <span className="mx-auto inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-white font-display text-2xl font-extrabold text-brand-blue ring-4 ring-white/40">
            {user?.initials}
          </span>
          <h1 className="mt-3.5 font-display text-xl font-extrabold sm:text-2xl">{user?.name}</h1>
          <p className="mt-1 text-sm text-sky-100">{user?.subtitle}</p>

          <div className="mt-3.5 flex flex-wrap justify-center gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1.5 text-[12px] font-bold ring-1 ring-white/35">
              {user?.roleLabel}
            </span>
            {role === 'student' && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold ring-1 ring-inset ${
                  user?.mealPlan === 'school'
                    ? 'bg-emerald-500/30 text-emerald-50 ring-emerald-300/50'
                    : 'bg-white/20 text-white ring-white/35'
                }`}
              >
                <Utensils size={13} aria-hidden="true" />
                {mealPlanLabel(user?.mealPlan)}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-start gap-3 rounded-xl border border-white/70 bg-white/75 px-3.5 py-3 backdrop-blur-md"
              >
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10 text-brand-blue">
                  <r.icon size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    {r.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-[13.5px] font-semibold text-brand-blue-dark">
                    {r.value || '—'}
                  </dd>
                </div>
              </div>
            ))}
          </dl>

          {role === 'teacher' && (
            <div className="mt-4 flex flex-wrap gap-2">
              {(user?.assignedClasses || []).map((id) => (
                <StatusBadge key={id} skin="blue">
                  {classNameOf(id)}
                </StatusBadge>
              ))}
            </div>
          )}

          {role === 'admin' && (
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge skin="gold">Full portal access</StatusBadge>
              <StatusBadge skin="emerald">Session 2026/2027 open</StatusBadge>
            </div>
          )}

          <p className="mt-5 rounded-xl bg-amber-50 px-3.5 py-3 text-[12.5px] leading-relaxed text-amber-800 ring-1 ring-amber-200">
            Phase 1 profile data comes from mock records. Editing personal details arrives with the
            Supabase / MongoDB backend in Phase 2.
          </p>
        </div>
      </section>
    </div>
  );
}

function profileUnit(role, user) {
  if (role === 'student') return classNameOf(user?.classId) || '—';
  if (role === 'teacher') return user?.subtitle || '—';
  return 'School Administration';
}
