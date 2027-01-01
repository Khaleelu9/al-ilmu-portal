import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogIn, Menu, X } from 'lucide-react';

import Logo from '../common/Logo.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import { LANGUAGES } from '../../i18n/dictionaries.js';
import { useLang } from '../../context/LanguageContext.jsx';
import { IDENTITY, anchorTo } from '../../lib/siteIdentity.js';

const MAIN_LINKS = [
  { key: 'nav.about', target: 'about', num: '01' },
  { key: 'nav.philosophy', target: 'philosophy', num: '02' },
  { key: 'nav.meals', target: 'feeding', num: '07' },
  { key: 'nav.calendar', target: 'calendar', num: '09' },
  { key: 'nav.admissions', target: 'admissions', num: '10' },
  { key: 'nav.contact', target: 'contact', num: '12' },
];

const PROGRAMME_LINKS = [
  { key: 'nav.western', target: 'western', num: 'A' },
  { key: 'nav.islamiyya', target: 'islamiyya', num: 'B' },
  { key: 'nav.tahfiz', target: 'tahfiz', num: 'C' },
];

function LanguageSwitch({ compact = false }) {
  const { lang, setLang, t } = useLang();
  return (
    <div
      role="group"
      aria-label={t('meta.langNav')}
      className="ed-ui inline-flex items-center rounded-full border border-[#DED9CE] bg-white p-0.5"
    >
      {LANGUAGES.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-pressed={active}
            lang={item.code === 'ar' ? 'ar' : undefined}
            title={item.name}
            className={`inline-flex min-h-[30px] items-center justify-center rounded-full px-2.5 text-[11px] font-bold leading-none transition-colors ${
              active
                ? 'bg-[#162B32] text-[#F7F5F0]'
                : 'text-[#485561] hover:text-[#0B6E99]'
            } ${compact ? 'min-w-[32px]' : 'min-w-[36px]'}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export default function Navbar() {
  const { t, isRtl } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const [progOpen, setProgOpen] = useState(false);
  const progRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setProgOpen(false);
  }, [location]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !progOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setProgOpen(false);
      }
    };
    const onDown = (e) => {
      if (progOpen && progRef.current && !progRef.current.contains(e.target)) setProgOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [menuOpen, progOpen]);

  const jump = (target) => {
    setMenuOpen(false);
    setProgOpen(false);
  };

  return (
    <header className="public-site sticky top-0 z-50 border-b border-[#DED9CE]">
      {/* Utility strip: Arabic name + verified location + language switch */}
      <div className="border-b border-[#DED9CE] bg-[#F7F5F0]">
        <div className="mx-auto flex h-10 max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
          <p className="ed-ar-display truncate text-[13px] text-[#17212B]" lang="ar" dir="rtl">
            {IDENTITY.nameArabic}
          </p>
          <div className="hidden items-center gap-4 md:flex">
            <span className="ed-ui text-[11px] font-medium text-[#485561]" dir="ltr">
              {t('identity.addressArea')} · {t('identity.session')}
            </span>
            <LanguageSwitch />
          </div>
          <div className="md:hidden">
            <LanguageSwitch compact />
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="bg-[#FFFFFF]">
        <nav
          aria-label={t('meta.primaryNav')}
          className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8 lg:h-[76px] lg:px-12"
        >
          <a
            href="#home"
            onClick={(e) => {
              anchorTo('home')(e);
              jump();
            }}
            className="flex min-w-0 items-center gap-2"
          >
            <span className="ed-crest-frame inline-flex shrink-0">
              <Logo size={44} />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className={`ed-display text-[16px] sm:text-[19px] ${isRtl ? 'ed-ar-display text-[18px] sm:text-[19px]' : ''}`}>
                <span className="sm:hidden">{isRtl ? t('identity.nameArabic') : IDENTITY.nameShort}</span>
                <span className="hidden sm:inline">{isRtl ? t('identity.nameArabic') : t('identity.name')}</span>
              </span>
              <span className={`ed-ui hidden truncate font-semibold uppercase text-[#485561] sm:block ${isRtl ? 'text-[9px] tracking-[0.05em]' : 'text-[10px] tracking-[0.14em]'}`}>
                {isRtl ? t('identity.name') : t('identity.nameArabic')}
              </span>
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {MAIN_LINKS.slice(0, 2).map((link) => (
              <li key={link.target}>
                <a
                  href={`#${link.target}`}
                  onClick={(e) => {
                    anchorTo(link.target)(e);
                    jump();
                  }}
                  className="ed-ui ed-link px-3 py-2 text-[13px] font-semibold text-[#17212B] transition-colors hover:text-[#0B6E99]"
                >
                  {t(link.key)}
                </a>
              </li>
            ))}

            {/* Programmes dropdown */}
            <li className="relative" ref={progRef}>
              <button
                type="button"
                onClick={() => setProgOpen((v) => !v)}
                aria-expanded={progOpen}
                aria-haspopup="true"
                className="ed-ui inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-[#0B6E99] transition-colors hover:text-[#162B32]"
              >
                {t('nav.programmes')}
                <ChevronDown size={14} className={progOpen ? 'rotate-180 transition-transform' : 'transition-transform'} aria-hidden="true" />
              </button>
              {progOpen && (
                <div className="absolute inset-inline-start-0 top-full z-50 mt-1 w-64 border border-[#DED9CE] bg-[#FFFFFF] py-1 shadow-[0_14px_30px_-18px_rgba(23,33,43,0.35)]">
                  <p className="ed-folio-index px-4 py-2">{t('meta.programmeNav')}</p>
                  {PROGRAMME_LINKS.map((item) => (
                    <a
                      key={item.target}
                      href={`#${item.target}`}
                      onClick={(e) => {
                        anchorTo(item.target)(e);
                        jump();
                      }}
                      className="ed-ui flex items-center justify-between gap-3 px-4 py-2.5 text-[13px] font-semibold text-[#17212B] transition-colors hover:bg-[#E8F3F8] hover:text-[#0B6E99]"
                    >
                      <span>{t(item.key)}</span>
                      <span className="ed-numeral text-[12px] text-[#0B6E99]">{item.num}</span>
                    </a>
                  ))}
                </div>
              )}
            </li>

            {MAIN_LINKS.slice(2).map((link) => (
              <li key={link.target}>
                <a
                  href={`#${link.target}`}
                  onClick={(e) => {
                    anchorTo(link.target)(e);
                    jump();
                  }}
                  className="ed-ui ed-link px-3 py-2 text-[13px] font-semibold text-[#17212B] transition-colors hover:text-[#0B6E99]"
                >
                  {t(link.key)}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle compact className="h-8 w-8 shrink-0 rounded-lg" />
            <Link
              to="/apply"
              className="ed-ui inline-flex shrink-0 items-center justify-center bg-[#0B6E99] px-2 py-2 text-[10px] font-bold text-[#F7F5F0] transition-colors hover:bg-[#162B32] sm:px-3 sm:text-[11px]"
            >
              {t('nav.apply')}
            </Link>
            <Link
              to="/login"
              className="ed-ui inline-flex shrink-0 items-center justify-center gap-1 border border-[#162B32] px-2 py-2 text-[10px] font-bold text-[#162B32] transition-colors hover:bg-[#162B32] hover:text-[#F7F5F0] sm:gap-2 sm:px-3 sm:text-[11px]"
            >
              <LogIn size={12} aria-hidden="true" />
              {t('nav.portal')}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? t('meta.closeMenu') : t('meta.openMenu')}
              aria-expanded={menuOpen}
              className="ed-ui inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#DED9CE] text-[#17212B] transition-colors hover:border-[#0B6E99] hover:text-[#0B6E99] lg:hidden"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile drawer — full editorial sheet */}
      {menuOpen && (
        <div className="border-t border-[#DED9CE] bg-[#FFFFFF] lg:hidden">
          <nav aria-label={t('meta.primaryNav')} className="mx-auto max-w-[1200px] px-5 py-5 sm:px-8">
            <p className="ed-folio-index mb-2">{t('nav.exploreProgrammes')}</p>
            <ul className="border-b border-[#DED9CE] pb-3">
              {PROGRAMME_LINKS.map((item) => (
                <li key={item.target}>
                  <a
                    href={`#${item.target}`}
                    onClick={(e) => {
                      anchorTo(item.target)(e);
                      jump();
                    }}
                    className="ed-ui flex items-center justify-between py-2.5 text-[15px] font-semibold text-[#0B6E99]"
                  >
                    <span>{t(item.key)}</span>
                    <span className="ed-numeral text-[12px]">{item.num}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul className="pt-2">
              {MAIN_LINKS.map((link) => (
                <li key={link.target}>
                  <a
                    href={`#${link.target}`}
                    onClick={(e) => {
                      anchorTo(link.target)(e);
                      jump();
                    }}
                    className="ed-ui flex items-center justify-between py-3 text-[15px] font-semibold text-[#17212B]"
                  >
                    <span>{t(link.key)}</span>
                    <span className="ed-numeral text-[12px] text-[#485561]">{link.num}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2">
              <Link
                to="/apply"
                onClick={() => setMenuOpen(false)}
                className="ed-ui inline-flex w-full items-center justify-center gap-2 bg-[#0B6E99] px-5 py-3 text-sm font-bold text-[#F7F5F0]"
              >
                {t('nav.apply')}
              </Link>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="ed-ui inline-flex w-full items-center justify-center gap-2 border border-[#162B32] px-5 py-3 text-sm font-bold text-[#162B32]"
              >
                <LogIn size={15} aria-hidden="true" />
                {t('nav.portal')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
