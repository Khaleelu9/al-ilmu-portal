import { BookOpenCheck, HandHeart, Landmark, Scale } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';
import GlassCard from '../common/GlassCard.jsx';
import { schoolInfo } from '../../data/mockData.js';

const PILLARS = [
  {
    icon: BookOpenCheck,
    title: 'Knowledge before action',
    body: 'The founder built the school around one sentence: acquire the knowledge first, then put it to work.',
    accent: 'text-brand-blue bg-brand-blue/10 ring-brand-blue/20',
  },
  {
    icon: Landmark,
    title: 'Islamic foundation',
    body: 'Adab, daily dua, Qur\'anic memorisation and Islamiyya sit at the centre of every week — not as an add-on.',
    accent: 'text-brand-orange bg-brand-orange/10 ring-brand-orange/25',
  },
  {
    icon: Scale,
    title: 'Solid Western education',
    body: 'English, Maths, Science and the full primary/JSS curriculum, taught and graded properly.',
    accent: 'text-sky-600 bg-sky-50 ring-sky-200',
  },
  {
    icon: HandHeart,
    title: 'Discipline & character',
    body: 'Punctuality, respect and responsibility are expected of every learner, from Nursery to JSS 3.',
    accent: 'text-amber-700 bg-amber-50 ring-amber-200',
  },
];

export default function AboutLegacy() {
  return (
    <section id="about" className="relative scroll-mt-20 bg-brand-slate py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/70 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About & Founder's Legacy"
          title="A disciplined Islamic foundation, built on one idea"
          titleArabic="العلم قبل العمل"
          description={`${schoolInfo.name} was founded to raise children who can stand firmly in both worlds — grounded in Islamic manners and equipped with a strong Western education.`}
        />

        {/* Founder's legacy card */}
        <GlassCard className="mt-10 overflow-hidden">
          <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative flex flex-col justify-center bg-gradient-to-br from-brand-blue to-brand-sky p-6 text-white sm:p-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                The Founder&apos;s Vision
              </span>
              <blockquote className="mt-3 font-display text-xl font-extrabold leading-snug sm:text-2xl">
                “{schoolInfo.motto.en}”
              </blockquote>
              <p className="arabic mt-2 text-lg text-sky-100" lang="ar">
                {schoolInfo.motto.ar}
              </p>
              <p className="mt-2 text-sm font-semibold text-sky-100/85">
                {schoolInfo.motto.ha}
              </p>

              <div className="mt-6 h-px w-full bg-white/25" />
              <p className="mt-4 text-sm leading-relaxed text-white/85">
                The legacy is simple and strict in the best way: no child leaves Al-Ilmu Wat-Taquwa
                knowing only one side. Qur&apos;anic memorisation and character come first; the
                classroom carries it the rest of the day.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <h3 className="font-display text-lg font-extrabold text-brand-blue-dark sm:text-xl">
                What the foundation stands on
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Moral and Islamic upbringing is not separated from the timetable — it is woven into
                it, from the morning assembly through to afternoon Tahfiz.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {PILLARS.map((p) => (
                  <div
                    key={p.title}
                    className="rounded-xl border border-white/70 bg-white/75 p-4 backdrop-blur-md"
                  >
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset ${p.accent}`}
                    >
                      <p.icon size={17} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <h4 className="mt-2.5 font-display text-sm font-bold text-slate-800">
                      {p.title}
                    </h4>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">{p.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Identity strip */}
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { k: 'Levels offered', v: 'Nursery · Primary · JSS 1–3' },
            { k: 'Senior Secondary', v: 'Not offered — we stop at JSS 3' },
            { k: 'Learning week', v: 'Monday to Sunday (split schedule)' },
          ].map((item) => (
            <div
              key={item.k}
              className="rounded-2xl border border-white/70 bg-white/75 p-4 text-center backdrop-blur-md"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {item.k}
              </p>
              <p className="mt-1 font-display text-sm font-extrabold text-brand-blue-dark sm:text-base">
                {item.v}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
