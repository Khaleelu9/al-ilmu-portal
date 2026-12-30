import { Award, CalendarDays, Newspaper } from 'lucide-react';

/**
 * News, Announcements & Achievements — a clean card grid ready for real
 * updates. Nothing here is fabricated: every slot states plainly that the
 * school administration will publish the content.
 */
const SLOTS = [
  {
    icon: Newspaper,
    accent: 'sky',
    chip: 'Notice',
    title: 'Admissions Open Notice',
    body: 'Official notices about admission openings will be published here for parents to read first.',
  },
  {
    icon: CalendarDays,
    accent: 'green',
    chip: 'Announcement',
    title: 'Term Announcements',
    body: 'Resumption reminders and term updates will be posted here each term.',
  },
  {
    icon: Award,
    accent: 'sky',
    chip: 'Achievements',
    title: 'Graduation Highlights',
    body: 'Graduations, prize days and pupil achievements will be shared here.',
  },
];

export default function NewsSection() {
  return (
    <section id="news" className="scroll-mt-24 bg-[#FAF9F6] pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200/80 pt-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">
            News & announcements
          </p>
          <h2 className="mt-2 max-w-3xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
            News, announcements & achievements
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SLOTS.map(({ icon: Icon, accent, chip, title, body }) => (
              <article
                key={title}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                      accent === 'green' ? 'bg-green-50 text-green-700' : 'bg-sky-50 text-sky-700'
                    }`}
                  >
                    <Icon size={21} strokeWidth={2.3} aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#374151] ring-1 ring-slate-200">
                    {chip}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-extrabold text-[#1F2937]">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#374151]">{body}</p>
                <p className="mt-4 border-t border-slate-200/80 pt-3 text-[12px] font-bold text-[#4B5563]">
                  Date to be confirmed by school administration
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
