import { Link } from 'react-router-dom';
import { ArrowRight, Phone, UserPlus, MapPin } from 'lucide-react';
import SectionHeading from '../common/SectionHeading.jsx';
import { schoolInfo } from '../../data/mockData.js';

export default function AdmissionCallout() {
  return (
    <section className="relative overflow-hidden bg-brand-slate py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/60 to-transparent" />
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="glass-strong overflow-hidden rounded-[28px]">
          <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <SectionHeading
                align="left"
                eyebrow="Admissions and Enquiries"
                title="Take the first step towards your child’s education"
                titleArabic="التسجيل والاستفسار"
                description="Contact the school to ask about available classes, admission requirements, fees and the next steps. The administration can guide you through the process."
              />
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={schoolInfo.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:brightness-110 sm:text-base"
                >
                  <Phone size={17} aria-hidden="true" />
                  Call the school
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-blue/25 bg-white/80 px-6 py-3.5 text-sm font-bold text-brand-blue transition hover:bg-white sm:text-base"
                >
                  <UserPlus size={17} aria-hidden="true" />
                  Portal Login
                </Link>
              </div>
            </div>
            <div className="flex flex-col justify-center gap-4 bg-gradient-to-br from-brand-blue to-brand-sky p-6 sm:p-8 lg:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">School information</p>
              <div className="rounded-xl bg-white/12 p-4 ring-1 ring-white/20">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-100/80">Levels</p>
                <p className="mt-1 text-sm font-bold text-white">Nursery · Primary · JSS 1–3 · SS 1–3</p>
              </div>
              <div className="rounded-xl bg-white/12 p-4 ring-1 ring-white/20">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-100/80">Islamic learning</p>
                <p className="mt-1 text-sm font-bold text-white">Islamiyya · Qur’anic memorisation (Tahfiz)</p>
              </div>
              <div className="rounded-xl bg-white/12 p-4 ring-1 ring-white/20">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-100/80">
                  <MapPin size={14} aria-hidden="true" /> Location
                </p>
                <p className="mt-1 text-sm font-bold text-white">{schoolInfo.address.full}</p>
              </div>
              <p className="text-xs leading-relaxed text-white/70">Please contact the school to confirm current admission availability and requirements.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
