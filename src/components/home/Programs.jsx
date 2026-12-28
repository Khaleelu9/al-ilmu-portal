import { CheckCircle2, GraduationCap } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';
import { programs, levelNote } from '../../data/mockData.js';

export default function Programs() {
  return (
    <section id="programs" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-20 lg:py-24">
      {/* soft blue band so the glass cards have something to refract */}
      <div className="pointer-events-none absolute inset-0 -z-10 gradient-page opacity-95" />
      <div className="pointer-events-none absolute inset-0 -z-10 texture-dots opacity-50" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          tone="dark"
          eyebrow="Academic Programs"
          title="Three levels. One continuous path."
          titleArabic="المراحل الدراسية"
          description="Nursery through Junior Secondary, with Qur'anic memorisation and Islamiyya running alongside the Western curriculum all week."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {programs.map((p, i) => (
            <article
              key={p.id}
              className="glass-on-blue group flex flex-col rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:bg-white/20 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${p.accent}, #ffffff30)` }}
                >
                  <GraduationCap size={22} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/85 ring-1 ring-white/25">
                  {`0${i + 1}`}
                </span>
              </div>

              <h3 className="mt-4 font-display text-lg font-extrabold text-white sm:text-xl">
                {p.name}
              </h3>
              <p className="arabic text-base text-sky-100/90" lang="ar">
                {p.nameArabic}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-brand-gold">
                {p.ageRange}
              </p>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-white/80">{p.blurb}</p>

              <ul className="mt-4 flex flex-col gap-2">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[13px] text-white/90">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Programme coverage note */}
        <div className="mx-auto mt-7 flex max-w-3xl items-start gap-3 rounded-2xl border border-brand-gold/50 bg-white/85 p-4 backdrop-blur-md sm:items-center sm:p-5">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600 sm:mt-0" aria-hidden="true" />
          <div>
            <p className="font-display text-sm font-extrabold text-brand-blue-dark sm:text-base">
              One central administration for all five sections.
            </p>
            <p className="mt-0.5 text-sm text-slate-600">{levelNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
