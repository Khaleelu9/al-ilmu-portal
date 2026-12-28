import { Home, Utensils, Info } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';

export default function FeedingSection() {
  return (
    <section id="feeding" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-brand-blue via-brand-blue-light to-brand-sky" />
      <div className="pointer-events-none absolute inset-0 -z-10 texture-dots opacity-40" />
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          tone="dark"
          eyebrow="Meals and Student Care"
          title="Meal arrangements that parents can discuss with the school"
          titleArabic="رعاية الطلاب"
          description="Food arrangements are an important part of a child’s school day. Parents can speak with the administration about the available meal option and what is suitable for their child."
        />
        <div className="mx-auto mt-9 grid max-w-4xl gap-4 sm:grid-cols-2">
          <article className="glass-on-blue rounded-3xl p-6">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white ring-1 ring-white/30">
              <Utensils size={22} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-extrabold text-white">School meal arrangement</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Ask the school about the meal plan, its current arrangements and any associated cost.
            </p>
          </article>
          <article className="glass-on-blue rounded-3xl p-6">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white ring-1 ring-white/30">
              <Home size={22} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-extrabold text-white">Food from home</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Parents can confirm with the school whether bringing food from home is suitable for their child’s arrangement.
            </p>
          </article>
        </div>
        <p className="mx-auto mt-6 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-white/75">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          Meal arrangements and availability should be confirmed directly with the school before enrolment.
        </p>
      </div>
    </section>
  );
}
