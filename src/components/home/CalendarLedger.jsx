import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

const ROWS = ['cal.term1', 'cal.term2', 'cal.term3', 'cal.midterm', 'cal.exams', 'cal.resumption'];

/**
 * Section 09 — Academic calendar ledger for 2026/2027.
 * Every date column honestly reads "To be confirmed by school administration".
 */
export default function CalendarLedger() {
  const { t } = useLang();

  return (
    <section id="calendar" className="ed-surface-paper scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('cal.index')} title={t('cal.title')} lead={t('cal.lead')} />

        <Reveal className="mt-10 border-t border-[#DED9CE]">
          <div className="grid grid-cols-12 gap-3 border-b border-[#DED9CE] py-4">
            <span className="ed-folio-index col-span-12 sm:col-span-5">{t('identity.session')}</span>
            <span className="ed-folio-index col-span-12 sm:col-span-7">{t('cal.status')}</span>
          </div>
          {ROWS.map((key, i) => (
            <div
              key={key}
              className="grid grid-cols-12 items-baseline gap-3 border-b border-[#DED9CE] py-4"
            >
              <div className="col-span-12 flex items-baseline gap-4 sm:col-span-5">
                <span className="ed-numeral text-[13px] text-[#0B6E99]">0{i + 1}</span>
                <span className="ed-display text-[19px] text-[#17212B] sm:text-[22px]">{t(key)}</span>
              </div>
              <div className="col-span-12 ps-7 sm:col-span-7 sm:ps-0">
                <span className="ed-ui inline-block border-s-2 border-[#DED9CE] ps-3 text-[13px] font-medium text-[#485561]">
                  {t('cal.status')}
                </span>
              </div>
            </div>
          ))}
        </Reveal>

        <p className="ed-ui mt-5 text-[12px] text-[#485561]">{t('cal.footnote')}</p>
      </div>
    </section>
  );
}
