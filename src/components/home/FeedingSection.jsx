import { Home, Utensils, UtensilsCrossed } from 'lucide-react';

import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

/**
 * Section 07 — Restored feeding programme (originally FeedingSection.jsx,
 * deleted during the ground-up redesign). Policy: two cooked meals daily,
 * optional meal subscription, or parents may send food from home.
 * No menus, prices or schedules are invented.
 */
export default function FeedingSection() {
  const { t } = useLang();
  const options = [
    { icon: Utensils, badge: 'meal.optionalBadge', title: 'meal.optionalTitle', body: 'meal.optionalBody', foot: 'meal.optionalFoot', accent: true },
    { icon: Home, badge: 'meal.homeBadge', title: 'meal.homeTitle', body: 'meal.homeBody', foot: 'meal.homeFoot', accent: false },
  ];

  return (
    <section id="feeding" className="ed-surface-deep scroll-mt-28 border-t border-[#162B32] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('meal.index')} title={t('meal.title')} lead={t('meal.lead')} dark />

        <Reveal className="mt-12 grid gap-8 border-t border-[#F7F5F0]/20 pt-8 lg:grid-cols-12 lg:gap-10">
          {/* Headline count panel */}
          <div className="flex flex-col justify-between border border-[#F7F5F0]/20 bg-[#1E3A42] p-7 sm:p-9 lg:col-span-4">
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center border border-[#9AD1EA]/45 text-[#9AD1EA]">
                <UtensilsCrossed size={22} strokeWidth={2} aria-hidden="true" />
              </span>
              <p className="ed-numeral mt-5 text-[56px] leading-none text-[#F7F5F0] sm:text-[68px]">
                {t('meal.countValue')}
              </p>
              <p className="ed-eyebrow ed-eyebrow-dark mt-2">{t('meal.countNote')}</p>
              <p className="ed-body mt-5 max-w-[34ch] text-[14px] text-[#CAD6D3]">
                {t('meal.headline')}
              </p>
            </div>
            <p className="ed-ui mt-8 border-t border-[#F7F5F0]/20 pt-4 text-[12px] font-semibold text-[#9AD1EA]">
              {t('meal.choiceNote')}
            </p>
          </div>

          {/* Two equally accepted choices */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {options.map((opt, i) => {
              const Icon = opt.icon;
              return (
                <Reveal key={opt.title} delay={i * 70}>
                  <article
                    className={`flex h-full flex-col p-7 sm:p-8 ${
                      opt.accent
                        ? 'border border-[#DED9CE] bg-[#FFFFFF] text-[#17212B]'
                        : 'border border-[#F7F5F0]/25 bg-[#162B32] text-[#F7F5F0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center ${
                          opt.accent
                            ? 'bg-[#E8F3F8] text-[#0B6E99]'
                            : 'bg-[#F7F5F0]/10 text-[#9AD1EA]'
                        }`}
                      >
                        <Icon size={20} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span
                        className={`ed-ui px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                          opt.accent
                            ? 'bg-[#E6F4ED] text-[#1E6B4F]'
                            : 'bg-[#F7F5F0]/10 text-[#9AD1EA]'
                        }`}
                      >
                        {t(opt.badge)}
                      </span>
                    </div>
                    <h3 className="ed-display mt-6 text-[23px]">{t(opt.title)}</h3>
                    <p
                      className={`ed-body mt-3 flex-1 text-[14px] leading-relaxed ${
                        opt.accent ? 'ed-muted' : 'ed-on-dark-muted'
                      }`}
                    >
                      {t(opt.body)}
                    </p>
                    <p
                      className={`ed-ui mt-6 border-t pt-4 text-[11px] font-bold uppercase tracking-[0.14em] ${
                        opt.accent
                          ? 'border-[#DED9CE] text-[#1E6B4F]'
                          : 'border-[#F7F5F0]/20 text-[#9AD1EA]'
                      }`}
                    >
                      {t(opt.foot)}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
