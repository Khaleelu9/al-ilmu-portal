import { useLang } from '../../context/LanguageContext.jsx';
import { IDENTITY } from '../../lib/siteIdentity.js';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

/**
 * Section 02 — Institutional introduction + trilingual motto plaque.
 * Parchment canvas, 4/8 asymmetric editorial split, hairline ruled rows.
 */
export default function IdentitySection() {
  const { t, isRtl } = useLang();

  return (
    <section id="about" className="ed-surface-parchment scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <p className="ed-folio-index">{t('intro.index')}</p>
            <p className="ed-display mt-4 text-[24px] text-[#0B6E99] sm:text-[28px]" dir={isRtl ? 'rtl' : undefined}>
              {isRtl ? t('identity.nameArabic') : t('identity.name')}
            </p>
            <div className="mt-6 h-px w-16 bg-[#B08A4A]" aria-hidden="true" />
            <p className="ed-ui mt-5 text-[12px] font-semibold text-[#485561]" dir="ltr">
              {t('identity.address')}
            </p>
          </Reveal>

          <Reveal delay={70} className="lg:col-span-8">
            <FolioHeading index="" title={t('intro.title')} />
            <div className="ed-body mt-6 max-w-[62ch] space-y-5 text-[15px] text-[#17212B] sm:text-base">
              <p>{t('intro.p1')}</p>
              <p>{t('intro.p2')}</p>
            </div>

            {/* Trilingual motto plaque — three ruled rows */}
            <div className="mt-10 border-t border-[#DED9CE]">
              <p className="ed-folio-index pt-4">{t('intro.mottoLabel')}</p>
              <dl className="mt-2">
                <div className="grid gap-1 border-b border-[#DED9CE] py-4 sm:grid-cols-12 sm:items-baseline">
                  <dt className="ed-ui col-span-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B6E99]">
                    EN
                  </dt>
                  <dd className="ed-display col-span-10 text-[21px] text-[#17212B] sm:text-[24px]" dir="ltr">
                    {IDENTITY.motto.en}
                  </dd>
                </div>
                <div className="grid gap-1 border-b border-[#DED9CE] py-4 sm:grid-cols-12 sm:items-baseline">
                  <dt className="ed-ui col-span-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E6B4F]">
                    HA
                  </dt>
                  <dd className="ed-body col-span-10 text-[17px] text-[#17212B] sm:text-[19px]" dir="ltr">
                    {IDENTITY.motto.ha}
                  </dd>
                </div>
                <div className="grid gap-1 border-b border-[#DED9CE] py-4 sm:grid-cols-12 sm:items-baseline">
                  <dt className="ed-ui col-span-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E6B4F]" lang="ar" dir="rtl">
                    عربي
                  </dt>
                  <dd className="ed-ar-display col-span-10 text-[25px] text-[#17212B] sm:text-[28px]" lang="ar" dir="rtl">
                    {IDENTITY.motto.ar}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
