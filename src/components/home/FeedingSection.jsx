import { Home, Utensils, UtensilsCrossed, CheckCircle2, Info } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';
import { mealPolicy } from '../../data/mockData.js';

const ICONS = { utensils: Utensils, home: Home };

export default function FeedingSection() {
  return (
    <section id="feeding" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-brand-blue via-brand-blue-light to-brand-sky" />
      <div className="pointer-events-none absolute inset-0 -z-10 texture-dots opacity-40" />
      <div className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-brand-gold/25 blur-3xl" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          tone="dark"
          eyebrow="Feeding & Meal Policy"
          title="Two hot meals a day — and the choice is yours"
          titleArabic="وجبتان يوميًا"
          description={mealPolicy.body}
        />

        <div className="mt-9 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Headline stat card */}
          <div className="glass-on-blue flex flex-col justify-between rounded-3xl p-6 sm:p-7">
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white ring-1 ring-white/30">
                <UtensilsCrossed size={22} strokeWidth={2.2} aria-hidden="true" />
              </span>

              <p className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
                {mealPolicy.mealsPerDay} meals
              </p>
              <p className="mt-1 text-sm font-semibold uppercase tracking-[0.14em] text-brand-gold">
                Cooked fresh, every school day
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/80">{mealPolicy.headline}.</p>
            </div>

            <div className="mt-6 inline-flex items-start gap-2.5 rounded-2xl bg-emerald-500/25 px-4 py-3 ring-1 ring-emerald-300/45">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-200" aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold text-white">Meal payment is NOT compulsory</p>
                <p className="text-[12.5px] leading-snug text-emerald-50/90">
                  Subscribe to the school meal plan OR send food from home — both are fully accepted.
                </p>
              </div>
            </div>
          </div>

          {/* The two options */}
          <div className="grid gap-4 sm:grid-cols-2">
            {mealPolicy.options.map((opt) => {
              const Icon = ICONS[opt.icon] || Utensils;
              return (
                <div
                  key={opt.id}
                  className={`flex flex-col rounded-3xl p-5 backdrop-blur-md sm:p-6 ${
                    opt.recommended
                      ? 'border-2 border-brand-gold/70 bg-white/88 shadow-[0_20px_50px_-24px_rgba(3,20,36,0.7)]'
                      : 'glass-on-blue'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                        opt.recommended
                          ? 'bg-gradient-to-br from-brand-gold to-amber-500 text-white'
                          : 'bg-white/20 text-white ring-1 ring-white/30'
                      }`}
                    >
                      <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        opt.recommended
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-white/20 text-white/90 ring-1 ring-white/25'
                      }`}
                    >
                      {opt.badge}
                    </span>
                  </div>

                  <h3
                    className={`mt-4 font-display text-lg font-extrabold ${
                      opt.recommended ? 'text-brand-blue-dark' : 'text-white'
                    }`}
                  >
                    {opt.label}
                  </h3>
                  <p
                    className={`mt-2 flex-1 text-sm leading-relaxed ${
                      opt.recommended ? 'text-slate-600' : 'text-white/80'
                    }`}
                  >
                    {opt.description}
                  </p>

                  <p
                    className={`mt-4 flex items-center gap-2 text-xs font-bold ${
                      opt.recommended ? 'text-emerald-600' : 'text-sky-100'
                    }`}
                  >
                    <Info size={14} aria-hidden="true" />
                    {opt.recommended ? 'Optional subscription' : 'No payment required'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
