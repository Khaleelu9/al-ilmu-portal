import { Link } from 'react-router-dom';
import { ArrowRight, CalendarRange, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import { schoolInfo, programs, weeklySchedule } from '../../data/mockData.js';
import { handleLogoError, LOGO_PRIMARY } from '../../lib/logo.js';

/**
 * Hero — a floating frosted card over the blue → sky gradient,
 * carrying the badge, both names, the trilingual motto and two CTAs.
 */
export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden gradient-page texture-dots">
      {/* decorative blobs */}
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-brand-sky/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-96 w-96 rounded-full bg-brand-gold/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1400px] px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pb-28 lg:pt-16">
        <div className="glass-strong overflow-hidden rounded-[28px] p-5 sm:p-8 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Copy */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-blue/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-blue ring-1 ring-brand-blue/20 sm:text-xs">
                <Sparkles size={13} aria-hidden="true" />
                Kaduna South · Nigeria
              </span>

              <h1 className="mt-4 font-display text-[30px] font-extrabold leading-[1.1] text-brand-blue-dark sm:text-4xl lg:text-[52px]">
                {schoolInfo.name}
              </h1>

              <p className="arabic mt-2 text-xl text-brand-blue/85 sm:text-2xl" lang="ar">
                {schoolInfo.nameArabic}
              </p>

              <p className="mt-1 text-sm font-semibold uppercase tracking-[0.14em] text-brand-orange sm:text-base">
                {schoolInfo.badgeName} · {schoolInfo.nameHausa}
              </p>

              {/* Trilingual motto */}
              <div className="mt-6 rounded-2xl border border-white/60 bg-white/60 p-4 backdrop-blur-md sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-orange">
                  Our Motto
                </p>
                <p className="mt-2 font-display text-lg font-extrabold italic leading-snug text-brand-blue-dark sm:text-xl">
                  “{schoolInfo.motto.en}”
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <span className="text-xs font-semibold text-slate-600">
                    <span className="mr-1.5 rounded bg-brand-blue/10 px-1.5 py-0.5 text-[10px] font-bold text-brand-blue">
                      HA
                    </span>
                    {schoolInfo.motto.ha}
                  </span>
                  <span className="arabic text-base font-semibold text-brand-blue" lang="ar">
                    <span className="mr-1.5 rounded bg-brand-gold/20 px-1.5 py-0.5 text-[10px] font-bold not-italic text-amber-700">
                      AR
                    </span>
                    {schoolInfo.motto.ar}
                  </span>
                </div>
              </div>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {schoolInfo.tagline} Nursery, Primary, Secondary (JSS 1 – SS 3), Islamiyya and
                Tahfiz, with Qur&apos;anic memorisation woven through every week.
              </p>

              {/* CTAs */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/login"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-6 py-3.5 text-sm font-bold text-white shadow-[0_16px_34px_-16px_rgba(15,76,129,0.95)] transition hover:brightness-110 sm:text-base"
                >
                  Portal Login
                  <ArrowRight size={17} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>

                <a
                  href="#schedule"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-blue/25 bg-white/75 px-6 py-3.5 text-sm font-bold text-brand-blue backdrop-blur-md transition hover:bg-white sm:text-base"
                >
                  <CalendarRange size={17} aria-hidden="true" />
                  View Schedule &amp; Admissions
                </a>
              </div>
            </div>

            {/* Badge panel */}
            <div className="relative">
              <div className="glass-on-blue relative mx-auto max-w-sm rounded-3xl p-6 text-center">
                <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-white p-2 shadow-[0_20px_50px_-20px_rgba(3,20,36,0.8)] ring-4 ring-brand-gold/70 sm:h-40 sm:w-40">
                  <img
                    src={LOGO_PRIMARY}
                    alt={`${schoolInfo.badgeName} crest`}
                    onError={handleLogoError}
                    className="h-full w-full object-contain"
                  />
                </div>

                <p className="arabic mt-4 text-lg font-bold text-white" lang="ar">
                  {schoolInfo.nameArabic}
                </p>
                <p className="mt-1 text-sm font-extrabold uppercase tracking-wide text-brand-gold">
                  {schoolInfo.badgeName}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2 text-center">
                  {programs.map((p) => (
                    <div key={p.id} className="rounded-xl bg-white/12 px-1.5 py-2.5 ring-1 ring-white/20">
                      <GraduationCap size={15} className="mx-auto text-brand-gold" aria-hidden="true" />
                      <p className="mt-1 text-[11px] font-bold leading-tight text-white">
                        {p.id === 'jss' ? 'JSS 1 – JSS 3' : p.id === 'ss' ? 'SS 1 – SS 3' : p.name}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/25 px-3 py-1.5 text-[11px] font-bold text-emerald-100 ring-1 ring-emerald-300/40">
                  <ShieldCheck size={13} aria-hidden="true" />
                  JSS 1 – SS 3 · Islamiyya · Tahfiz
                </div>
              </div>

              {/* floating schedule chip */}
              <div className="glass absolute -bottom-4 left-1/2 hidden -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold text-brand-blue-dark sm:block">
                {weeklySchedule.length}-day learning week · 2 meals daily
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
