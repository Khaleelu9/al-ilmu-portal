import { useState } from 'react';
import { CalendarDays, ClipboardList, MessageCircle } from 'lucide-react';
import { defaultSession, terms } from '../../data/mockData.js';

export default function AcademicCalendarSection() {
  const [activeTerm, setActiveTerm] = useState(0);
  const activeName = terms[activeTerm] || terms[0];

  return (
    <section id="calendar" className="school-section-white scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="school-section-heading">
            <p className="school-kicker">Academic planning</p>
            <h2 className="school-display mt-3 font-display text-3xl font-extrabold sm:text-4xl">Academic calendar</h2>
            <p className="school-muted mt-4 text-base leading-7">A simple overview of the {defaultSession} school year. Term dates, resumption and closing notices should be confirmed with the administration.</p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-4 py-2 text-sm font-extrabold text-[#075985]"><CalendarDays size={17} /> {defaultSession} Session</div>
        </div>

        <div className="school-tabs mt-8" role="tablist" aria-label="Select academic term">
          <span className={`school-tabs-indicator school-tabs-indicator-term-${activeTerm}`} aria-hidden="true" />
          {terms.map((term, index) => (
            <button key={term} type="button" role="tab" aria-selected={activeTerm === index} aria-controls="calendar-term-panel" id={`calendar-tab-${index}`} onClick={() => setActiveTerm(index)} className={`school-tab ${activeTerm === index ? 'is-active' : ''}`}>{term}</button>
          ))}
        </div>

        <div id="calendar-term-panel" role="tabpanel" aria-labelledby={`calendar-tab-${activeTerm}`} className="school-calendar-card mt-6 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><ClipboardList size={21} /></span>
              <div><p className="text-xs font-extrabold uppercase tracking-widest text-[#59636D]">Selected term</p><h3 className="mt-1 font-display text-xl font-extrabold text-[#2F353B]">{activeName}</h3></div>
            </div>
            <span className="rounded-full bg-[#DCFCE7] px-3 py-1.5 text-xs font-bold text-[#166534] ring-1 ring-[#BBF7D0]">Dates to be confirmed</span>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-[#59636D]">Term dates and key school activities will be confirmed by the administration.</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[#2F353B] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div><p className="font-extrabold">Need the latest term dates?</p><p className="mt-1 text-sm leading-6 text-slate-300">Contact the school before making travel or resumption arrangements.</p></div>
          <a href="#contact" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#38BDF8] px-4 py-3 text-sm font-extrabold text-[#2F353B] transition hover:bg-[#0EA5E9] hover:text-white"><MessageCircle size={17} /> Contact administration</a>
        </div>
      </div>
    </section>
  );
}
