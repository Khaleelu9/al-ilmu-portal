import { useLang } from '../../context/LanguageContext.jsx';
import { Reveal } from './EditorialBits.jsx';

/**
 * Section 05c — Tahfiz: "The Circle of Recitation".
 * Full-bleed recitation deep band, concentric medallion linework, no cards.
 */
export default function TahfizSection() {
  const { t } = useLang();

  return (
    <section id="tahfiz" className="ed-surface-tahfiz scroll-mt-28 relative overflow-hidden border-t border-[#103A34] py-[76px] sm:py-24 lg:py-[128px]">
      {/* Concentric geometric medallion: circle of hifz, muraja'ah, tilawah */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute start-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 text-[#F7F5F0] opacity-[0.11] sm:h-[680px] sm:w-[680px]"
      >
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="300" cy="300" r="278" strokeDasharray="2 7" className="ed-medallion-ring" />
          <circle cx="300" cy="300" r="238" />
          <circle cx="300" cy="300" r="196" />
          <circle cx="300" cy="300" r="154" strokeDasharray="1 6" />
          <polygon points="300,62 521,181 521,419 300,538 79,419 79,181" />
          <polygon points="300,104 484,202 484,398 300,496 116,398 116,202" />
          <line x1="300" y1="22" x2="300" y2="578" />
          <line x1="22" y1="300" x2="578" y2="300" />
        </g>
      </svg>

      <div className="relative mx-auto max-w-[900px] px-5 text-center sm:px-8">
        <Reveal>
          <p className="ed-folio-index ed-eyebrow-dark">{t('tah.index')}</p>
          <p className="ed-ar-display mt-6 text-[44px] text-[#A8D8BF] sm:text-[62px]" lang="ar" dir="rtl">
            {t('tah.arabicTitle')}
          </p>
          <h2 className="ed-display mt-4 text-[32px] text-[#F7F5F0] sm:text-[46px]">
            {t('tah.title')}
          </h2>
          <p className="ed-body mx-auto mt-5 max-w-[56ch] text-[15px] text-[#CAD6D3] sm:text-[17px]">
            {t('tah.body')}
          </p>
        </Reveal>

        {/* Three-beat rhythm line */}
        <Reveal delay={80}>
          <div className="mx-auto mt-12 flex max-w-[560px] items-center justify-between border-y border-[#F7F5F0]/20 py-5">
            {['tah.beat1', 'tah.beat2', 'tah.beat3'].map((key, i) => (
              <div key={key} className="flex flex-1 items-center justify-center gap-3">
                {i > 0 && <span className="h-px flex-1 bg-[#A8D8BF]/50" aria-hidden="true" />}
                <span className="ed-ui whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] text-[#A8D8BF]">
                  {t(key)}
                </span>
                {i < 2 && <span className="h-px flex-1 bg-[#A8D8BF]/50" aria-hidden="true" />}
              </div>
            ))}
          </div>
          <p className="ed-ui mt-5 text-[12px] text-[#CAD6D3]">{t('tah.note')}</p>
        </Reveal>
      </div>
    </section>
  );
}
