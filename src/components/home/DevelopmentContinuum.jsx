import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

/**
 * Section 07 — Student development as a single horizontal continuum.
 * Educational scope only; no outcomes or statistics claimed.
 */
export default function DevelopmentContinuum() {
  const { t } = useLang();

  const beats = [
    { title: 'dev.1title', sub: 'dev.1sub', color: '#9C4127' },
    { title: 'dev.2title', sub: 'dev.2sub', color: '#0B6E99' },
    { title: 'dev.3title', sub: 'dev.3sub', color: '#1E6B4F' },
  ];

  return (
    <section id="development" className="ed-surface-paper scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('dev.index')} title={t('dev.title')} />

        <Reveal className="mt-12">
          <div
            aria-hidden="true"
            className="h-px w-full"
            style={{ background: 'linear-gradient(to right, #B55236 0%, #0B6E99 50%, #1E6B4F 100%)' }}
          />
          <div className="grid gap-8 pt-6 sm:grid-cols-3 sm:gap-6">
            {beats.map((b, i) => (
              <div key={b.title} className="relative">
                <span
                  className="absolute -top-[31px] start-0 block h-3 w-3 rounded-full"
                  style={{ backgroundColor: b.color }}
                  aria-hidden="true"
                />
                <span className="ed-ui text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: b.color }}>
                  {t(b.sub)}
                </span>
                <h3 className="ed-display mt-3 text-[25px] text-[#17212B] sm:text-[28px]">{t(b.title)}</h3>
                <span className="ed-numeral mt-3 block text-[13px] text-[#485561]">0{i + 1}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <p className="ed-ui mt-10 border-t border-[#DED9CE] pt-4 text-[12px] text-[#485561]">{t('dev.note')}</p>
      </div>
    </section>
  );
}
