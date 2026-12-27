import { BookOpen, MoonStar, Sparkles } from 'lucide-react';
import { scheduleKinds, weeklySchedule } from '../../data/mockData.js';

const ICONS = {
  western: BookOpen,
  tahfiz: MoonStar,
  islamiyya: Sparkles,
};

/**
 * The school's exact weekly rhythm, rendered as a scannable grid.
 * Used on the landing page (glass) and inside the student dashboard (crisp).
 *
 * Mon–Wed : Western Education
 * Thursday: Western Education, then Tahfiz
 * Friday  : Western Education only
 * Sat/Sun : Tahfiz (opens the day) then Islamiyya only
 */
export default function ScheduleGrid({ variant = 'glass', className = '' }) {
  const onBlue = variant === 'blue';

  return (
    <div className={className}>
      {/* Desktop / tablet: 7-column week */}
      <div className="hidden gap-3 md:grid md:grid-cols-4 xl:grid-cols-7">
        {weeklySchedule.map((day) => (
          <DayCard key={day.day} day={day} onBlue={onBlue} />
        ))}
        {/* filler keeps the 7-col grid tidy on md screens */}
        <div className="hidden xl:block" />
        <div className="hidden xl:block" />
      </div>

      {/* Mobile: stacked day rows */}
      <ul className="flex flex-col gap-3 md:hidden">
        {weeklySchedule.map((day) => (
          <li key={day.day}>
            <DayRow day={day} onBlue={onBlue} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function DayCard({ day, onBlue }) {
  const weekend = day.islamiyyaOnly;

  return (
    <div
      className={`flex h-full flex-col rounded-2xl border p-3.5 transition ${
        onBlue
          ? 'glass-on-blue hover:bg-white/20'
          : weekend
            ? 'border-brand-gold/40 bg-gradient-to-b from-amber-50 to-white shadow-[0_10px_28px_-18px_rgba(15,76,129,0.5)]'
            : 'border-white/70 bg-white/85 shadow-[0_10px_28px_-18px_rgba(15,76,129,0.45)]'
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={`font-display text-sm font-extrabold ${
            onBlue ? 'text-white' : 'text-brand-blue-dark'
          }`}
        >
          {day.short}
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider ${
            onBlue ? 'text-white/60' : weekend ? 'text-amber-600' : 'text-slate-400'
          }`}
        >
          {weekend ? 'Islamiyya' : 'Class'}
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        {day.blocks.map((block, i) => {
          const kind = scheduleKinds[block.kind];
          const Icon = ICONS[block.kind];
          return (
            <div
              key={`${day.day}-${block.kind}-${i}`}
              className={`rounded-xl border px-2.5 py-2 ${
                onBlue
                  ? 'border-white/25 bg-white/12'
                  : block.kind === 'western'
                    ? 'border-brand-blue/15 bg-brand-blue/8'
                    : block.kind === 'tahfiz'
                      ? 'border-brand-orange/25 bg-brand-orange/8'
                      : 'border-brand-gold/40 bg-brand-gold/12'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Icon
                  size={13}
                  strokeWidth={2.4}
                  aria-hidden="true"
                  style={{ color: onBlue ? '#ffffff' : kind.color }}
                  className="shrink-0 opacity-90"
                />
                <span
                  className={`text-[11px] font-bold leading-tight ${
                    onBlue ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {kind.shortLabel}
                </span>
              </div>
              <p
                className={`mt-1 text-[10px] leading-snug ${
                  onBlue ? 'text-white/65' : 'text-slate-500'
                }`}
              >
                {block.period}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DayRow({ day, onBlue }) {
  const weekend = day.islamiyyaOnly;

  return (
    <div
      className={`flex gap-3 rounded-2xl border p-3.5 ${
        onBlue
          ? 'glass-on-blue'
          : weekend
            ? 'border-brand-gold/40 bg-amber-50/80'
            : 'border-white/70 bg-white/90 shadow-[0_10px_26px_-20px_rgba(15,76,129,0.6)]'
      }`}
    >
      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-sky px-1 py-2 text-white">
        <span className="font-display text-sm font-extrabold">{day.short}</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider opacity-80">
          {weekend ? 'Islamiyya' : 'Class'}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {day.blocks.map((block, i) => {
          const kind = scheduleKinds[block.kind];
          const Icon = ICONS[block.kind];
          return (
            <div key={`${day.day}-${block.kind}-${i}`} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: `${kind.color}1f`, color: kind.color }}
                >
                  <Icon size={13} strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span
                  className={`truncate text-xs font-bold sm:text-[13px] ${
                    onBlue ? 'text-white' : 'text-slate-800'
                  }`}
                >
                  {kind.label}
                </span>
              </div>
              <p
                className={`ml-8 text-[11px] leading-snug ${
                  onBlue ? 'text-white/65' : 'text-slate-500'
                }`}
              >
                {block.period} · {block.note}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
