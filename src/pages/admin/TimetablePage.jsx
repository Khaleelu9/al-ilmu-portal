import { BookOpen, CalendarDays, MoonStar, Sparkles } from 'lucide-react';

import { scheduleKinds, weeklySchedule } from '../../data/mockData.js';

const ICONS = { western: BookOpen, tahfiz: MoonStar, islamiyya: Sparkles };

/** The exact weekly rhythm, in one glance. */
const RHYTHM = [
  { days: 'Mon – Wed', text: 'Western Education only', tone: 'text-ink' },
  { days: 'Thursday', text: 'Western Education + Tahfiz', tone: 'text-ink' },
  { days: 'Friday', text: 'Western Education only', tone: 'text-ink' },
  { days: 'Sat – Sun', text: 'Tahfiz + Islamiyya only', tone: 'text-ink' },
];

const WEEKDAY_INDEX = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/**
 * Timetable module (Phase 2) — the school's actual weekly schedule:
 *   Mon–Wed Western · Thu Western + Tahfiz · Fri Western only · Sat–Sun Tahfiz + Islamiyya
 * Rendered from the shared `weeklySchedule` data so the landing page and this
 * admin view can never drift apart.
 */
export default function TimetablePage() {
  const todayIndex = new Date().getDay();

  return (
    <div className="flex flex-col gap-5">
      {/* header */}
      <div className="glass-panel flex flex-wrap items-end justify-between gap-4 rounded-2xl px-5 py-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-strong">
            Weekly plan
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Timetable
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-2">
            Western curriculum Monday to Friday, Qur&apos;anic memorisation on Thursday afternoon
            and the weekend, Islamiyya classes on Saturday and Sunday.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-[13px] font-extrabold text-ink-2">
          <CalendarDays size={15} strokeWidth={2.4} aria-hidden="true" /> 7-day week
        </span>
      </div>

      {/* rhythm strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {RHYTHM.map((r) => (
          <div
            key={r.days}
            className="glass-panel rounded-2xl px-4 py-3.5"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-gold-strong">
              {r.days}
            </p>
            <p className={`mt-1 text-[13.5px] font-extrabold ${r.tone}`}>{r.text}</p>
          </div>
        ))}
      </div>

      {/* legend */}
      <div className="flex flex-wrap items-center gap-2.5">
        {Object.values(scheduleKinds).map((k) => {
          const Icon = ICONS[k.id];
          return (
            <span
              key={k.id}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12.5px] font-extrabold text-ink"
            >
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-md"
                style={{ backgroundColor: k.color }}
              >
                <Icon
                  size={13}
                  strokeWidth={2.4}
                  aria-hidden="true"
                  className={k.id === 'islamiyya' ? 'text-navy-dark' : 'text-white'}
                />
              </span>
              {k.label}
            </span>
          );
        })}
      </div>

      {/* desktop / tablet: 7-column week */}
      <div className="hidden gap-3 md:grid md:grid-cols-4 xl:grid-cols-7">
        {weeklySchedule.map((day) => (
          <DayCard
            key={day.day}
            day={day}
            isToday={WEEKDAY_INDEX[day.day] === todayIndex}
          />
        ))}
        {/* fillers keep the 7-col grid tidy on md screens */}
        <div className="hidden xl:block" />
        <div className="hidden xl:block" />
      </div>

      {/* mobile: stacked day rows */}
      <ul className="flex flex-col gap-3 md:hidden">
        {weeklySchedule.map((day) => (
          <li key={day.day}>
            <DayRow day={day} isToday={WEEKDAY_INDEX[day.day] === todayIndex} />
          </li>
        ))}
      </ul>

      <p className="text-[12.5px] font-semibold text-ink-2">
        Islamiyya sessions run strictly inside their own categories — the six فصل classes under
        <span className="arabic mx-1" lang="ar" dir="rtl">القسم الابتدائي</span>
        and the three صف classes under
        <span className="arabic mx-1" lang="ar" dir="rtl">القسم المتوسط</span>
        — and never mixed with the Western curriculum days.
      </p>
    </div>
  );
}

/* ==========================================================================
 * day cards
 * ======================================================================== */

function DayCard({ day, isToday }) {
  const weekend = day.islamiyyaOnly;

  return (
    <div
      className={`flex h-full flex-col rounded-2xl border p-3.5 transition ${
        isToday
          ? 'border-emerald bg-surface ring-2 ring-emerald/50'
          : weekend
            ? 'border-gold/50 bg-surface'
            : 'border-line bg-surface'
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-sm font-extrabold text-ink">{day.short}</span>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider ${
            weekend ? 'text-gold-strong' : 'text-ink-2'
          }`}
        >
          {isToday ? 'Today' : weekend ? 'Islamiyya' : 'Class'}
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        {day.blocks.map((block, i) => {
          const kind = scheduleKinds[block.kind];
          const Icon = ICONS[block.kind];
          return (
            <div
              key={`${day.day}-${block.kind}-${i}`}
              className="rounded-xl border border-line bg-surface-2 px-2.5 py-2"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: kind.color }}
                >
                  <Icon
                    size={12}
                    strokeWidth={2.5}
                    aria-hidden="true"
                    className={block.kind === 'islamiyya' ? 'text-navy-dark' : 'text-white'}
                  />
                </span>
                <span className="text-[11px] font-bold leading-tight text-ink">
                  {kind.shortLabel}
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-ink-2">{block.period}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DayRow({ day, isToday }) {
  const weekend = day.islamiyyaOnly;

  return (
    <div
      className={`flex gap-3 rounded-2xl border p-3.5 ${
        isToday
          ? 'border-emerald bg-surface ring-2 ring-emerald/50'
          : weekend
            ? 'border-gold/50 bg-surface'
            : 'border-line bg-surface'
      }`}
    >
      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-sky px-1 py-2 text-white">
        <span className="font-display text-sm font-extrabold">{day.short}</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider opacity-90">
          {weekend ? 'Islamiyya' : 'Class'}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-extrabold text-ink">{day.day}</span>
          {isToday && (
            <span className="rounded-full bg-emerald-tint px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-strong ring-1 ring-emerald/30">
              Today
            </span>
          )}
        </div>
        {day.blocks.map((block, i) => {
          const kind = scheduleKinds[block.kind];
          const Icon = ICONS[block.kind];
          return (
            <div key={`${day.day}-${block.kind}-${i}`} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: kind.color }}
                >
                  <Icon
                    size={13}
                    strokeWidth={2.4}
                    aria-hidden="true"
                    className={block.kind === 'islamiyya' ? 'text-navy-dark' : 'text-white'}
                  />
                </span>
                <span className="truncate text-xs font-bold text-ink sm:text-[13px]">
                  {kind.label}
                </span>
              </div>
              <p className="ml-8 text-[11px] leading-snug text-ink-2">
                {block.period} · {block.note}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
