import { Link } from 'react-router-dom';
import { BookOpen, CalendarCheck, GraduationCap, MapPin, Phone } from 'lucide-react';
import { schoolInfo } from '../../data/mockData.js';
import Logo from '../common/Logo.jsx';

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About & Legacy', href: '#about' },
  { label: 'Programs', href: '#programs' },
  { label: 'Weekly Schedule', href: '#schedule' },
  { label: 'Feeding & Meals', href: '#feeding' },
  { label: 'Gallery', href: '#gallery' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="relative overflow-hidden bg-brand-blue-dark text-white">
      <div className="pointer-events-none absolute inset-0 texture-dots opacity-40" />
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand-sky/25 blur-3xl" />

      <div className="relative mx-auto max-w-[1400px] px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Identity */}
          <div className="lg:col-span-5">
            <Logo size={56} showText variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              {schoolInfo.tagline}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <MottoChip lang="EN" text={schoolInfo.motto.en} />
              <MottoChip lang="HA" text={schoolInfo.motto.ha} />
            </div>
            <p className="arabic mt-2 inline-block rounded-lg bg-white/10 px-3 py-1.5 text-sm text-sky-100 ring-1 ring-white/20" lang="ar">
              {schoolInfo.motto.ar}
            </p>
          </div>

          {/* Quick links */}
          <nav className="lg:col-span-3" aria-label="Footer">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold">
              Quick Links
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-sm text-white/72 transition hover:text-white hover:underline"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/login" className="text-sm font-semibold text-brand-gold hover:underline">
                  Portal Login →
                </Link>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold">
              Contact & Location
            </h3>

            <ul className="mt-4 flex flex-col gap-3.5 text-sm text-white/78">
              <li className="flex gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-brand-sky-light" aria-hidden="true" />
                <span className="leading-relaxed">
                  {schoolInfo.address.street}
                  <br />
                  {schoolInfo.address.area}
                  <br />
                  {schoolInfo.address.city}
                </span>
              </li>
              <li className="flex gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-brand-sky-light" aria-hidden="true" />
                <a href={schoolInfo.phoneHref} className="font-semibold text-white hover:underline">
                  {schoolInfo.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <GraduationCap size={17} className="mt-0.5 shrink-0 text-brand-sky-light" aria-hidden="true" />
                <span>Nursery · Primary · JSS 1 – JSS 3 (no Senior Secondary)</span>
              </li>
              <li className="flex gap-3">
                <CalendarCheck size={17} className="mt-0.5 shrink-0 text-brand-sky-light" aria-hidden="true" />
                <span>Mon–Fri Western · Thu + Tahfiz · Sat–Sun Islamiyya &amp; Tahfiz</span>
              </li>
              <li className="flex gap-3">
                <BookOpen size={17} className="mt-0.5 shrink-0 text-brand-sky-light" aria-hidden="true" />
                <span>Two cooked meals daily — meal plan optional</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-center text-xs text-white/55 sm:flex-row sm:text-left">
          <p>
            © {year} {schoolInfo.name}. All rights reserved.
          </p>
          <p className="arabic" lang="ar">
            {schoolInfo.nameArabic}
          </p>
        </div>
      </div>
    </footer>
  );
}

function MottoChip({ lang, text }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/85 ring-1 ring-white/20">
      <span className="text-brand-gold">{lang}</span>
      {text}
    </span>
  );
}
