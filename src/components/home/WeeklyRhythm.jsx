import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

const DAYS = [
  {
    day: 'rhythm.mon',
    blocks: [{ kind: 'western', text: 'rhythm.fullWestern' }],
  },
  {
    day: 'rhythm.tue',
    blocks: [{ kind: 'western', text: 'rhythm.fullWestern' }],
  },
  {
    day: 'rhythm.wed',
    blocks: [{ kind: 'western', text: 'rhythm.fullWestern' }],
  },
  {
    day: 'rhythm.thu',
    blocks: [{ kind: 'western', text: 'rhythm.westernMorning' }, { kind: 'tahfiz', text: 'rhythm.thenTahfiz' }],
  },
  {
    day: 'rhythm.fri',
    blocks: [{ kind: 'western', text: 'rhythm.westernOnly' }],
  },
  {
    day: 'rhythm.sat',
    blocks: [{ kind: 'tahfiz', text: 'rhythm.tahfizOpens' }, { kind: 'islamiyya', text: 'rhythm.islamiyyaOnly' }],
  },
  {
    day: 'rhythm.sun',
    blocks: [{ kind: 'tahfiz', text: 'rhythm.tahfizOpens' }, { kind: 'islamiyya', text: 'rhythm.islamiyyaOnly' }],
  },
];

const KIND_STYLE = {
  western: { border: 'border-[#0B6E99]', bg: 'bg-[#E8F3F8]', text: 'text-[#0B6E99]' },
  tahfiz: { border: 'border-[#1E6B4F]', bg: 'bg-[#E7F2EC]', text: 'text-[#1E6B4F]' },
  islamiyya: { border: 'border-[#103A34]', bg: 'bg-[#F7F5F0]', text: 'text-[#103A34]' },
};

/**
 * Section 06 — The weekly rhythm as a ruled 7-day ledger.
 * Verified pattern from mockData.js; mobile becomes a vertical ruled list,
 * desktop a 12-column ledger without horizontal scrolling.
 */
export default function WeeklyRhythm() {
  const { t } = useLang();

  return (
    <section id="rhythm" className="ed-surface-parchment scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('rhythm.index')} title={t('rhythm.title')} lead={t('rhythm.lead')} />

        {/* Legend */}
        <div className="ed-ui mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-bold uppercase tracking-[0.12em]">
          <span className="flex items-center gap-2 text-[#0B6E99]"><span className="h-2.5 w-2.5 bg-[#0B6E99]" />{t('rhythm.western')}</span>
          <span className="flex items-center gap-2 text-[#1E6B4F]"><span className="h-2.5 w-2.5 bg-[#1E6B4F]" />{t('rhythm.tahfiz')}</span>
          <span className="flex items-center gap-2 text-[#103A34]"><span className="h-2.5 w-2.5 border border-[#103A34] bg-[#F7F5F0]" />{t('rhythm.islamiyya')}</span>
        </div>

        <Reveal className="mt-6 border-t border-[#DED9CE]">
          {DAYS.map((d) => (
            <div key={d.day} className="border-b border-[#DED9CE] py-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-4">
              <div className="mb-2.5 flex items-center gap-3 lg:col-span-2 lg:mb-0 lg:pt-1">
                <span className="ed-numeral text-[12px] text-[#B08A4A] lg:hidden" aria-hidden="true">·</span>
                <span className="ed-ui text-[13px] font-bold text-[#17212B]">{t(d.day)}</span>
              </div>
              <div className="flex flex-wrap gap-2 ps-6 lg:col-span-10 lg:ps-0">
                {d.blocks.map((b, i) => {
                  const s = KIND_STYLE[b.kind];
                  return (
                    <div
                      key={`${d.day}-${i}`}
                      className={`flex items-center border-s-2 px-3 py-2 ${s.border} ${s.bg}`}
                    >
                      <span className={`ed-ui text-[12px] font-semibold ${s.text}`}>{t(b.text)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </Reveal>

        <p className="ed-ui mt-5 text-[12px] text-[#485561]">{t('rhythm.note')}</p>
      </div>
    </section>
  );
}
