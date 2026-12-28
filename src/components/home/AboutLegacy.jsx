import { BookOpenCheck, HeartHandshake, Scale } from 'lucide-react';
import { schoolInfo } from '../../data/mockData.js';

const PILLARS = [
  { icon: BookOpenCheck, tone: 'school-icon-green', title: 'Islamic knowledge', body: 'Qur’anic learning, Tahfiz and Islamiyya are part of the foundation’s educational identity.' },
  { icon: Scale, tone: 'school-icon-blue', title: 'General education', body: 'Learners build their academic foundation through the school’s Western education programme.' },
  { icon: HeartHandshake, tone: 'school-icon-green', title: 'Character and conduct', body: 'The school’s purpose joins knowledge with practice, good manners and responsible conduct.' },
];

export default function AboutLegacy() {
  return (
    <section id="about" className="school-section scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="school-section-heading">
          <p className="school-kicker">About the foundation</p>
          <h2 className="school-display mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">Education that develops knowledge and character.</h2>
          <p className="school-muted mt-4 text-base leading-7 sm:text-lg">
            {schoolInfo.name} was established around a simple principle: knowledge should be acquired and put into practice. Its approach brings Islamic learning and general education together.
          </p>
          <p className="arabic mt-4 text-2xl font-bold text-[#15803D]" lang="ar">العلم قبل العمل</p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-[#2F353B] p-7 text-white sm:p-9">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />
            <div className="absolute -right-2 -top-2 h-28 w-28 rounded-full border border-white/10" />
            <p className="relative text-xs font-extrabold uppercase tracking-[.18em] text-sky-300">The guiding principle</p>
            <blockquote className="relative mt-5 font-display text-2xl font-extrabold leading-snug sm:text-3xl">“{schoolInfo.motto.en}”</blockquote>
            <p className="arabic relative mt-4 text-xl text-emerald-200" lang="ar">{schoolInfo.motto.ar}</p>
            <p className="relative mt-2 text-sm text-slate-300">{schoolInfo.motto.ha}</p>
            <div className="relative mt-8 h-px bg-white/15" />
            <p className="relative mt-5 max-w-md text-sm leading-7 text-slate-200">
              A school experience shaped by learning, Islamic values and the responsibility to apply beneficial knowledge.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {PILLARS.map(({ icon: Icon, tone, title, body }) => (
              <article key={title} className="school-card p-5 sm:p-6">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={22} /></span>
                <h3 className="mt-5 font-display text-lg font-extrabold text-[#2F353B]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#59636D]">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
