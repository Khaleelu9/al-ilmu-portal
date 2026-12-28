import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, LogIn } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import { schoolInfo } from '../../data/mockData.js';

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About & Legacy', href: '#about' },
  { label: 'Programs', href: '#programs' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'Feeding', href: '#feeding' },
  { label: 'Contact', href: '#contact' },
];

/**
 * Sticky glass navbar. Transparent over the hero, frosted once the page
 * scrolls, with a full-screen mobile sheet.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile sheet whenever the route changes.
  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const go = (href) => {
    // The navbar only renders on the landing page, so the section is always
    // present — smooth-scroll to it. (Never touch window.location.hash here:
    // the router owns the hash, so writing to it would hijack navigation.)
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="sticky top-0 z-50">
      <div
        className={`transition-all duration-300 ${
          scrolled ? 'glass-dark shadow-[0_10px_30px_-16px_rgba(6,30,52,0.8)]' : 'bg-transparent'
        }`}
      >
        <nav className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              go('#home');
            }}
            className="min-w-0"
          >
            <Logo size={42} showText variant="light" />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <button
                  type="button"
                  onClick={() => go(link.href)}
                  className="rounded-lg px-3 py-2 text-[13.5px] font-semibold text-white/85 transition hover:bg-white/15 hover:text-white"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle compact variant="onDark" className="shrink-0" />

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-gold to-amber-500 px-3.5 py-2.5 text-[13px] font-bold text-brand-blue-dark shadow-[0_10px_24px_-12px_rgba(234,179,8,0.9)] transition hover:brightness-105 sm:px-4 sm:text-sm"
            >
              <LogIn size={16} strokeWidth={2.5} aria-hidden="true" />
              Portal Login
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25 lg:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile sheet */}
      {open && (
        <div className="glass-dark border-t border-white/15 lg:hidden">
          <ul className="mx-auto flex max-w-[1400px] flex-col gap-1 px-4 py-4 sm:px-6">
            {LINKS.map((link) => (
              <li key={link.href}>
                <button
                  type="button"
                  onClick={() => go(link.href)}
                  className="w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-white/90 transition hover:bg-white/15"
                >
                  {link.label}
                </button>
              </li>
            ))}
            <li className="mt-2 border-t border-white/15 pt-3">
              <p className="px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">
                {schoolInfo.badgeName}
              </p>
              <p className="arabic px-4 pt-1 text-sm text-white/75" lang="ar">
                {schoolInfo.nameArabic}
              </p>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
