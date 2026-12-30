import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogIn } from 'lucide-react';

import Logo from '../common/Logo.jsx';
import { IDENTITY, anchorTo } from '../../lib/siteIdentity.js';

/**
 * Sticky frosted-glass navbar for the public homepage.
 *
 * - Left  : school logo + "Al-Ilmu Wat-Taqwa" / "Islamic Foundation"
 * - Center: Home · About · Academics · Calendar · Admissions · Contact
 * - Right : green Apply + sky-blue Portal Login (white text on both)
 *
 * There is deliberately NO AR/EN language toggle and no theme toggle here —
 * the public homepage is a fixed, high-contrast light design.
 */
const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Academics', href: '#academics' },
  { label: 'Calendar', href: '#calendar' },
  { label: 'Admissions', href: '#admissions' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8"
      >
        {/* Brand block */}
        <a
          href="#home"
          onClick={anchorTo('home')}
          className="flex min-w-0 items-center gap-3 whitespace-nowrap"
        >
          <Logo size={42} />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="font-display text-[15px] font-extrabold text-[#1F2937] sm:text-[17px]">
              {IDENTITY.nameShort}
            </span>
            <span className="text-[11px] font-medium tracking-wide text-[#4B5563] sm:text-xs">
              Islamic Foundation
            </span>
          </span>
        </a>

        {/* Center links (desktop) */}
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={anchorTo(link.href.slice(1))}
                className="relative rounded-lg px-3 py-2 text-[13.5px] font-semibold text-[#374151] transition-colors after:absolute after:-bottom-0.5 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:rounded-full after:bg-sky-600 after:transition-all after:duration-200 hover:text-sky-700 hover:after:w-3/4 focus-visible:text-sky-700"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Action buttons (desktop / tablet) */}
        <div className="hidden items-center gap-2.5 sm:flex">
          <a
            href="#admissions"
            onClick={anchorTo('admissions')}
            className="inline-flex items-center rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-green-800 hover:shadow-md"
          >
            Apply
          </a>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-sky-700 hover:shadow-md"
          >
            <LogIn size={16} strokeWidth={2.5} aria-hidden="true" />
            Portal Login
          </Link>
        </div>

        {/* Hamburger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#1F2937] transition hover:border-sky-300 hover:text-sky-700 lg:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="animate-menu-in border-t border-slate-200/80 bg-white/98 backdrop-blur-md lg:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => {
                    anchorTo(link.href.slice(1))(e);
                    close();
                  }}
                  className="block rounded-xl px-4 py-3 text-[15px] font-semibold text-[#374151] transition hover:bg-sky-50 hover:text-sky-700"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-3 flex flex-col gap-2.5 border-t border-slate-200/80 pt-4 sm:flex-row">
              <a
                href="#admissions"
                onClick={(e) => {
                  anchorTo('admissions')(e);
                  close();
                }}
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800"
              >
                Apply
              </a>
              <Link
                to="/login"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-700"
              >
                <LogIn size={16} strokeWidth={2.5} aria-hidden="true" />
                Portal Login
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
