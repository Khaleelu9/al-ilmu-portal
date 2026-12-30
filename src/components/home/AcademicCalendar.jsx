import { CalendarDays, Clock, FileText, MoonStar } from 'lucide-react';

const TBC = 'To be confirmed by school administration';

const TERMS = [
  { icon: CalendarDays, title: 'First Term', note: 'Term dates to be published once approved.' },
  { icon: CalendarDays, title: 'Second Term', note: 'Term dates to be published once approved.' },
  { icon: CalendarDays, title: 'Third Term', note: 'Term dates to be published once approved.' },
  { icon: FileText, title: 'Resumption & Closing Dates', note: 'Published after the administration confirms them.' },
  { icon: MoonStar, title: 'Midterm Break', note: 'Break window to be announced with the term calendar.' },
  { icon: Clock, title: 'Examinations', note: 'Exam weeks to be announced with the term calendar.' },
];

/**
 * Academic Calendar Overview for the 2026/2027 session.
 * Status cards only — unconfirmed dates are explicitly labelled
 * "To be confirmed by school administration". No dates are invented.
 */
export default function AcademicCalendar() {
  return (
    <section id="calendar" className="scroll-mt-24 bg-[#FAF9F6] pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200/80 pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">
                Academic calendar
              </p>
              <h2 className="mt-2 max-w-2xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
                2026/2027 session overview
              </h2>
            </div>
            <span className="rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-[13px] font-extrabold text-[#1F2937] shadow-sm">
              Session 2026/2027
            </span>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TERMS.map(({ icon: Icon, title, note }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                    <Icon size={21} strokeWidth={2.3} aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-amber-800 ring-1 ring-amber-200">
                    Pending
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-extrabold text-[#1F2937]">
                  {title}
                </h3>
                <p className="mt-1.5 text-[13px] font-bold text-amber-800">{TBC}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">{note}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-sm font-semibold leading-relaxed text-[#374151]">
            Resumption, closing, midterm and examination dates for the 2026/2027 session will be
            published here once the school administration confirms them.
          </p>
        </div>
      </div>
    </section>
  );
}
