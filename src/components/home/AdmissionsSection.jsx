import { useLang } from '../../context/LanguageContext.jsx';
import { PUBLIC_CONTACT } from '../../lib/publicContact.js';
import { anchorTo } from '../../lib/siteIdentity.js';
import { FolioHeading, ForwardArrow, Reveal } from './EditorialBits.jsx';

const STEPS = [
  { title: 'adm.1title', body: 'adm.1body' },
  { title: 'adm.2title', body: 'adm.2body' },
  { title: 'adm.3title', body: 'adm.3body' },
  { title: 'adm.4title', body: 'adm.4body' },
];

/**
 * Section 10 — Admissions editorial band on Foundation deep.
 * Four-step numbered rail + Paper inquiry card with identified placeholders.
 */
export default function AdmissionsSection() {
  const { t } = useLang();

  return (
    <section id="admissions" className="ed-surface-deep scroll-mt-28 border-t border-[#162B32] py-[72px] sm:py-24 lg:py-[120px]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <FolioHeading index={t('adm.index')} title={t('adm.title')} lead={t('adm.lead')} dark />

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Numbered vertical rail */}
          <ol className="border-t border-[#F7F5F0]/20 lg:col-span-7">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-12 gap-4 border-b border-[#F7F5F0]/20 py-5">
                <span className="ed-numeral col-span-2 text-[28px] leading-none text-[#9AD1EA]">0{i + 1}</span>
                <div className="col-span-10">
                  <h3 className="ed-display text-[22px] text-[#F7F5F0]">{t(s.title)}</h3>
                  <p className="ed-body mt-1.5 max-w-[52ch] text-[14px] text-[#CAD6D3]">{t(s.body)}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Paper inquiry card */}
          <Reveal delay={70} className="lg:col-span-5">
            <div className="h-full border border-[#DED9CE] bg-[#FFFFFF] p-6 text-[#17212B] sm:p-8">
              <p className="ed-folio-index">{t('adm.cardTitle')}</p>
              <h3 className="ed-display mt-3 text-[28px] text-[#17212B]">{t('identity.nameShort')}</h3>
              <p className="ed-ui mt-4 text-[12px] font-semibold text-[#485561]" dir="ltr">
                {t('identity.address')}
              </p>

              <dl className="mt-6 border-t border-[#DED9CE] pt-5 text-[13px]">
                <div className="flex justify-between gap-3 py-2 border-b border-[#DED9CE]">
                  <dt className="ed-ui font-semibold text-[#485561]">{t('contact.emailLabel')}</dt>
                  <dd className="ed-body truncate text-[#17212B]" dir="ltr">{PUBLIC_CONTACT.email}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2 border-b border-[#DED9CE]">
                  <dt className="ed-ui font-semibold text-[#485561]">{t('contact.phoneLabel')}</dt>
                  <dd className="ed-body text-[#17212B]" dir="ltr">{PUBLIC_CONTACT.phone}</dd>
                </div>
              </dl>

              <p className="ed-body mt-5 text-[12px] text-[#485561]">{t('adm.cardNote')}</p>
              <a
                href="#contact"
                onClick={anchorTo('contact')}
                className="ed-ui mt-6 inline-flex items-center gap-2 border border-[#162B32] px-5 py-3 text-[13px] font-bold text-[#162B32] transition-colors hover:bg-[#162B32] hover:text-[#F7F5F0]"
              >
                {t('adm.cta')}
                <ForwardArrow size={15} />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
