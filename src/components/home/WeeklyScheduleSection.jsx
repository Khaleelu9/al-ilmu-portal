import SectionHeading from '../common/SectionHeading.jsx';
import ScheduleGrid from '../schedule/ScheduleGrid.jsx';
import { scheduleKinds } from '../../data/mockData.js';

const LEGEND = ['western', 'tahfiz', 'islamiyya'];

export default function WeeklyScheduleSection() {
  return (
    <section id="schedule" className="relative scroll-mt-20 bg-brand-slate py-16 sm:py-20 lg:py-24">
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Weekly Schedule & Daily Rhythm"
          title="How every week runs"
          titleArabic="جدول الدوام الأسبوعي"
          description="Monday to Friday carries the Western curriculum, Thursday closes with memorisation, and the weekend belongs to Islamiyya and Tahfiz."
        />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {LEGEND.map((k) => {
            const kind = scheduleKinds[k];
            return (
              <span
                key={k}
                className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-slate-700 backdrop-blur-md"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: kind.color }} />
                {kind.label}
              </span>
            );
          })}
        </div>

        {/* Frosted timetable panel */}
        <div className="glass mt-8 rounded-3xl p-4 sm:p-6 lg:p-8">
          <ScheduleGrid variant="glass" />
        </div>

        {/* Plain-language summary */}
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { d: 'Mon – Wed', t: 'Western Education', b: 'Morning to afternoon, full curriculum.', c: 'from-brand-blue to-brand-sky' },
            { d: 'Thursday', t: 'Western + Tahfiz', b: 'Western first, then Qur\'anic memorisation.', c: 'from-brand-orange to-rose-500' },
            { d: 'Friday', t: 'Western only', b: 'No Islamiyya session on Friday.', c: 'from-brand-blue to-brand-blue-light' },
            { d: 'Sat & Sun', t: 'Tahfiz + Islamiyya only', b: 'Memorisation opens the day, Islamiyya follows.', c: 'from-brand-gold to-amber-500' },
          ].map((s) => (
            <div
              key={s.d}
              className="overflow-hidden rounded-2xl border border-white/70 bg-white/85 backdrop-blur-md"
            >
              <div className={`bg-gradient-to-r ${s.c} px-4 py-2.5`}>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/90">{s.d}</p>
              </div>
              <div className="p-4">
                <p className="font-display text-sm font-extrabold text-brand-blue-dark sm:text-base">
                  {s.t}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{s.b}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
