import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

/**
 * Section 05b — Islamiyya: "The Two Divisions".
 * Strictly separated diptych with arched outlines; authentic names preserved.
 */
export default function IslamiyyaSection() {
  const { t } = useLang();

  const divisions = [
    { title: 'isl.div1Title', sub: 'isl.div1Sub', body: 'isl.div1Body', index: 'I' },
    { title: 'isl.div2Title', sub: 'isl.div2Sub', body: 'isl.div2Body', index: 'II' },
  ];

  return (
    <section id="islamiyya" className="ed-surface-green-wash scroll-mt-28 border-t border-[#1E6B4F]/25 py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="border-b border-[#1E6B4F]/25 pb-10">
          <p className="ed-ar-display text-[24px] text-[#1E6B4F] sm:text-[30px]" lang="ar" dir="rtl">
            {t('isl.arabicHeader')}
          </p>
          <div className="mt-6">
            <FolioHeading index={t('isl.index')} title={t('isl.title')} lead={t('isl.intro')} />
          </div>
        </div>

        <div className="grid border-b border-[#1E6B4F]/25 md:grid-cols-2">
          {divisions.map((d, i) => (
            <Reveal
              key={d.title}
              delay={i * 70}
              className={`group py-9 md:py-12 ${i === 0 ? 'md:pe-8 lg:pe-12' : 'border-t border-[#1E6B4F]/25 pt-9 md:border-t-0 md:ps-8 md:pt-12 lg:ps-12 md:border-s md:border-[#1E6B4F]/25'}`}
            >
              {/* Simple arch outline framing the division */}
              <div className="relative border-t border-[#1E6B4F] pt-3 transition-colors duration-200 group-hover:border-[#103A34] group-focus-within:border-[#103A34]">
                <svg aria-hidden="true" viewBox="0 0 280 54" className="h-12 w-56 text-[#1E6B4F] opacity-70">
                  <path d="M2 54V34a138 138 0 0 1 276 0v20" fill="none" stroke="currentColor" strokeWidth="1" />
                  <path d="M26 54V34a114 114 0 0 1 228 0v20" fill="none" stroke="currentColor" strokeWidth="0.75" />
                </svg>
                <div className="-mt-2 flex items-baseline justify-between gap-3">
                  <h3
                    className="ed-ar-display text-[30px] text-[#103A34] transition-transform duration-200 group-hover:-translate-y-0.5 sm:text-[36px]"
                    lang="ar"
                    dir="rtl"
                  >
                    {t(d.title)}
                  </h3>
                  <span className="ed-numeral text-[13px] text-[#1E6B4F]">{d.index}</span>
                </div>
                <p className="ed-ui mt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E6B4F]">
                  {t(d.sub)}
                </p>
                <p className="ed-body mt-5 max-w-[52ch] text-[15px] text-[#17212B]">{t(d.body)}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="ed-ui mt-6 text-[12px] font-semibold text-[#485561]">{t('isl.footnote')}</p>
      </div>
    </section>
  );
}
