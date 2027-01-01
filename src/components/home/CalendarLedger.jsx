import { useLang } from '../../context/LanguageContext.jsx';
import { FolioHeading, Reveal } from './EditorialBits.jsx';

const COPY = {
  en: {
    index: '09 — Academic information',
    title: '2026/2027 approved academic calendar',
    lead: 'The school follows the Kaduna State approved academic calendar for Basic and Post-Basic schools.',
    term: 'Academic term',
    from: 'Begins',
    to: 'Closes',
    weeks: 'Duration',
    holiday: 'School holiday',
    dates: [
      { name: 'First Term', from: '6 September 2026', to: '18 December 2026', weeks: '15 weeks', kind: 'term' },
      { name: 'First Term Holiday', from: '19 December 2026', to: '9 January 2027', weeks: '3 weeks', kind: 'holiday' },
      { name: 'Second Term', from: '10 January 2027', to: '2 April 2027', weeks: '12 weeks', kind: 'term' },
      { name: 'Second Term Holiday', from: '3 April 2027', to: '24 April 2027', weeks: '3 weeks', kind: 'holiday' },
      { name: 'Third Term', from: '25 April 2027', to: '23 July 2027', weeks: '13 weeks', kind: 'term' },
      { name: 'Long Vacation', from: '24 July 2027', to: '4 September 2027', weeks: '6 weeks', kind: 'holiday' },
    ],
    source: 'Source: Kaduna State Schools Quality Assurance Authority (KSSQAA), Approved Academic Calendar for 2026/2027 Session. Reference: KSSQAA/GEN.99/VOL.IV · Announcement: 17 August 2026.',
    note: 'National holidays are observed as announced by the Federal or Kaduna State Government. KSSQAA may issue alterations; the school will communicate any applicable update.',
    status: 'State-approved dates · school-specific events may be announced separately',
  },
  ha: {
    index: '09 — Bayanan karatu',
    title: 'Kalandar karatu da aka amince da ita ta 2026/2027',
    lead: 'Makarantar tana bin kalandar karatun Jihar Kaduna da aka amince da ita ga makarantun Basic da Post-Basic.',
    term: 'Zango',
    from: 'Farko',
    to: 'Ƙarshe',
    weeks: 'Tsawon lokaci',
    holiday: 'Hutun makaranta',
    dates: [
      { name: 'Zango na Farko', from: '6 Satumba 2026', to: '18 Disamba 2026', weeks: 'Makonni 15', kind: 'term' },
      { name: 'Hutun Zango na Farko', from: '19 Disamba 2026', to: '9 Janairu 2027', weeks: 'Makonni 3', kind: 'holiday' },
      { name: 'Zango na Biyu', from: '10 Janairu 2027', to: '2 Afrilu 2027', weeks: 'Makonni 12', kind: 'term' },
      { name: 'Hutun Zango na Biyu', from: '3 Afrilu 2027', to: '24 Afrilu 2027', weeks: 'Makonni 3', kind: 'holiday' },
      { name: 'Zango na Uku', from: '25 Afrilu 2027', to: '23 Yuli 2027', weeks: 'Makonni 13', kind: 'term' },
      { name: 'Babban Hutu', from: '24 Yuli 2027', to: '4 Satumba 2027', weeks: 'Makonni 6', kind: 'holiday' },
    ],
    source: 'Madogara: Kaduna State Schools Quality Assurance Authority (KSSQAA), Approved Academic Calendar for 2026/2027 Session. Lambar takarda: KSSQAA/GEN.99/VOL.IV · Sanarwa: 17 Agusta 2026.',
    note: 'Za a kiyaye ranakun hutun ƙasa kamar yadda Gwamnatin Tarayya ko ta Jihar Kaduna ta sanar. KSSQAA na iya yin gyara; makaranta za ta sanar da duk wani sabon bayani da ya shafe ta.',
    status: 'Ranakun da jihar ta amince da su · makaranta na iya sanar da nata ƙarin ranaku daban',
  },
  ar: {
    index: '٠٩ — المعلومات الأكاديمية',
    title: 'التقويم الدراسي المعتمد ٢٠٢٦/٢٠٢٧',
    lead: 'تتبع المدرسة التقويم الدراسي المعتمد من ولاية كادونا للمدارس الأساسية وما بعد الأساسية.',
    term: 'الفترة الدراسية',
    from: 'البداية',
    to: 'النهاية',
    weeks: 'المدة',
    holiday: 'عطلة مدرسية',
    dates: [
      { name: 'الفصل الدراسي الأول', from: '٦ سبتمبر ٢٠٢٦', to: '١٨ ديسمبر ٢٠٢٦', weeks: '١٥ أسبوعًا', kind: 'term' },
      { name: 'عطلة الفصل الأول', from: '١٩ ديسمبر ٢٠٢٦', to: '٩ يناير ٢٠٢٧', weeks: '٣ أسابيع', kind: 'holiday' },
      { name: 'الفصل الدراسي الثاني', from: '١٠ يناير ٢٠٢٧', to: '٢ أبريل ٢٠٢٧', weeks: '١٢ أسبوعًا', kind: 'term' },
      { name: 'عطلة الفصل الثاني', from: '٣ أبريل ٢٠٢٧', to: '٢٤ أبريل ٢٠٢٧', weeks: '٣ أسابيع', kind: 'holiday' },
      { name: 'الفصل الدراسي الثالث', from: '٢٥ أبريل ٢٠٢٧', to: '٢٣ يوليو ٢٠٢٧', weeks: '١٣ أسبوعًا', kind: 'term' },
      { name: 'العطلة الطويلة', from: '٢٤ يوليو ٢٠٢٧', to: '٤ سبتمبر ٢٠٢٧', weeks: '٦ أسابيع', kind: 'holiday' },
    ],
    source: 'المصدر: هيئة ضمان جودة المدارس بولاية كادونا (KSSQAA)، التقويم الدراسي المعتمد للعام ٢٠٢٦/٢٠٢٧. المرجع: KSSQAA/GEN.99/VOL.IV · تاريخ الإعلان: ١٧ أغسطس ٢٠٢٦.',
    note: 'تُراعى العطلات الوطنية وفق ما تعلنه الحكومة الاتحادية أو حكومة ولاية كادونا. ويجوز للهيئة تعديل التقويم؛ وستعلن المدرسة أي تحديث ينطبق عليها.',
    status: 'مواعيد معتمدة من الولاية · وقد تعلن المدرسة فعالياتها الخاصة بصورة منفصلة',
  },
};

