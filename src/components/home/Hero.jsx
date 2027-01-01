import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext.jsx';
import { IDENTITY, anchorTo } from '../../lib/siteIdentity.js';
import { handleLogoError, LOGO_PRIMARY } from '../../lib/logo.js';
import { ForwardArrow, Reveal } from './EditorialBits.jsx';

/**
 * Hero — asymmetric editorial composition on Foundation deep (#162B32).
 * Left: the exact motto as the primary statement. Right: a parchment folio
 * framing the verified official badge. No stock photography, no gradients.
 */
export default function Hero() {
  const { t, isRtl } = useLang();

  return (
    <section id="home" className="ed-surface-deep relative scroll-mt-28 overflow-hidden">
      {/* Meaningful geometric arch line-work derived from the crest, 1px only */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]"
      >
        <g fill="none" stroke="#F7F5F0" strokeWidth="1">
          <path d="M990 620V230a180 180 0 0 1 360 0v390" />
          <path d="M1030 620V230a140 140 0 0 1 280 0v390" />
          <path d="M1070 620V230a100 100 0 0 1 200 0v390" />
          <line x1="1170" y1="40" x2="1170" y2="620" />
        </g>
      </svg>

      <div className="relative mx-auto max-w-[1200px] px-5 pt-14 pb-12 sm:px-8 sm:pt-20 lg:px-12 lg:pt-24 lg:pb-16">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial statement — 7 columns */}
          <Reveal className="lg:col-span-7">
            <p className="ed-ar-display text-[19px] text-[#A8D8BF] sm:text-[22px]" lang="ar" dir="rtl">
              {t('hero.eyebrow')}
            </p>

            <h1
              className={`ed-display mt-5 max-w-[17ch] text-[38px] text-[#F7F5F0] sm:text-[52px] lg:text-[62px] ${
                isRtl ? 'ed-ar-display max-w-none text-[42px] leading-[1.35] sm:text-[56px] lg:text-[64px]' : ''
              }`}
              dir={isRtl ? 'rtl' : undefined}
            >
              {t('hero.title')}
            </h1>

            <p className="ed-on-dark-muted ed-body mt-6 max-w-[52ch] text-[15px] sm:text-[17px]">
              {t('hero.sub')}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/apply"
                className="ed-ui inline-flex items-center gap-2.5 bg-[#0B6E99] px-6 py-3.5 text-[14px] font-bold text-[#FFFFFF] transition-colors hover:bg-[#095B7E]"
              >
                {t('nav.apply')}
              </Link>
              <Link
                to="/login"
                className="ed-ui inline-flex items-center gap-2.5 border border-[#F7F5F0]/55 px-6 py-3.5 text-[14px] font-bold text-[#F7F5F0] transition-colors hover:bg-[#F7F5F0] hover:text-[#162B32]"
              >
                {t('nav.portal')}
              </Link>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href="#western"
                onClick={anchorTo('western')}
                className="ed-ui inline-flex items-center gap-2.5 bg-[#0B6E99] px-6 py-3.5 text-[14px] font-bold text-[#FFFFFF] transition-colors hover:bg-[#095B7E]"
              >
                {t('hero.ctaProgrammes')}
                <ForwardArrow />
              </a>
              <a
                href="#admissions"
                onClick={anchorTo('admissions')}
                className="ed-ui inline-flex items-center gap-2.5 border border-[#F7F5F0]/55 px-6 py-3.5 text-[14px] font-bold text-[#F7F5F0] transition-colors hover:bg-[#F7F5F0] hover:text-[#162B32]"
              >
                {t('hero.ctaAdmissions')}
              </a>
            </div>
          </Reveal>

          {/* Parchment folio — 5 columns */}
          <Reveal delay={90} className="lg:col-span-5">
            <figure className="m-0 border border-[#B08A4A] bg-[#F7F5F0] p-5 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#DED9CE] pb-3">
                <span className="ed-folio-index">{t('hero.folioCaption')}</span>
                <span className="ed-numeral text-[13px] text-[#81602D]">AIW · TF</span>
              </div>
              <div className="flex items-center justify-center py-6 sm:py-8">
                <img
                  src={LOGO_PRIMARY}
                  alt={`${IDENTITY.name} — ${t('hero.folioCaption')}`}
                  width={210}
                  height={224}
                  onError={handleLogoError}
                  className="h-auto w-[168px] object-contain sm:w-[210px]"
                />
              </div>
              <div className="border-t border-[#DED9CE] pt-4 text-center">
                <p className="ed-ar-display text-[22px] text-[#1E6B4F]" lang="ar" dir="rtl">
                  {IDENTITY.motto.ar}
                </p>
                <p className="ed-ui mt-2 text-[11px] font-semibold text-[#485561]" dir="ltr">
                  {IDENTITY.addressLine1} · {IDENTITY.addressArea}
                </p>
              </div>
            </figure>
          </Reveal>
        </div>

        {/* Verified facts rail — hairline separated, no glass pills */}
        <div className="mt-14 grid gap-5 border-t border-[#F7F5F0]/20 pt-6 sm:grid-cols-3 sm:gap-0">
          {['hero.fact1', 'hero.fact2', 'hero.fact3'].map((key, i) => (
            <p
              key={key}
              className={`ed-ui text-[12px] font-semibold tracking-wide text-[#CAD6D3] sm:px-6 sm:first:ps-0 ${
                i > 0 ? 'sm:border-s sm:border-[#F7F5F0]/20' : ''
              }`}
            >
              <span className="ed-numeral me-2 text-[#9AD1EA]">0{i + 1}</span>
              {t(key)}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
