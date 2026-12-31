import { useRef, useState } from 'react';

import { useLang } from '../../context/LanguageContext.jsx';
import { anchorTo } from '../../lib/siteIdentity.js';
import { FolioHeading, ForwardArrow, Reveal } from './EditorialBits.jsx';

const STAGES = [
  { id: 'nursery', tab: 'west.tabNursery', num: '01', title: 'west.nurseryTitle', body: 'west.nurseryBody', tag: 'west.nurseryTag', theme: 'nursery' },
  { id: 'primary', tab: 'west.tabPrimary', num: '02', title: 'west.primaryTitle', body: 'west.primaryBody', tag: 'west.primaryTag', theme: 'primary' },
  { id: 'jss', tab: 'west.tabJss', num: '03', title: 'west.jssTitle', body: 'west.jssBody', tag: 'west.jssTag', theme: 'jss' },
];

/**
 * Section 05a — Western Education: "The Scholarly Ladder".
 * A 3-stage ARIA tablist with distinct stage compositions (not 3 equal cards).
 */
export default function WesternEducation() {
  const { t, isRtl } = useLang();
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const stage = STAGES[active];

  const onKeyDown = (e, i) => {
    let next = null;
    if (e.key === 'ArrowRight') next = isRtl ? i - 1 : i + 1;
    if (e.key === 'ArrowLeft') next = isRtl ? i + 1 : i - 1;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = STAGES.length - 1;
    if (next === null) return;
    e.preventDefault();
    const idx = (next + STAGES.length) % STAGES.length;
    setActive(idx);
    refs.current[idx]?.focus();
  };

  return (
    <section id="western" className="ed-surface-paper scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('prog.index')} title={t('west.title')} lead={t('prog.lead')} />

        <Reveal className="mt-10 grid gap-8 border-t border-[#DED9CE] pt-8 lg:grid-cols-12 lg:gap-10">
          {/* Left vertical index rail */}
          <div className="lg:col-span-4">
            <p className="ed-folio-index">{t('west.authentic')}</p>
            <p className="ed-display mt-2 text-[26px] text-[#0B6E99]">{t('west.label')}</p>

            <div
              role="tablist"
              aria-label={t('west.tablistLabel')}
              aria-orientation="vertical"
              className="mt-8 border-t border-[#DED9CE]"
            >
              {STAGES.map((s, i) => {
                const selected = i === active;
                return (
                  <button
                    key={s.id}
                    ref={(el) => { refs.current[i] = el; }}
                    type="button"
                    role="tab"
                    id={`west-tab-${s.id}`}
                    aria-selected={selected}
                    aria-controls={`west-panel-${s.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={`ed-ui flex w-full items-center justify-between gap-4 border-b border-[#DED9CE] px-4 py-4 text-start text-[15px] font-bold transition-colors ${
                      selected
                        ? 'bg-[#E8F3F8] text-[#0B6E99]'
                        : 'text-[#17212B] hover:bg-[#F7F5F0]'
                    }`}
                  >
                    <span>{t(s.tab)}</span>
                    <span className="ed-numeral text-[14px] opacity-70">{s.num}</span>
                  </button>
                );
              })}
            </div>

            <a
              href="#islamiyya"
              onClick={anchorTo('islamiyya')}
              className="ed-ui ed-link mt-8 inline-flex items-center gap-2 text-[13px] font-bold text-[#1E6B4F]"
            >
              {t('west.viewIslamiyya')}
              <ForwardArrow size={15} />
            </a>
          </div>

          {/* Stage panel — distinct visual identity per stage */}
          <div className="lg:col-span-8">
            <div
              role="tabpanel"
              id={`west-panel-${stage.id}`}
              aria-labelledby={`west-tab-${stage.id}`}
              key={stage.id}
              className="ed-panel-swap"
            >
              {stage.theme === 'nursery' && (
                <div className="relative overflow-hidden border border-[#B55236]/35 bg-[#FBEDE7] p-7 sm:p-10 lg:p-12">
                  <svg aria-hidden="true" viewBox="0 0 420 320" className="pointer-events-none absolute -end-10 -top-6 h-72 w-96 opacity-[0.22]">
                    <path d="M60 320V150a150 150 0 0 1 300 0v170" fill="none" stroke="#B55236" strokeWidth="1.5" />
                    <path d="M95 320V150a115 115 0 0 1 230 0v170" fill="none" stroke="#B55236" strokeWidth="1" />
                    <circle cx="210" cy="150" r="8" fill="#B55236" />
                  </svg>
                  <div className="relative">
                    <span className="ed-numeral block text-[72px] leading-none text-[#B55236] sm:text-[92px]">{stage.num}</span>
                    <p className="ed-eyebrow mt-2 !text-[#9C4127]">{t(stage.tag)}</p>
                    <h3 className="ed-display mt-5 text-[32px] text-[#17212B] sm:text-[42px]">{t(stage.title)}</h3>
                    <p className="ed-body mt-4 max-w-[52ch] text-[15px] text-[#17212B] sm:text-base">{t(stage.body)}</p>
                    <div className="mt-8 flex gap-2" aria-hidden="true">
                      {['A', 'B', 'C', '1', '2', '3'].map((m) => (
                        <span key={m} className="ed-ui flex h-9 w-9 items-center justify-center border border-[#B55236]/45 text-[13px] font-bold text-[#9C4127]">{m}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {stage.theme === 'primary' && (
                <div className="relative overflow-hidden border border-[#0B6E99]/35 bg-[#E8F3F8] p-7 sm:p-10 lg:p-12">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-[0.35]"
                    style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 31px, #0B6E99 31px 32px)' }}
                  />
                  <div className="relative">
                    <span className="ed-numeral block text-[72px] leading-none text-[#0B6E99] sm:text-[92px]">{stage.num}</span>
                    <p className="ed-eyebrow mt-2">{t(stage.tag)}</p>
                    <h3 className="ed-display mt-5 text-[32px] text-[#17212B] sm:text-[42px]">{t(stage.title)}</h3>
                    <p className="ed-body mt-4 max-w-[52ch] text-[15px] text-[#17212B] sm:text-base">{t(stage.body)}</p>
                    <ol className="ed-ui mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#0B6E99]">
                      <li>01 {t('west.read')}</li>
                      <li>02 {t('west.write')}</li>
                      <li>03 {t('west.count')}</li>
                      <li>04 {t('west.enquire')}</li>
                    </ol>
                  </div>
                </div>
              )}

              {stage.theme === 'jss' && (
                <div className="ed-surface-deep relative border border-[#162B32] p-7 sm:p-10 lg:p-12">
                  <div className="absolute inset-x-7 top-0 h-px bg-[#0B6E99] sm:inset-x-10" aria-hidden="true" />
                  <span className="ed-numeral block text-[72px] leading-none text-[#9AD1EA] sm:text-[92px]">{stage.num}</span>
                  <p className="ed-eyebrow ed-eyebrow-dark mt-2">{t(stage.tag)}</p>
                  <h3 className="ed-display mt-5 text-[32px] text-[#F7F5F0] sm:text-[42px]">{t(stage.title)}</h3>
                  <div className="mt-5 grid gap-5 border-t border-[#F7F5F0]/20 pt-5 sm:grid-cols-2">
                    <p className="ed-body text-[15px] text-[#CAD6D3] sm:text-base">{t(stage.body)}</p>
                    <p className="ed-ui text-[12px] font-semibold text-[#9AD1EA]">{t('faq.a2')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
