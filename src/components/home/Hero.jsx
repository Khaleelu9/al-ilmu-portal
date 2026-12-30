import { ArrowRight, CalendarDays, GraduationCap, MapPin } from 'lucide-react';

import { IDENTITY, anchorTo } from '../../lib/siteIdentity.js';

/**
 * Hero — Dark Ash (#272D35) band with crisp white type, a glass badge pill,
 * the two CTAs and a floating glass trust bar. This is the only dark section
 * above the fold; everything below it is milk with dark-ash ink.
 */
export default function Hero() {
  return (
    <section id="home" className="relative scroll-mt-24 overflow-hidden bg-[#272D35]">
      {/* subtle glass accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-green-500/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8 lg:pt-20">
        {/* badge pill */}
        <span className="inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
          Knowledge • Character • Faith
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
        </span>

        <h1 className="mt-6 max-w-3xl font-display text-[34px] font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-[56px]">
          Building Knowledge.
          <br className="hidden sm:block" /> Nurturing Character.
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Al-Ilmu Wat-Taqwa Islamic Foundation unites Western academic excellence with authentic
          Islamic upbringing — disciplined classrooms, strong results, and adab that follows a
          child home.
        </p>

        <p className="mt-4 flex max-w-2xl flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-slate-300">
          <span className="rounded-md border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
            Motto
          </span>
          <span>{IDENTITY.motto.en}</span>
          <span className="arabic text-base font-bold text-green-300" lang="ar">
            {IDENTITY.motto.ar}
          </span>
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href="#admissions"
            onClick={anchorTo('admissions')}
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-sky-950/40 transition-all hover:-translate-y-0.5 hover:bg-sky-700 sm:text-base"
          >
            Apply for Admission
            <ArrowRight
              size={17}
              className="transition group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
          <a
            href="#about"
            onClick={anchorTo('about')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-[15px] font-bold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/20 sm:text-base"
          >
            Discover Our School
          </a>
        </div>

        {/* floating glass trust bar */}
        <div className="mt-12 grid gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-4 backdrop-blur-md sm:grid-cols-3 sm:gap-0 sm:px-6">
          <TrustItem
            icon={MapPin}
            label="Location"
            value="Kinkinau, Kaduna South"
            divider={false}
          />
          <TrustItem icon={GraduationCap} label="Academics" value="5 Academic Sections" />
          <TrustItem icon={CalendarDays} label="Session" value={`${IDENTITY.session} Session`} />
        </div>
      </div>
    </section>
  );
}

function TrustItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 sm:justify-center sm:border-l sm:border-white/20 sm:pl-6 sm:first:border-l-0 sm:first:pl-0">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
        <Icon size={18} strokeWidth={2.3} className="text-sky-300" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">
          {label}
        </span>
        <span className="block truncate text-[13.5px] font-extrabold text-white">{value}</span>
      </span>
    </div>
  );
}
