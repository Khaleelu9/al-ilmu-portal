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

  return (
    <div
      className={`${
        tone === 'onBlue' ? 'glass-on-blue' : 'glass'
      } relative overflow-hidden rounded-2xl p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-xs ${
              tone === 'onBlue' ? 'text-white/70' : 'text-slate-500'
            }`}
          >
            {label}
          </p>
          <p
            className={`mt-1.5 font-display text-2xl font-extrabold tabular-nums sm:text-3xl ${
              tone === 'onBlue' ? 'text-white' : 'text-brand-blue-dark'
            }`}
          >
            {value}
          </p>
          {hint && (
            <p
              className={`mt-1 text-[11px] sm:text-xs ${
                tone === 'onBlue' ? 'text-white/65' : 'text-slate-500'
              }`}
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
