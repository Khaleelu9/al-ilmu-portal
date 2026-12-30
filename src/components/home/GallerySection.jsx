import { Camera, GraduationCap, MoonStar, School } from 'lucide-react';

/**
 * Gallery — clean placeholder containers styled for real school photography.
 * Dark Ash tiles (white text on a dark surface — never light text on milk),
 * ready for real images to be dropped in later without changing the layout.
 */
const TILES = [
  { icon: School, label: 'Classrooms', hint: 'Teaching moments, boards & pupils at work' },
  { icon: Camera, label: 'Campus', hint: 'Grounds, buildings & facilities' },
  { icon: MoonStar, label: 'Islamiyya', hint: 'Islamic studies sessions & ceremonies' },
  { icon: GraduationCap, label: 'Graduation & Events', hint: 'Promotions, prize days & celebrations' },
];

export default function GallerySection() {
  return (
    <section id="gallery" className="scroll-mt-24 bg-[#FAF9F6] pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200/80 pt-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">
            Gallery
          </p>
          <h2 className="mt-2 max-w-3xl font-display text-[26px] font-extrabold leading-tight text-[#1F2937] sm:text-4xl">
            Our school in pictures
          </h2>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[#374151] sm:text-base">
            Reserved for real photography from the school — classrooms, campus, Islamiyya sessions
            and celebration days. No stock images, only Al-Ilmu Wat-Taqwa.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TILES.map(({ icon: Icon, label, hint }) => (
              <figure
                key={label}
                className="group relative m-0 aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200/80 bg-[#272D35] shadow-sm transition-all hover:shadow-md"
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-5 text-center transition-transform duration-300 group-hover:scale-105">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                    <Icon size={23} strokeWidth={2.2} className="text-sky-300" aria-hidden="true" />
                  </span>
                  <figcaption className="font-display text-[15px] font-extrabold text-white">
                    {label}
                  </figcaption>
                  <p className="text-xs leading-snug text-slate-300">{hint}</p>
                </div>
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300 backdrop-blur-md">
                  Photo placeholder
                </span>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
