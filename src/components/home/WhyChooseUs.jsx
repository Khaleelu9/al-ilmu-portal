import { BookOpenCheck, Laptop, MoonStar, UserCheck, Users } from 'lucide-react';

const STRENGTHS = [
  {
    icon: BookOpenCheck,
    accent: 'sky',
    title: 'Dual Curriculum Balance',
    body: 'Western subjects and Islamic studies carry equal weight — results and adab are graded together.',
  },
  {
    icon: MoonStar,
    accent: 'green',
    title: 'Disciplined Islamic Environment',
    body: 'Daily adab, dua and Qur’an recitation set the tone for the whole school day.',
  },
  {
    icon: Users,
    accent: 'sky',
    title: 'Qualified & Caring Teachers',
    body: 'Class teachers who know their pupils by name and keep parents informed as the term moves on.',
  },
  {
    icon: Laptop,
    accent: 'sky',
    title: 'Modern School Portal for Transparency',
    body: 'A secure online portal keeps records, attendance and communication in one accountable place.',
  },
  {
    icon: UserCheck,
    accent: 'green',
    title: 'Hybrid Online & In-Person Admissions',
    body: 'Start the admission inquiry from home, then verify documents with the school — travel only when needed.',
  },
];

/** Why Choose Us — genuine strengths, elevated cards on milk. */
export default function WhyChooseUs() {
  return (
    <section id="why" className="scroll-mt-24 bg-[#FAF9F6] pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200/80 pt-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
            Why choose us
          </p>
          <h2 className="mt-2 max-w-3xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
            What makes Al-Ilmu Wat-Taqwa different
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STRENGTHS.map(({ icon: Icon, accent, title, body }) => (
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
                <h3 className="mt-4 font-display text-base font-extrabold text-[#1F2937]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">{body}</p>
              </div>
            ))}

            {/* filler keeps the last row tidy on wide screens */}
            <div aria-hidden="true" className="hidden lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
