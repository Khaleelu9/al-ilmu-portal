import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Phone, UserRoundCheck } from 'lucide-react';
import { schoolInfo } from '../../data/mockData.js';

const STEPS = [
  'Contact the school and tell the administration which class you are interested in.',
  'Confirm current availability, admission requirements and fees.',
  'Follow the school’s guidance on the next steps and any required visit or documents.',
];

export default function AdmissionCallout() {
  return (
    <section id="admissions" className="school-section scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#2F353B] text-white shadow-xl">
          <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-green-500/15 blur-3xl" />
          <div className="relative grid gap-10 p-6 sm:p-9 lg:grid-cols-[1.05fr_.95fr] lg:p-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-sky-300">Admissions and enquiries</p>
              <h2 className="mt-4 max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">Start a conversation about your child’s education.</h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-200">Speak directly with the school to learn about class availability, requirements, fees and the admission process.</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a href={schoolInfo.phoneHref} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#38BDF8] px-5 py-3.5 text-sm font-extrabold text-[#2F353B] transition hover:bg-sky-600"><Phone size={17} /> Call {schoolInfo.phone} <ArrowRight size={16} /></a>
                <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-extrabold text-white backdrop-blur transition hover:bg-white/15"><UserRoundCheck size={17} /> Portal Login</Link>
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-white/15 bg-white/[.07] p-5 backdrop-blur-sm sm:p-6">
              <h3 className="font-display text-lg font-extrabold">What happens next?</h3>
              <ol className="mt-5 flex flex-col gap-4">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-extrabold text-emerald-200 ring-1 ring-emerald-300/30">{index + 1}</span>
                    <span className="pt-1 text-sm leading-6 text-slate-200">{step}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="flex items-start gap-2 text-sm font-semibold text-white"><MapPin size={17} className="mt-0.5 shrink-0 text-sky-300" />{schoolInfo.address.full}</p>
                <p className="mt-3 flex items-center gap-2 text-xs text-slate-300"><CheckCircle2 size={15} className="text-emerald-300" />Admission availability must be confirmed with the school.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
