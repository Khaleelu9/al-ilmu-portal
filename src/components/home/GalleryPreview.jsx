import { Award, Camera, GraduationCap, Image as ImageIcon, Users, Activity } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';
import { galleryItems } from '../../data/mockData.js';

const ICONS = {
  'graduation-cap': GraduationCap,
  award: Award,
  users: Users,
  activity: Activity,
};

export default function GalleryPreview() {
  return (
    <section id="gallery" className="relative scroll-mt-20 bg-brand-slate py-16 sm:py-20 lg:py-24">
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Gallery"
          title="Moments from our school"
          titleArabic="صور من مدرستنا"
          description="Placeholder frames are ready — drop the graduation, award and campus photos straight into these slots."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {galleryItems.map((item) => {
            const Icon = ICONS[item.icon] || ImageIcon;
            return (
              <figure
                key={item.id}
                className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/40 shadow-[0_18px_44px_-24px_rgba(15,76,129,0.65)]"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient}`} />
                <div className="absolute inset-0 texture-dots opacity-40" />

                {/* frosted overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-blue-dark/85 via-transparent to-white/15" />

                <div className="absolute inset-0 flex flex-col justify-between p-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/25 text-white ring-1 ring-white/40 backdrop-blur-md transition group-hover:scale-110">
                    <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                  </span>

                  <figcaption>
                    <div className="glass-on-blue inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      <ImageIcon size={12} aria-hidden="true" />
                      {item.count}
                    </div>
                    <p className="mt-2 font-display text-base font-extrabold leading-tight text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-white/80">{item.subtitle}</p>
                  </figcaption>
                </div>

                <span className="absolute right-3 top-3 rounded-lg bg-white/25 p-1.5 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  <Camera size={15} aria-hidden="true" />
                </span>
              </figure>
            );
          })}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Photos will be added in Phase 2 — each frame is pre-sized for portrait uploads.
        </p>
      </div>
    </section>
  );
}
