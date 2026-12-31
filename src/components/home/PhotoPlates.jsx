import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

const PLATES = [
  { key: 'photo.1title', body: 'photo.1body', ratio: 'aspect-[3/2]', span: 'sm:col-span-7', index: 'A' },
  { key: 'photo.2title', body: 'photo.2body', ratio: 'aspect-[4/3]', span: 'sm:col-span-5', index: 'B' },
  { key: 'photo.3title', body: 'photo.3body', ratio: 'aspect-[4/3]', span: 'sm:col-span-12 lg:col-span-6', index: 'C' },
];

/**
 * Section 08 — Honest photographic placeholders.
 * Asymmetric 2+1 editorial plate layout; no stock imagery.
 */
export default function PhotoPlates() {
  const { t } = useLang();

  return (
    <section id="school-life" className="ed-surface-parchment scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('photo.index')} title={t('photo.title')} lead={t('photo.lead')} />

        <div className="mt-10 grid gap-6 sm:grid-cols-12">
          {PLATES.map((p, i) => (
            <Reveal key={p.key} delay={i * 70} className={p.span}>
              <figure className="m-0">
                <div
                  className={`${p.ratio} relative flex items-center justify-center border border-[#DED9CE] bg-[#FFFFFF]`}
                >
                  {/* Quotient corner marks show this is an intentional reserved frame */}
                  <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)] text-[#DED9CE]">
                    <path d="M0 20V0h20M80 0h20v20M100 80v20H80M20 100H0V80" fill="none" stroke="currentColor" strokeWidth="0.6" />
                  </svg>
                  <div className="text-center">
                    <span className="ed-numeral block text-[28px] text-[#81602D]">{p.index}</span>
                    <span className="ed-ui mt-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#485561]">
                      {t('photo.placeholder')}
                    </span>
                  </div>
                </div>
                <figcaption className="mt-3 flex items-baseline justify-between gap-3 border-t border-[#DED9CE] pt-3">
                  <span className="ed-display text-[20px] text-[#17212B]">{t(p.key)}</span>
                  <span className="ed-body text-[12px] text-[#485561]">{t(p.body)}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
