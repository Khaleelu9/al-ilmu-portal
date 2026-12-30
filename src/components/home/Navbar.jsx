import { useEffect, useState } from 'react';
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

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const go = (href) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="school-nav">
        <nav className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => go('#home')} aria-label="Go to homepage" className="min-w-0 text-left">
            <Logo size={44} showText variant="dark" />
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <button type="button" onClick={() => go(link.href)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#3F464E] transition hover:bg-sky-50 hover:text-sky-700">
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <Link to="/login" className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#2F353B] transition hover:border-sky-300 hover:bg-sky-50 sm:inline-flex">
              <LogIn size={16} /> Portal Login
            </Link>
            <button type="button" onClick={() => go('#admissions')} className="hidden rounded-xl bg-[#38BDF8] px-4 py-2.5 text-sm font-extrabold text-[#2F353B] shadow-sm transition hover:bg-sky-600 md:inline-flex">
              Enquire now
            </button>
            <button type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#2F353B] lg:hidden">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full border-b border-slate-200 bg-white px-4 pb-5 pt-3 shadow-xl lg:hidden">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-1">
            {LINKS.map((link) => (
              <button key={link.href} type="button" onClick={() => go(link.href)} className="flex items-center justify-between rounded-xl px-4 py-3 text-left font-semibold text-[#3F464E] hover:bg-sky-50">
                {link.label}<ChevronDown size={15} className="-rotate-90 text-slate-400" />
              </button>
            ))}
            <Link to="/login" className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-bold text-[#2F353B]">
              <LogIn size={17} /> Portal Login
            </Link>
            <button type="button" onClick={() => go('#admissions')} className="rounded-xl bg-[#38BDF8] px-4 py-3 font-extrabold text-[#2F353B]">
              Enquire about admission
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
