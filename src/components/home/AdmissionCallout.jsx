import { Link } from 'react-router-dom';
import { ArrowRight, Phone, UserPlus } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';
import { schoolInfo } from '../../data/mockData.js';

/** Closing CTA — admissions + portal, sitting just above the footer. */
export default function AdmissionCallout() {
  return (
    <section className="relative overflow-hidden bg-brand-slate py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/60 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="glass-strong overflow-hidden rounded-[28px]">
          <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <SectionHeading
                align="left"
                eyebrow="Admissions"
                title="Enrol your child at Al-Ilmu Wat-Taquwa"
                titleArabic="التسجيل مفتوح"
                description="Admissions are open for Nursery, Primary, JSS 1 – SS 3, Islamiyya and Tahfiz for the 2026/2027 session. Visit the school, call us, or sign in to the portal to begin."
              />

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/login"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-6 py-3.5 text-sm font-bold text-white shadow-[0_16px_34px_-16px_rgba(15,76,129,0.95)] transition hover:brightness-110 sm:text-base"
                >
                  <UserPlus size={17} aria-hidden="true" />
                  Portal Login
                  <ArrowRight size={16} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>

                <a
                  href={schoolInfo.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-orange/35 bg-white/80 px-6 py-3.5 text-sm font-bold text-brand-orange backdrop-blur-md transition hover:bg-white sm:text-base"
                >
                  <Phone size={17} aria-hidden="true" />
                  Call {schoolInfo.phone}
                </a>
              </div>
            </div>

            {/* Quick facts */}
            <div className="relative flex flex-col justify-center gap-3 bg-gradient-to-br from-brand-blue to-brand-sky p-6 sm:p-8 lg:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                At a glance
              </p>
              {[
                { k: 'Levels', v: 'Nursery · Primary · JSS 1–3' },
                { k: 'Senior Secondary', v: 'SS 1 – SS 3' },
                { k: 'Meals', v: '2 cooked daily · plan optional' },
                { k: 'Week', v: 'Mon–Fri Western · Sat–Sun Islamiyya' },
                { k: 'Address', v: 'No. 24 Ahmadu Chanchangi Rd, Kaduna South' },
              ].map((row) => (
                <div
                  key={row.k}
                  className="flex items-baseline justify-between gap-4 rounded-xl bg-white/12 px-3.5 py-2.5 ring-1 ring-white/20"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-100/80">
                    {row.k}
                  </span>
                  <span className="text-right text-[13px] font-bold text-white">{row.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