export default function CalendarLedger() {
  const { lang, isRtl } = useLang();
  const copy = COPY[lang] || COPY.en;

  return (
    <section id="calendar" dir={isRtl ? 'rtl' : 'ltr'} className="ed-surface-paper scroll-mt-28 border-t border-[#DED9CE] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={copy.index} title={copy.title} lead={copy.lead} />

        <Reveal className="mt-10 overflow-hidden border-t border-[#DED9CE]">
          <div className="hidden grid-cols-12 gap-3 border-b border-[#DED9CE] py-4 sm:grid">
            <span className="ed-folio-index col-span-4">{copy.term}</span>
            <span className="ed-folio-index col-span-3">{copy.from}</span>
            <span className="ed-folio-index col-span-3">{copy.to}</span>
            <span className="ed-folio-index col-span-2">{copy.weeks}</span>
          </div>
          {copy.dates.map((item, i) => (
            <div key={item.name} className="grid grid-cols-1 gap-2 border-b border-[#DED9CE] py-4 sm:grid-cols-12 sm:items-center sm:gap-3">
              <div className="flex items-center gap-3 sm:col-span-4">
                <span className="ed-numeral text-[13px] text-[#0B6E99]">{String(i + 1).padStart(2, '0')}</span>
                <span className="ed-display text-[18px] text-[#17212B] sm:text-[20px]">{item.name}</span>
                <span className={`ed-ui ms-auto text-[10px] font-bold uppercase tracking-[0.08em] sm:hidden ${item.kind === 'holiday' ? 'text-[#8A5A20]' : 'text-[#0B6E99]'}`}>
                  {item.kind === 'holiday' ? copy.holiday : copy.term}
                </span>
              </div>
              <div className="ed-ui grid grid-cols-2 gap-3 ps-8 text-[13px] text-[#485561] sm:col-span-6 sm:grid-cols-2 sm:ps-0">
                <div><span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#7A858B] sm:hidden">{copy.from}</span>{item.from}</div>
                <div><span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#7A858B] sm:hidden">{copy.to}</span>{item.to}</div>
              </div>
              <div className="ed-ui ps-8 text-[12px] font-semibold text-[#485561] sm:col-span-2 sm:ps-0">{item.weeks}</div>
            </div>
          ))}
        </Reveal>

        <div className="mt-6 space-y-3">
          <p className="ed-ui text-[11px] leading-relaxed text-[#485561]">{copy.source}</p>
          <p className="ed-ui text-[12px] leading-relaxed text-[#485561]">{copy.note}</p>
          <p className="ed-ui border-s-2 border-[#0B6E99] ps-3 text-[11px] font-medium leading-relaxed text-[#485561]">{copy.status}</p>
        </div>
      </div>
    </section>
  );
}
