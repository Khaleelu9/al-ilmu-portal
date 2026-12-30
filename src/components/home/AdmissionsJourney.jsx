import { ArrowRight, BadgeCheck, Compass, PenLine, SearchCheck } from 'lucide-react';

import { anchorTo } from '../../lib/siteIdentity.js';

const STEPS = [
  {
    icon: Compass,
    title: 'Discover',
    body: 'Explore the programmes, academic calendar and school information online.',
  },
  {
    icon: PenLine,
    title: 'Apply Online',
    body: 'Submit an initial admission inquiry from home — no travel needed to start.',
  },
  {
    icon: SearchCheck,
    title: 'Review & Verify',
    body: 'The school contacts the parent for document verification or a brief visit.',
  },
  {
    icon: BadgeCheck,
    title: 'Enrolled',
    body: 'The student is registered and tracked in the school portal.',
  },
];

/**
 * Hybrid Admissions Journey — a 4-step flow that shows parents they can
 * begin from home. Prominent green "Begin Admission Inquiry" CTA.
 */
export default function AdmissionsJourney() {
  return (
    <section id="admissions" className="scroll-mt-24 bg-[#FAF9F6] pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200/80 pt-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
            Admissions
          </p>
          <h2 className="mt-2 max-w-3xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
            Hybrid admissions journey
          </h2>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#374151] sm:text-base">
            You don’t have to travel to start — begin online, verify with the school, and your
            child is enrolled.
          </p>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <li
                key={title}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                    <Icon size={21} strokeWidth={2.3} aria-hidden="true" />
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-green-700 text-[13px] font-extrabold text-white">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-extrabold text-[#1F2937]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">{body}</p>

                {index < STEPS.length - 1 && (
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                    className="absolute -right-3.5 top-1/2 hidden -translate-y-1/2 text-sky-600 lg:block xl:block"
                  />
                )}
              </li>
            ))}
          </ol>

          <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <a
              href="#contact"
              onClick={anchorTo('contact')}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3.5 text-[15px] font-bold text-white shadow-md shadow-green-950/25 transition-all hover:-translate-y-0.5 hover:bg-green-800 sm:text-base"
            >
              Begin Admission Inquiry
              <ArrowRight
                size={17}
                className="transition group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
            <p className="text-sm font-semibold text-[#374151]">
              The school replies to confirm requirements and next steps.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
