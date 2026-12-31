import { Link } from 'react-router-dom';
import { ArrowUpRight, LogIn } from 'lucide-react';

import { useLang } from '../../context/LanguageContext.jsx';
import { anchorTo } from '../../lib/siteIdentity.js';
import { ForwardArrow, Reveal } from './EditorialBits.jsx';

/**
 * Restored promotional / admission callout (originally AdmissionCallout.jsx).
 * Rebuilt in the current editorial language with verified facts only:
 * no invented offers, sponsors, SS classes or contact details.
 */
export default function AdmissionPromo() {
  const { t } = useLang();

  return (
    <section className="ed-surface-parchment border-t border-[#DED9CE] py-[72px] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <Reveal className="grid gap-8 border border-[#162B32] bg-[#162B32] p-7 text-[#F7F5F0] sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="lg:col-span-7">
            <p className="ed-eyebrow ed-eyebrow-dark">{t('promo.index')}</p>
            <h2 className="ed-display mt-4 max-w-[22ch] text-[30px] text-[#F7F5F0] sm:text-[38px]">
              {t('promo.title')}
            </h2>
            <p className="ed-body mt-5 max-w-[58ch] text-[15px] text-[#CAD6D3]">
              {t('promo.body')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/apply"
                className="ed-ui inline-flex items-center gap-2 bg-[#F7F5F0] px-5 py-3 text-[13px] font-bold text-[#162B32] transition-colors hover:bg-[#9AD1EA]"
              >
                {t('promo.ctaApply')}
                <ForwardArrow size={15} />
              </Link>
              <Link
                to="/login"
                className="ed-ui inline-flex items-center gap-2 border border-[#F7F5F0]/35 px-5 py-3 text-[13px] font-bold text-[#F7F5F0] transition-colors hover:border-[#9AD1EA] hover:text-[#9AD1EA]"
              >
                <LogIn size={15} aria-hidden="true" />
                {t('promo.ctaPortal')}
              </Link>
              <a
                href="#contact"
                onClick={anchorTo('contact')}
                className="ed-ui inline-flex items-center gap-1.5 px-2 py-3 text-[13px] font-semibold text-[#9AD1EA] hover:underline"
              >
                {t('promo.ctaContact')}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="flex flex-col justify-between border-t border-[#F7F5F0]/20 pt-6 lg:col-span-5 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
            <p className="ed-folio-index ed-eyebrow-dark">{t('identity.name')}</p>
            <p className="ed-display mt-4 text-[20px] text-[#F7F5F0] sm:text-[24px]">
              {t('promo.note')}
            </p>
            <p className="ed-body mt-6 text-[13px] text-[#CAD6D3]">
              {t('identity.motto')}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
