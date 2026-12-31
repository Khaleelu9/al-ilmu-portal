import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

import { useLang } from '../../context/LanguageContext.jsx';
import { Reveal } from './EditorialBits.jsx';

const QUESTIONS = [
  { q: 'faq.q1', a: 'faq.a1' },
  { q: 'faq.q2', a: 'faq.a2' },
  { q: 'faq.q3', a: 'faq.a3' },
  { q: 'faq.q4', a: 'faq.a4' },
  { q: 'faq.q5', a: 'faq.a5' },
  { q: 'faq.q6', a: 'faq.a6' },
  { q: 'faq.q7', a: 'faq.a7' },
];

/**
 * Section 11 — Accessible FAQ accordion with a sticky editorial left column.
 */
export default function FaqSection() {
  const { t } = useLang();
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="ed-surface-parchment scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="ed-folio-index">{t('faq.index')}</p>
              <h2 className="ed-display mt-4 text-[32px] text-[#17212B] sm:text-[40px]">{t('faq.title')}</h2>
              <p className="ed-body mt-4 max-w-[34ch] text-[14px] text-[#485561]">{t('faq.lead')}</p>
            </div>
          </Reveal>

          <div className="border-t border-[#DED9CE] lg:col-span-8">
            {QUESTIONS.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q} className="border-b border-[#DED9CE]">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-trigger-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="ed-ui flex w-full items-center justify-between gap-4 py-5 text-start text-[15px] font-bold text-[#17212B] transition-colors hover:text-[#0B6E99] sm:text-[16px]"
                    >
                      <span>{t(item.q)}</span>
                      <span className="shrink-0 text-[#0B6E99]" aria-hidden="true">
                        {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                      </span>
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${i}`}
                      className="ed-body max-w-[62ch] pb-5 text-[14.5px] text-[#485561]"
                    >
                      {t(item.a)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
