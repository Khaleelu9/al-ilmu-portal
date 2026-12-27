import { useState } from 'react';
import { CalendarRange, ChevronDown } from 'lucide-react';
import { defaultSession, defaultTerm, sessions, terms } from '../../../data/mockData.js';
import { useToast } from '../../common/Toast.jsx';

/** Admin-only session & term switcher (local state in Phase 1). */
export default function SessionTermSelector() {
  const { push } = useToast();
  const [session, setSession] = useState(defaultSession);
  const [term, setTerm] = useState(defaultTerm);

  const change = (kind, value) => {
    if (kind === 'session') setSession(value);
    else setTerm(value);
    push(`Switched to ${kind === 'session' ? 'session' : 'term'}: ${value}`, { tone: 'info' });
  };

  return (
    <section
      id="session"
      className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-gold to-amber-500 text-white ring-1 ring-white/40">
          <CalendarRange size={18} strokeWidth={2.3} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
            Academic Session &amp; Term
          </h2>
          <p className="text-[12.5px] text-slate-500">Drives every figure shown in the portal</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Select
          id="session"
          label="Session"
          value={session}
          options={sessions}
          onChange={(v) => change('session', v)}
        />
        <Select id="term" label="Term" value={term} options={terms} onChange={(v) => change('term', v)} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-brand-blue/6 px-3.5 py-3 ring-1 ring-brand-blue/15">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-blue">
          Currently viewing
        </span>
        <span className="rounded-lg bg-white px-2.5 py-1 text-[13px] font-bold text-brand-blue-dark ring-1 ring-brand-blue/20">
          {session}
        </span>
        <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[13px] font-bold text-amber-700 ring-1 ring-brand-gold/35">
          {term}
        </span>
      </div>
    </section>
  );
}

function Select({ id, label, value, options, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-sky focus:bg-white focus:ring-2 focus:ring-brand-sky/25"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
