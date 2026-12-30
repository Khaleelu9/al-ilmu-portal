import { BookOpen, Camera, GraduationCap, Users } from 'lucide-react';

const GALLERY_AREAS = [
  { icon: GraduationCap, title: 'Learning and classrooms', caption: 'Academic life at the school', tone: 'from-sky-100 to-sky-50', iconTone: 'text-[#036B9A]' },
  { icon: BookOpen, title: 'Qur’an and Islamic learning', caption: 'Islamiyya and Tahfiz activities', tone: 'from-green-100 to-green-50', iconTone: 'text-[#166534]' },
  { icon: Users, title: 'School community', caption: 'Students, teachers and events', tone: 'from-[#E5E9EC] to-[#FAF9F6]', iconTone: 'text-[#3F464E]' },
];

export default function GalleryPreview() {
  return (
    <section id="gallery" className="school-section-white scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="school-section-heading">
            <p className="school-kicker">Inside the school</p>
            <h2 className="school-display mt-3 font-display text-3xl font-extrabold sm:text-4xl">A closer look at school life.</h2>
            <p className="school-muted mt-4 text-base leading-7">This gallery will feature approved photographs from the school community.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-[#3F464E]"><Camera size={15} /> Gallery being prepared</span>
        </div>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {GALLERY_AREAS.map(({ icon: Icon, title, caption, tone, iconTone }) => (
            <article key={title} className="group overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className={`school-gallery-media relative flex items-center justify-center bg-gradient-to-br ${tone}`}>
                <div className="absolute inset-4 rounded-2xl border border-white/80" />
                <span className={`relative flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-white shadow-sm transition group-hover:scale-105 ${iconTone}`}><Icon size={34} strokeWidth={1.7} /></span>
                <span className="absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">Photographs coming soon</span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-extrabold text-[#2F353B]">{title}</h3>
                <p className="mt-1 text-sm text-[#59636D]">{caption}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
