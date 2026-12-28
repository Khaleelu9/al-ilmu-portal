import { BookOpen, CalendarDays, MoonStar } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';

const PILLARS = [
  {
    icon: BookOpen,
    title: 'Western education',
    body: 'A structured academic programme supports learners across the school levels.',
  },
  {
    icon: MoonStar,
    title: 'Qur’an and Tahfiz',
    body: 'Qur’anic learning and memorisation form an important part of the school’s educational approach.',
  },
  {
    icon: CalendarDays,
    title: 'Islamiyya studies',
    body: 'Islamic studies are included in the weekly learning programme alongside general education.',
  },
];

export default function WeeklyScheduleSection() {
  return (
    <section id="schedule" className="relative scroll-mt-20 bg-brand-slate py-16 sm:py-20 lg:py-24">
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Learning Programme"
          title="A balanced approach to education"
          titleArabic="التعليم والتربية"
          description="The school brings together general education, Qur’anic memorisation and Islamic studies within a structured weekly programme. The exact timetable may vary; parents can contact the school for current arrangements."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="glass rounded-2xl p-6">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-emerald/10 text-brand-emerald ring-1 ring-brand-emerald/20">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-brand-blue-dark">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
          For the latest school days, session times and programme details, please contact the administration.
        </p>
      </div>
    </section>
  );
}
