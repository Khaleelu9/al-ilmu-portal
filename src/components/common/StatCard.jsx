/** Glass stat card used at the top of every dashboard. */
export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = 'sky',
  tone = 'glass',
  className = '',
}) {
  const accents = {
    sky: 'from-sky-500/90 to-brand-blue text-white ring-white/30',
    blue: 'from-brand-blue to-brand-blue-light text-white ring-white/30',
    gold: 'from-brand-gold to-amber-500 text-white ring-white/30',
    orange: 'from-brand-orange to-rose-500 text-white ring-white/30',
    emerald: 'from-emerald-500 to-teal-600 text-white ring-white/30',
    white: 'from-white/95 to-slate-100 text-brand-blue ring-white/60',
  };

  // In dark mode the glass card turns into a dark slate panel, so its ink has
  // to flip to light. The `white` accent card keeps a light background in both
  // themes, so it always keeps dark ink.
  const darkCard = tone !== 'onBlue' && accent !== 'white';
  const labelInk = tone === 'onBlue' ? 'text-white/70' : darkCard ? 'text-slate-500 dark:text-slate-300' : 'text-slate-500';
  const valueInk = tone === 'onBlue' ? 'text-white' : darkCard ? 'text-brand-blue-dark dark:text-white' : 'text-brand-blue-dark';
  const hintInk = tone === 'onBlue' ? 'text-white/65' : darkCard ? 'text-slate-500 dark:text-slate-300' : 'text-slate-500';

  return (
    <div
      className={`${
        tone === 'onBlue' ? 'glass-on-blue' : 'glass'
      } relative overflow-hidden rounded-2xl p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-xs ${labelInk}`}
          >
            {label}
          </p>
          <p
            className={`mt-1.5 font-display text-2xl font-extrabold tabular-nums sm:text-3xl ${valueInk}`}
          >
            {value}
          </p>
          {hint && (
            <p
              className={`mt-1 text-[11px] sm:text-xs ${hintInk}`}
            >
              {hint}
            </p>
          )}
        </div>

        {Icon && (
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ring-inset sm:h-11 sm:w-11 ${
              accents[accent] || accents.sky
            }`}
          >
            <Icon size={19} strokeWidth={2.1} aria-hidden="true" />
          </span>
        )}
      </div>

      {/* thin accent bar drawn from the school badge */}
      <span
        className={`absolute inset-x-0 bottom-0 h-[3px] ${
          accent === 'gold'
            ? 'bg-gradient-to-r from-brand-gold to-amber-300'
            : accent === 'orange'
              ? 'bg-gradient-to-r from-brand-orange to-rose-400'
              : accent === 'emerald'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-brand-sky to-brand-blue'
        }`}
      />
    </div>
  );
}
