import { Link } from 'react-router-dom';

import Logo from '../common/Logo.jsx';
import { useLang } from '../../context/LanguageContext.jsx';
import { IDENTITY, anchorTo } from '../../lib/siteIdentity.js';
import { PUBLIC_CONTACT, PUBLIC_SOCIALS } from '../../lib/publicContact.js';

const PROGRAMMES = [
  { key: 'nav.western', target: 'western' },
  { key: 'nav.islamiyya', target: 'islamiyya' },
  { key: 'nav.tahfiz', target: 'tahfiz' },
];

const QUICK = [
  { key: 'nav.about', target: 'about' },
  { key: 'nav.philosophy', target: 'philosophy' },
  { key: 'nav.meals', target: 'feeding' },
  { key: 'nav.calendar', target: 'calendar' },
  { key: 'nav.admissions', target: 'admissions' },
  { key: 'nav.contact', target: 'contact' },
];

/** Four asymmetric editorial columns on Foundation deep. */
export default function Footer() {
  const { t, isRtl } = useLang();

  return (
    <footer className="public-site ed-surface-deep border-t border-[#B08A4A]/40">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Identity */}
          <div className="lg:col-span-4">
            <div className="flex items-start gap-3">
              <span className="ed-crest-frame inline-flex shrink-0">
                <Logo size={52} />
              </span>
              <div>
                <p className={`ed-display text-[19px] text-[#F7F5F0] ${isRtl ? 'ed-ar-display text-[21px]' : ''}`}>
                  {isRtl ? t('identity.nameArabic') : t('identity.name')}
                </p>
                <p className="ed-ar-display mt-1 text-[16px] text-[#A8D8BF]" lang="ar" dir="rtl">
                  {t('identity.nameArabic')}
                </p>
              </div>
            </div>
            <p className="ed-body mt-5 max-w-[36ch] text-[13px] text-[#CAD6D3]">
              {t('footer.mottoEn')}
            </p>
            <p className="ed-body mt-1 text-[12px] text-[#CAD6D3]" dir="ltr">
              {t('footer.mottoHa')}
            </p>
            <p className="ed-ar-display mt-1 text-[19px] text-[#A8D8BF]" lang="ar" dir="rtl">
              {t('identity.mottoArabic')}
            </p>
          </div>

          {/* Programmes */}
          <div className="lg:col-span-3">
            <p className="ed-folio-index ed-eyebrow-dark">{t('meta.footerProgrammes')}</p>
            <ul className="mt-4 border-t border-[#F7F5F0]/20">
              {PROGRAMMES.map((p, i) => (
                <li key={p.target} className="border-b border-[#F7F5F0]/20">
                  <a
                    href={`#${p.target}`}
                    onClick={anchorTo(p.target)}
                    className="ed-ui flex items-center justify-between py-2.5 text-[13px] font-semibold text-[#F7F5F0] transition-colors hover:text-[#9AD1EA]"
                  >
                    <span>{t(p.key)}</span>
                    <span className="ed-numeral text-[11px] text-[#9AD1EA]">0{i + 1}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <p className="ed-folio-index ed-eyebrow-dark">{t('meta.footerQuick')}</p>
            <ul className="mt-4 space-y-2.5">
              {QUICK.map((q) => (
                <li key={q.target}>
                  <a
                    href={`#${q.target}`}
                    onClick={anchorTo(q.target)}
                    className="ed-ui text-[13px] font-semibold text-[#CAD6D3] transition-colors hover:text-[#F7F5F0]"
                  >
                    {t(q.key)}
                  </a>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/apply"
                  className="ed-ui inline-flex items-center gap-1.5 text-[13px] font-bold text-[#F7F5F0] hover:underline"
                >
                  {t('nav.apply')}
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="ed-ui inline-flex items-center gap-1.5 text-[13px] font-bold text-[#9AD1EA] hover:underline"
                >
                  {t('nav.portal')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Address + contact placeholders */}
          <div className="lg:col-span-3">
            <p className="ed-folio-index ed-eyebrow-dark">{t('meta.footerContact')}</p>
            <address className="ed-body mt-4 not-italic text-[13px] text-[#CAD6D3]" dir="ltr">
              {IDENTITY.address.full}
            </address>
            <p className="ed-body mt-3 text-[12.5px] text-[#CAD6D3]" dir="ltr">
              {PUBLIC_CONTACT.email}
            </p>
            <div className="mt-1 space-y-1" dir="ltr">
              {PUBLIC_CONTACT.phoneNumbers.map((phone) => <a key={phone.label} href={phone.href} className="ed-body block text-[12.5px] text-[#CAD6D3] hover:text-[#F7F5F0]">{phone.label}</a>)}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {PUBLIC_SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="ed-ui border border-[#F7F5F0]/25 px-2.5 py-1 text-[10px] font-bold text-[#CAD6D3] transition-colors hover:border-[#9AD1EA] hover:text-[#9AD1EA]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#F7F5F0]/20 pt-5">
          <p className="ed-ui text-[11px] text-[#CAD6D3]">
            © {new Date().getFullYear()} {t('identity.name')}. {t('footer.rights')}
          </p>
          <div className="ed-ui flex items-center gap-5 text-[11px] text-[#CAD6D3]">
            <span>{t('footer.policyPlaceholder')}</span>
            <span>{t('footer.termsPlaceholder')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
