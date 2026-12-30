import { Baby, BookOpen, GraduationCap, MoonStar, Sparkles } from 'lucide-react';

/**
 * Our Educational System — five distinct elevated cards.
 * Western divisions (Nursery, Primary, JSS) carry Sky Blue icons;
 * Islamic divisions (Islamiyya, Tahfiz) carry Green icons and badges.
 * Public-facing only: no admin details, no database timetables.
 */
const PROGRAMMES = [
  {
    icon: Baby,
    accent: 'sky',
    title: 'Nursery',
    body: 'Early childhood foundation — play-based learning, phonics, numbers, adab & daily dua.',
    tags: ['Pre-Nursery', 'Nursery 1 – 2'],
  },
  {
    icon: BookOpen,
    accent: 'sky',
    title: 'Primary',
    body: 'Core Western curriculum — literacy, numeracy, sciences & character development.',
    tags: ['Primary 1 – 6'],
  },
  {
    icon: GraduationCap,
    accent: 'sky',
    title: 'Junior Secondary (JSS 1 – 3)',
    body: 'Strong academic preparation — critical thinking & discipline for the road ahead.',
    tags: ['JSS 1 – 3'],
  },
  {
    icon: MoonStar,
    accent: 'green',
    title: 'Islamiyya',
    body: 'Islamic studies in two strict divisions — classes are never mixed across categories.',
    arabic: ['القسم الابتدائي', 'القسم المتوسط'],
  },
  {
    icon: Sparkles,
    accent: 'green',
    title: 'Tahfiz',
    body: 'Qur’anic memorisation — revision, Tajwid & spiritual upbringing.',
    tags: ['Daily hifz circles'],
  },
];

export default function EducationSystem() {
  return (
    <section id="academics" className="scroll-mt-24 bg-[#FAF9F6] pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200/80 pt-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">
            Our educational system
          </p>
          <h2 className="mt-2 max-w-3xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
            Five programmes, one standard
          </h2>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#374151] sm:text-base">
            Every division has its own identity and its own teachers — from the first phonics
            lesson to the last line of memorisation.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMMES.map(({ icon: Icon, accent, title, body, tags, arabic }) => (
              <div
                key={title}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${
                    accent === 'green' ? 'bg-green-50 text-green-700' : 'bg-sky-50 text-sky-700'
                  }`}
                >
                  <Icon size={23} strokeWidth={2.2} aria-hidden="true" />
                </span>

                <h3 className="mt-4 font-display text-[17px] font-extrabold text-[#1F2937]">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#374151]">{body}</p>

                {arabic && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {arabic.map((name) => (
                      <span
                        key={name}
                        lang="ar"
                        dir="rtl"
                        className="arabic rounded-full bg-green-50 px-3 py-1.5 text-[13px] font-bold text-green-800 ring-1 ring-green-200"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}

                {tags && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full px-3 py-1 text-[11.5px] font-bold ring-1 ${
                          accent === 'green'
                            ? 'bg-green-50 text-green-800 ring-green-200'
                            : 'bg-sky-50 text-sky-800 ring-sky-200'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
