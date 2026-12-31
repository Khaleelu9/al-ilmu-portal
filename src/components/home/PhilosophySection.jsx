import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

/**
 * Section 03 — Philosophy + purpose + mission/vision placeholder.
 * Paper band with numbered columns (no icon cards).
 */
export default function PhilosophySection() {
  const { t } = useLang();

  const beats = [
    { num: 'phil.1num', title: 'phil.1title', body: 'phil.1body' },
    { num: 'phil.2num', title: 'phil.2title', body: 'phil.2body' },
    { num: 'phil.3num', title: 'phil.3title', body: 'phil.3body' },
  ];

  return (
    <section id="philosophy" className="ed-surface-paper scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('phil.index')} title={t('phil.title')} lead={t('phil.lead')} />

        <div className="mt-12 grid gap-8 border-t border-[#DED9CE] pt-8 sm:grid-cols-3 sm:gap-0">
          {beats.map((b, i) => (
            <Reveal
              key={b.num}
              delay={i * 60}
              className={`${i > 0 ? 'border-t border-[#DED9CE] pt-6 sm:border-t-0 sm:pt-0 sm:ps-8 sm:border-s sm:border-[#DED9CE]' : ''}`}
            >
              <span className="ed-numeral block text-[52px] leading-none text-[#81602D] sm:text-[64px]">
                {t(b.num)}
              </span>
              <h3 className="ed-display mt-4 text-[24px] text-[#17212B]">{t(b.title)}</h3>
              <p className="ed-body mt-3 max-w-[36ch] text-[14.5px] text-[#485561]">{t(b.body)}</p>
            </Reveal>
          ))}
        </div>

        {/* Purpose + clearly marked mission/vision placeholder */}
        <div className="mt-16 grid gap-8 border-t border-[#DED9CE] pt-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <p className="ed-eyebrow ed-eyebrow-green">{t('phil.valuesTitle')}</p>
            <p className="ed-display mt-4 text-[26px] text-[#17212B] sm:text-[32px]">
              {t('phil.values')}
            </p>
          </Reveal>
          <Reveal delay={60} className="lg:col-span-5">
            <div className="border-s-2 border-[#B08A4A] bg-[#F7F5F0] p-5 sm:p-6">
              <p className="ed-folio-index">{t('phil.missionLabel')}</p>
              <p className="ed-body mt-2 text-[14px] text-[#485561]">{t('phil.missionNote')}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
