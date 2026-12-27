/** Section heading used down the landing page. */
export default function SectionHeading({
  eyebrow,
  title,
  titleArabic,
  description,
  align = 'center',
  tone = 'light',
  id,
}) {
  const alignment =
    align === 'left' ? 'items-start text-left' : 'items-center text-center';

  const dark = tone === 'dark';

  return (
    <div id={id} className={`flex flex-col gap-3 ${alignment}`}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ring-1 ring-inset sm:text-xs ${
            dark
              ? 'bg-white/10 text-sky-100 ring-white/25'
              : 'bg-brand-blue/8 text-brand-blue ring-brand-blue/15'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
          {eyebrow}
        </span>
      )}

      <h2
        className={`font-display text-[26px] font-extrabold leading-[1.15] sm:text-3xl lg:text-[40px] ${
          dark ? 'text-white' : 'text-brand-blue-dark'
        }`}
      >
        {title}
        {titleArabic && (
          <span
            className={`arabic mt-1 block text-lg font-normal sm:text-xl ${
              dark ? 'text-sky-100/85' : 'text-brand-blue/70'
            }`}
            lang="ar"
          >
            {titleArabic}
          </span>
        )}
      </h2>

      {description && (
        <p
          className={`max-w-2xl text-sm leading-relaxed sm:text-base ${
            dark ? 'text-sky-50/85' : 'text-slate-600'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
