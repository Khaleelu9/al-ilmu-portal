import { BookOpen, BookOpenCheck, GraduationCap, MoonStar } from 'lucide-react';

const PILLARS = [
  { icon: GraduationCap, number: '01', title: 'General education', tone: 'school-icon-blue', body: 'A structured academic programme supports learners from the early years through secondary education.' },
  { icon: BookOpenCheck, number: '02', title: 'Qur’an and Tahfiz', tone: 'school-icon-green', body: 'Qur’anic learning and memorisation are an important part of the foundation’s educational approach.' },
  { icon: MoonStar, number: '03', title: 'Islamiyya studies', tone: 'school-icon-green', body: 'Islamic studies complement general education and help learners build a sound foundation in their faith.' },
];

export default function WeeklyScheduleSection() {
  return (
    <section id="schedule" className="school-section scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="school-kicker">How learning comes together</p>
          <h2 className="school-display mt-3 font-display text-3xl font-extrabold sm:text-4xl">Three strands. One educational purpose.</h2>
          <p className="school-muted mt-4 text-base leading-7">The learning programme combines general education, Qur’anic memorisation and Islamic studies. This section explains the approach rather than publishing a fixed timetable.</p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, number, title, tone, body }) => (
            <article key={title} className="school-card p-6 sm:p-7">
              <div className="flex items-start justify-between">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tone}`}><Icon size={25} /></span>
                <span className="font-display text-3xl font-extrabold text-slate-100">{number}</span>
              </div>
              <h3 className="mt-6 font-display text-xl font-extrabold text-[#2F353B]">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#59636D]">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#15803D]"><BookOpen size={19} /></span>
            <div>
              <p className="font-extrabold text-[#24553A]">A balanced learning experience</p>
              <p className="mt-1 text-sm leading-6 text-[#426451]">Exact school days and session times may vary. Contact the administration for the current timetable.</p>
            </div>
          </div>
          <a href="#contact" className="shrink-0 text-sm font-extrabold text-[#15803D] underline decoration-emerald-300 underline-offset-4">Ask the school</a>
        </div>
      </div>
    </section>
  );
}
