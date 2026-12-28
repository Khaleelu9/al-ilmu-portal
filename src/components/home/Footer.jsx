import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Phone } from 'lucide-react';
import { schoolInfo } from '../../data/mockData.js';
import Logo from '../common/Logo.jsx';

const QUICK_LINKS = [
  { label: 'About the foundation', href: '#about' },
  { label: 'Academic programmes', href: '#programs' },
  { label: 'Learning approach', href: '#schedule' },
  { label: 'Academic calendar', href: '#calendar' },
  { label: 'Student care', href: '#feeding' },
  { label: 'Admissions', href: '#admissions' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="relative overflow-hidden bg-[#252B31] text-white">
      <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="relative mx-auto max-w-[1400px] px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_.8fr_1fr]">
          <div>
            <Logo size={56} showText variant="light" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">{schoolInfo.tagline}</p>
            <p className="arabic mt-4 inline-block rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-lg text-emerald-200" lang="ar">{schoolInfo.motto.ar}</p>
            <p className="mt-2 text-sm font-semibold text-slate-300">{schoolInfo.motto.en}</p>
          </div>
          <nav aria-label="Footer navigation">
            <h3 className="text-xs font-extrabold uppercase tracking-[.18em] text-sky-300">Explore</h3>
            <ul className="mt-5 flex flex-col gap-3">
              {QUICK_LINKS.map((item) => <li key={item.href}><a href={item.href} className="text-sm font-medium text-slate-300 transition hover:text-white">{item.label}</a></li>)}
              <li><Link to="/login" className="text-sm font-extrabold text-emerald-300 hover:text-emerald-200">Portal Login</Link></li>
            </ul>
          </nav>
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[.18em] text-sky-300">Contact the school</h3>
            <ul className="mt-5 flex flex-col gap-4 text-sm text-slate-300">
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-sky-300" /><span className="leading-6">{schoolInfo.address.street}<br />{schoolInfo.address.area}<br />{schoolInfo.address.city}</span></li>
              <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-sky-300" /><a href={schoolInfo.phoneHref} className="font-bold text-white hover:underline">{schoolInfo.phone}</a></li>
              <li className="flex gap-3"><BookOpen size={18} className="mt-0.5 shrink-0 text-emerald-300" /><span>Nursery, Primary, Secondary, Islamiyya and Tahfiz</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
          <p>© {year} {schoolInfo.name}. All rights reserved.</p>
          <p className="arabic text-sm text-slate-300" lang="ar">{schoolInfo.nameArabic}</p>
        </div>
      </div>
    </footer>
  );
}
