import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogIn, ChevronDown } from 'lucide-react';
import Logo from '../common/Logo.jsx';

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Programs', href: '#programs' },
  { label: 'Learning', href: '#schedule' },
  { label: 'Calendar', href: '#calendar' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuButton = useRef(null);
  const firstLink = useRef(null);

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) firstLink.current?.focus();
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const go = (href) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="school-nav">
        <nav className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <button type="button" onClick={() => go('#home')} aria-label="Go to homepage" className="min-w-0 text-left">
            <Logo size={44} showText variant="dark" />
          </button>
          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <button type="button" onClick={() => go(link.href)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#3F464E] transition hover:bg-sky-50 hover:text-sky-700">{link.label}</button>
              </li>
            ))}
          </ul>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/login" className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#2F353B] transition hover:border-sky-300 hover:bg-sky-50 sm:inline-flex"><LogIn size={16} /> Portal Login</Link>
            <button type="button" onClick={() => go('#admissions')} className="hidden rounded-xl bg-[#38BDF8] px-4 py-2.5 text-sm font-extrabold text-[#2F353B] shadow-sm transition hover:bg-sky-600 md:inline-flex">Enquire now</button>
            <button ref={menuButton} type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-navigation" className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#2F353B] lg:hidden">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </div>

      <div className={`fixed inset-0 top-[72px] z-40 bg-[#2F353B]/35 transition-opacity duration-200 lg:hidden ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <div id="mobile-navigation" aria-hidden={!open} className={`absolute left-0 right-0 top-full z-50 origin-top border-b border-[#D8DEE3] bg-white px-4 pb-5 pt-3 shadow-xl transition-[opacity,transform,visibility] duration-200 ease-out lg:hidden ${open ? 'visible translate-y-0 scale-y-100 opacity-100' : 'invisible -translate-y-2 scale-y-[.98] opacity-0'}`}>
        <div className="mx-auto flex max-w-[1400px] flex-col gap-1">
          {LINKS.map((link, index) => (
            <button ref={index === 0 ? firstLink : null} key={link.href} type="button" tabIndex={open ? 0 : -1} onClick={() => go(link.href)} className="flex items-center justify-between rounded-xl px-4 py-3 text-left font-semibold text-[#3F464E] hover:bg-sky-50">
              {link.label}<ChevronDown size={15} className="-rotate-90 text-slate-400" />
            </button>
          ))}
          <Link to="/login" tabIndex={open ? 0 : -1} className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-bold text-[#2F353B]"><LogIn size={17} /> Portal Login</Link>
          <button type="button" tabIndex={open ? 0 : -1} onClick={() => go('#admissions')} className="rounded-xl bg-[#38BDF8] px-4 py-3 font-extrabold text-[#2F353B]">Enquire about admission</button>
        </div>
      </div>
    </header>
  );
}
