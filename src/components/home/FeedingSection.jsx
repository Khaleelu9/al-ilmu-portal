import { Home, Info, Utensils } from 'lucide-react';

export default function FeedingSection() {
  return (
    <section id="feeding" className="school-section scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="school-kicker">Student care</p>
          <h2 className="school-display mt-3 font-display text-3xl font-extrabold sm:text-4xl">Food arrangements, discussed openly.</h2>
          <p className="school-muted mt-4 text-base leading-7">Parents should understand the available meal arrangements before enrolment. Speak with the school about current options and any related costs.</p>
        </div>
        <div className="mx-auto mt-9 grid max-w-4xl gap-5 sm:grid-cols-2">
          <article className="school-card p-6 sm:p-7">
            <span className="school-icon-green flex h-14 w-14 items-center justify-center rounded-2xl"><Utensils size={24} /></span>
            <h3 className="mt-5 font-display text-xl font-extrabold text-[#2F353B]">School meal arrangements</h3>
            <p className="mt-3 text-sm leading-7 text-[#59636D]">Ask the administration whether a school meal option is currently available, what it includes and its cost.</p>
          </article>
          <article className="school-card p-6 sm:p-7">
            <span className="school-icon-blue flex h-14 w-14 items-center justify-center rounded-2xl"><Home size={24} /></span>
            <h3 className="mt-5 font-display text-xl font-extrabold text-[#2F353B]">Food from home</h3>
            <p className="mt-3 text-sm leading-7 text-[#59636D]">If you prefer to send food with your child, confirm the school’s current arrangements with the administration.</p>
          </article>
        </div>
        <p className="mx-auto mt-6 flex max-w-3xl items-start gap-2 text-xs leading-6 text-[#59636D]"><Info size={15} className="mt-0.5 shrink-0 text-sky-600" />Meal availability, arrangements and prices should be confirmed directly with the school.</p>
      </div>
    </section>
  );
}
