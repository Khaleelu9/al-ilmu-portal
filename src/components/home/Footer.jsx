import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

import Logo from '../common/Logo.jsx';
import { IDENTITY, anchorTo } from '../../lib/siteIdentity.js';

/* ===========================================================================
 * EDIT ME — placeholders live here, in one place.
 * Swap these values for the school's real contact details and social handles
 * later; nothing else in the footer needs to change.
 * =========================================================================*/
const CONTACT = {
  email: 'info@alilmuwattaqwa.edu.ng',
  phone: '+234 800 000 0000',
  phoneHref: 'tel:+2348000000000',
  whatsapp: '+234 800 000 0000',
  whatsappHref: 'https://wa.me/2348000000000',
  hours: 'Monday – Friday, 7:30 AM – 3:00 PM',
};

/* Social links — `#` placeholders until the real handles are supplied.
   Each entry carries its own hover glow (sky blue / green). */
const SOCIALS = [
  {
    label: 'Facebook',
    href: '#',
    glow: 'hover:border-sky-400 hover:bg-sky-500/20 hover:text-sky-300 hover:shadow-[0_0_18px_rgba(14,165,233,0.45)]',
    path: 'M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z',
  },
  {
    label: 'Instagram',
    href: '#',
    glow: 'hover:border-green-400 hover:bg-green-500/20 hover:text-green-300 hover:shadow-[0_0_18px_rgba(22,163,74,0.45)]',
    path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z',
  },
  {
    label: 'WhatsApp',
    href: CONTACT.whatsappHref,
    glow: 'hover:border-green-400 hover:bg-green-500/20 hover:text-green-300 hover:shadow-[0_0_18px_rgba(22,163,74,0.45)]',
    path: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z',
  },
  {
    label: 'YouTube',
    href: '#',
    glow: 'hover:border-red-400 hover:bg-red-500/20 hover:text-red-300 hover:shadow-[0_0_18px_rgba(239,68,68,0.45)]',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
  {
    label: 'X (Twitter)',
    href: '#',
    glow: 'hover:border-sky-400 hover:bg-sky-500/20 hover:text-sky-300 hover:shadow-[0_0_18px_rgba(14,165,233,0.45)]',
    path: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  },
];

const QUICK_LINKS = [
  { label: 'Home', target: '#home' },
  { label: 'About Us', target: '#about' },
  { label: 'Academics', target: '#academics' },
  { label: 'Academic Calendar', target: '#calendar' },
  { label: 'Gallery', target: '#gallery' },
  { label: 'Admissions', target: '#admissions' },
  { label: 'Contact', target: '#contact' },
];

const SECTION_LINKS = [
  { label: 'Nursery', target: '#academics' },
  { label: 'Primary', target: '#academics' },
  { label: 'Junior Secondary (JSS 1 – 3)', target: '#academics' },
  { label: 'Tahfiz', target: '#academics' },
];

/**
 * Standard multi-column school footer — Dark Ash (#272D35), crisp white text.
 * Column 1 identity + socials · 2 quick links · 3 academic sections ·
 * 4 contact information · bottom copyright bar.
 */
export default function Footer() {
  return (
    <footer id="contact" className="scroll-mt-24 bg-[#272D35] text-white">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1 — identity & social media */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Logo size={52} />
              <div className="min-w-0">
                <p className="font-display text-[15px] font-extrabold leading-tight text-white">
                  {IDENTITY.name}
                </p>
                <p className="arabic mt-0.5 text-sm text-slate-300" lang="ar">
                  {IDENTITY.nameArabic}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-sm text-sm italic leading-relaxed text-slate-300">
              “{IDENTITY.motto.en}”
            </p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-300">
              {IDENTITY.motto.ha}
            </p>

            <ul className="mt-5 flex flex-wrap gap-2.5" aria-label="Social media">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    aria-label={s.label}
                    onClick={(e) => {
                      if (s.href === '#') e.preventDefault();
                    }}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:-translate-y-0.5 ${s.glow}`}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4.5 w-4.5" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2 — quick links */}
          <nav aria-label="Footer quick links" className="lg:col-span-2">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-400">
              Quick Links
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.target}
                    onClick={anchorTo(l.target.slice(1))}
                    className="text-sm font-medium text-slate-300 transition hover:text-white hover:underline"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/login"
                  className="text-sm font-bold text-sky-400 transition hover:text-white hover:underline"
                >
                  Portal Login →
                </Link>
              </li>
            </ul>
          </nav>

          {/* Column 3 — academic sections */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-400">
              Academic Sections
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-slate-300">
              {SECTION_LINKS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.target}
                    onClick={anchorTo(s.target.slice(1))}
                    className="font-medium transition hover:text-white hover:underline"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <span className="font-medium">Islamiyya</span>
                <span className="mt-1.5 flex flex-wrap gap-2">
                  <span
                    className="arabic rounded-full bg-green-500/15 px-2.5 py-1 text-[12px] font-bold text-green-300 ring-1 ring-green-400/30"
                    lang="ar"
                    dir="rtl"
                  >
                    القسم الابتدائي
                  </span>
                  <span
                    className="arabic rounded-full bg-green-500/15 px-2.5 py-1 text-[12px] font-bold text-green-300 ring-1 ring-green-400/30"
                    lang="ar"
                    dir="rtl"
                  >
                    القسم المتوسط
                  </span>
                </span>
              </li>
            </ul>
          </div>

          {/* Column 4 — contact information (edit the CONTACT object above) */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-400">
              Contact Information
            </h2>
            <ul className="mt-4 flex flex-col gap-3.5 text-sm text-slate-300">
              <li className="flex gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-sky-400" aria-hidden="true" />
                <span className="leading-relaxed">
                  {IDENTITY.address.line1},<br />
                  {IDENTITY.address.area},<br />
                  {IDENTITY.address.city}
                </span>
              </li>
              <li className="flex gap-3">
                <Mail size={17} className="mt-0.5 shrink-0 text-sky-400" aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`} className="font-medium transition hover:text-white hover:underline">
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-sky-400" aria-hidden="true" />
                <a href={CONTACT.phoneHref} className="font-medium transition hover:text-white hover:underline">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <MessageCircle size={17} className="mt-0.5 shrink-0 text-green-400" aria-hidden="true" />
                <span className="font-medium">
                  WhatsApp: <a href={CONTACT.whatsappHref} className="transition hover:text-white hover:underline">{CONTACT.whatsapp}</a>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock size={17} className="mt-0.5 shrink-0 text-sky-400" aria-hidden="true" />
                <span>
                  Office Hours
                  <br />
                  <span className="font-medium text-white">{CONTACT.hours}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-700/80 pt-6 text-center text-xs text-slate-300 sm:flex-row sm:text-left">
          <p>© 2026 {IDENTITY.name}. All rights reserved.</p>
          <p className="flex items-center gap-3">
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="transition hover:text-white hover:underline"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true" className="text-slate-500">
              |
            </span>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="transition hover:text-white hover:underline"
            >
              Terms
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
