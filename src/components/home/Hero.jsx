import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, GraduationCap, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { schoolInfo } from '../../data/mockData.js';
import { handleLogoError, LOGO_PRIMARY } from '../../lib/logo.js';

const SNAPSHOTS = [
  { icon: GraduationCap, label: 'Learning journey', value: 'Nursery to SS 3' },
  { icon: BookOpenCheck, label: 'Islamic learning', value: 'Islamiyya & Tahfiz' },
  { icon: MapPin, label: 'Based in', value: 'Kaduna South' },
];

export default function Hero() {
  return (
    <section id="home" className="school-hero scroll-mt-20">
      <div className="school-hero-glow -left-32 top-12 bg-sky-400" />
      <div className="school-hero-glow -right-24 bottom-0 bg-green-500" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.12fr_.88fr] lg:px-8 lg:pb-24 lg:pt-20">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-sky-100 backdrop-blur-md">
            <Sparkles size={14} className="text-sky-300" />
            ISLAMIC VALUES · ACADEMIC EXCELLENCE · CHARACTER
          </div>

          <p className="mt-7 text-xs font-extrabold uppercase tracking-[.2em] text-sky-300">Welcome to</p>
          <h1 className="mt-3 max-w-3xl font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-[-.04em] text-white sm:text-5xl lg:text-[3.55rem]">
            {schoolInfo.name}
          </h1>
          <p className="arabic mt-4 text-2xl font-bold text-white sm:text-3xl" lang="ar">{schoolInfo.nameArabic}</p>
          <p className="mt-2 text-sm font-bold tracking-wide text-sky-200 sm:text-base">{schoolInfo.nameHausa}</p>

          <div className="mt-7 max-w-2xl border-l-2 border-sky-400 pl-4">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-sky-300">Our guiding motto</p>
            <p className="mt-2 font-display text-xl font-extrabold leading-snug text-white sm:text-2xl">“{schoolInfo.motto.en}”</p>
            <p className="arabic mt-1 text-lg text-emerald-200" lang="ar">{schoolInfo.motto.ar}</p>
            <p className="mt-1 text-sm text-slate-200">{schoolInfo.motto.ha}</p>
          </div>

          <p className="mt-7 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
            {schoolInfo.tagline} We bring general education together with Qur’anic learning and Islamic studies.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#admissions" className="school-button-primary">
              Apply for Admission <ArrowRight size={18} />
            </a>
            <Link to="/login" className="school-button-outline">
              <ShieldCheck size={17} /> Portal Login
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm font-medium text-slate-300">
            <MapPin size={16} className="text-sky-300" />
            {schoolInfo.address.area}, {schoolInfo.address.city}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[470px]">
          <div className="school-frost relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
            <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border border-white/10" />
            <div className="absolute -right-2 -top-4 h-28 w-28 rounded-full border border-white/10" />
            <div className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-[2rem] bg-white p-3 shadow-2xl ring-4 ring-white/20 sm:h-44 sm:w-44">
              <img src={LOGO_PRIMARY} alt={schoolInfo.badgeName + ' crest'} onError={handleLogoError} className="h-full w-full object-contain" />
            </div>
            <div className="relative mt-6 text-center">
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-sky-200">Learning with purpose</p>
              <p className="arabic mt-2 text-xl font-bold text-white" lang="ar">{schoolInfo.nameArabic}</p>
              <p className="mt-1 text-sm font-semibold text-slate-200">{schoolInfo.badgeName}</p>
            </div>
            <div className="relative mt-7 grid gap-2">
              {SNAPSHOTS.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sky-200"><Icon size={19} /></span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300">{label}</span>
                    <span className="mt-0.5 block text-sm font-extrabold text-white">{value}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="relative mt-5 flex items-center justify-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-100 ring-1 ring-emerald-300/25">
              <ShieldCheck size={15} /> Education grounded in Islamic values
            </div>
          </div>
          <div className="school-frost relative mx-5 -mt-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs text-white sm:absolute sm:-bottom-5 sm:-left-10 sm:mt-0 sm:w-[calc(100%+2.5rem)]">
            <span className="font-bold text-slate-100">2026 / 2027 Academic Session</span>
            <span className="rounded-full bg-sky-400/20 px-3 py-1 font-extrabold text-sky-100">Admissions enquiries</span>
          </div>
        </div>
      </div>
    </section>
  );
}
