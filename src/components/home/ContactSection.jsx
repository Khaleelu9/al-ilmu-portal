import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';

import { useLang } from '../../context/LanguageContext.jsx';
import { IDENTITY } from '../../lib/siteIdentity.js';
import { PUBLIC_CONTACT, PUBLIC_SOCIALS } from '../../lib/publicContact.js';
import { ForwardArrow, Reveal } from './EditorialBits.jsx';

/**
 * Section 12 — Large editorial address + ruled placeholder details column.
 */
export default function ContactSection() {
  const { t } = useLang();

  return (
    <section id="contact" className="ed-surface-paper scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <p className="ed-folio-index">{t('contact.index')}</p>

        <div className="mt-6 grid gap-10 border-t border-[#DED9CE] pt-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <h2 className="ed-display max-w-[20ch] text-[34px] text-[#17212B] sm:text-[46px] lg:text-[52px]">
              {t('contact.title')}
            </h2>
            <address className="ed-display mt-7 max-w-[26ch] not-italic text-[22px] text-[#0B6E99] sm:text-[28px]" dir="ltr">
              {IDENTITY.address.full}
            </address>
            <p className="ed-body mt-5 max-w-[52ch] text-[14.5px] text-[#485561]">{t('contact.lead')}</p>
          </Reveal>

          <Reveal delay={70} className="lg:col-span-5">
            <div className="border-s-2 border-[#B08A4A] ps-6">
              <p className="ed-folio-index">{t('contact.detailsLabel')}</p>
              <p className="ed-body mt-3 text-[12.5px] text-[#485561]">{t('contact.placeholderNotice')}</p>

              <dl className="mt-5 border-t border-[#DED9CE] text-[14px]">
                <div className="flex flex-wrap justify-between gap-2 border-b border-[#DED9CE] py-3">
                  <dt className="ed-ui font-semibold text-[#485561]">{t('contact.emailLabel')}</dt>
                  <dd className="ed-body text-[#17212B]" dir="ltr">
                    <a href={`mailto:${PUBLIC_CONTACT.email}`} className="ed-link">{PUBLIC_CONTACT.email}</a>
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2 border-b border-[#DED9CE] py-3">
                  <dt className="ed-ui font-semibold text-[#485561]">{t('contact.phoneLabel')}</dt>
                  <dd className="ed-body text-[#17212B]" dir="ltr">
                    {PUBLIC_CONTACT.phoneNumbers.map((phone) => <a key={phone.label} href={phone.href} className="ed-link block">{phone.label}</a>)}
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2 border-b border-[#DED9CE] py-3">
                  <dt className="ed-ui font-semibold text-[#485561]">{t('contact.hoursLabel')}</dt>
                  <dd className="ed-body text-[#17212B]" dir="ltr">{PUBLIC_CONTACT.hours}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-3">
                {PUBLIC_SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="ed-ui border border-[#DED9CE] px-3 py-1.5 text-[11px] font-bold text-[#485561] transition-colors hover:border-[#1E6B4F] hover:text-[#1E6B4F]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>

              <div className="mt-7 border-t border-[#DED9CE] pt-5">
                <p className="ed-ui text-[12px] font-bold text-[#17212B]">{t('contact.portalTitle')}</p>
                <p className="ed-body mt-1 text-[12.5px] text-[#485561]">{t('contact.portalBody')}</p>
                <Link
                  to="/login"
                  className="ed-ui mt-3 inline-flex items-center gap-2 text-[12.5px] font-bold text-[#0B6E99] hover:underline"
                >
                  {t('contact.portalLink')}
                  <LogIn size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
