import { useState } from 'react';
import { BookOpen, BookOpenCheck, GraduationCap, School, Sparkles, UsersRound } from 'lucide-react';

const PROGRAMS = [
  { icon: Sparkles, title: 'Nursery', arabic: 'رياض الأطفال', tag: 'Early years', category: 'general', tone: 'school-icon-blue', body: 'A gentle beginning focused on confidence, communication, early numbers and positive habits.' },
  { icon: BookOpen, title: 'Primary', arabic: 'المرحلة الابتدائية', tag: 'Primary 1 – 6', category: 'general', tone: 'school-icon-blue', body: 'Core learning in English, Mathematics, Science and other foundational subjects.' },
  { icon: GraduationCap, title: 'Junior Secondary', arabic: 'المرحلة المتوسطة', tag: 'JSS 1 – 3', category: 'general', tone: 'school-icon-blue', body: 'A broader academic programme that prepares learners for the next stage of education.' },
  { icon: School, title: 'Senior Secondary', arabic: 'المرحلة الثانوية', tag: 'SS 1 – 3', category: 'general', tone: 'school-icon-blue', body: 'Continued secondary education for learners progressing towards their senior school examinations.' },
  { icon: UsersRound, title: 'Islamiyya', arabic: 'الدراسات الإسلامية', tag: 'Islamic studies', category: 'islamic', tone: 'school-icon-green', body: 'Islamic studies and related learning form an important part of the school’s programme.' },
  { icon: BookOpenCheck, title: 'Tahfiz', arabic: 'تحفيظ القرآن', tag: 'Qur’an memorisation', category: 'islamic', tone: 'school-icon-green', body: 'Qur’anic memorisation and Tajweed support learners in their relationship with the Qur’an.' },
];

const TABS = [
  { id: 'all', label: 'All programmes' },
  { id: 'general', label: 'General education' },
  { id: 'islamic', label: 'Islamic learning' },
];

export default function Programs() {
  const [activeTab, setActiveTab] = useState('all');
  const visible = PROGRAMS.filter((program) => activeTab === 'all' || program.category === activeTab);

  return (
    <section id="programs" className="school-section-white scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="school-kicker">Learning pathways</p>
          <h2 className="school-display mt-3 font-display text-3xl font-extrabold sm:text-4xl">A place to grow at every stage.</h2>
          <p className="school-muted mt-4 text-base leading-7">Explore the school’s general education levels and its Islamic learning programmes.</p>
        </div>

        <div className="school-tabs mt-8" role="tablist" aria-label="Filter academic programmes">
          <span className={`school-tabs-indicator school-tabs-indicator-${activeTab}`} aria-hidden="true" />
          {TABS.map((tab) => (
            <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls="programmes-panel" id={`program-tab-${tab.id}`} onClick={() => setActiveTab(tab.id)} className={`school-tab ${activeTab === tab.id ? 'is-active' : ''}`}>{tab.label}</button>
          ))}
        </div>

        <div id="programmes-panel" role="tabpanel" aria-labelledby={`program-tab-${activeTab}`} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ icon: Icon, title, arabic, tag, tone, body }, index) => (
            <article key={title} className="school-card group relative overflow-hidden p-6">
              <div className="absolute right-5 top-5 text-4xl font-black text-[#E5E9EC] transition group-hover:text-[#D8DEE3]">{String(index + 1).padStart(2, '0')}</div>
              <span className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${tone}`}><Icon size={25} strokeWidth={2} /></span>
              <p className={`mt-5 text-[11px] font-extrabold uppercase tracking-[.15em] ${tone.includes('green') ? 'text-[#15803D]' : 'text-[#0284C7]'}`}>{tag}</p>
              <h3 className="mt-2 font-display text-xl font-extrabold text-[#2F353B]">{title}</h3>
              <p className="arabic mt-1 text-base font-semibold text-[#59636D]" lang="ar">{arabic}</p>
              <p className="mt-4 text-sm leading-6 text-[#59636D]">{body}</p>
              <div className={`mt-6 h-1 w-12 rounded-full ${tone.includes('green') ? 'bg-[#16A34A]' : 'bg-[#38BDF8]'} transition-all group-hover:w-20`} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
