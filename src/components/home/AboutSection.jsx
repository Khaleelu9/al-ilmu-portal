import { BadgeCheck, HandHeart, Scale } from 'lucide-react';

import { IDENTITY } from '../../lib/siteIdentity.js';

const TRUST = [
  {
    icon: HandHeart,
    title: 'Trust',
    subtitle: 'Organized & responsible',
    body: 'Clear routines, honest communication with home, and every child known by name from Nursery to JSS.',
    accent: 'sky',
  },
  {
    icon: Scale,
    title: 'Excellence',
    subtitle: 'Western + Islamic balance',
    body: 'A full Western curriculum alongside authentic Islamic instruction — neither side is an afterthought.',
    accent: 'sky',
  },
  {
    icon: BadgeCheck,
    title: 'Character',
    subtitle: 'Discipline, adab & faith',
    body: 'Daily adab, dua and Qur’an shape how children carry themselves in class and beyond the gate.',
    accent: 'green',
  },
];

/**
 * About Us + 3-column psychological trust strip.
 * Milk background (#FAF9F6) with dark-ash ink only — no light text here.
 */
export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 bg-[#FAF9F6] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">
          About us
        </p>
        <h2 className="mt-2 max-w-3xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
          A school parents trust — with both worlds
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#374151] sm:text-base">
          {IDENTITY.name} is an Islamic foundation school in Kinkinau, Kaduna South, where children
          are taught the full Western curriculum and authentic Islamic knowledge side by side.
          Parents trust us because classrooms are organized, standards are clear, and communication
          with home stays honest — from Pre-Nursery through JSS, Islamiyya and Tahfiz.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {TRUST.map(({ icon: Icon, title, subtitle, body, accent }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
            >
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                  accent === 'green' ? 'bg-green-50 text-green-700' : 'bg-sky-50 text-sky-700'
                }`}
              >
                <Icon size={21} strokeWidth={2.3} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-[#1F2937]">{title}</h3>
              <p
                className={`mt-0.5 text-[13px] font-bold ${
                  accent === 'green' ? 'text-green-700' : 'text-sky-700'
                }`}
              >
                {subtitle}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
