/** Small coloured pill used for statuses (Present / Paid / Home Food / ...). */
const SKINS = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  gold: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  orange: 'bg-orange-50 text-brand-orange ring-orange-200/80',
  blue: 'bg-sky-50 text-brand-blue ring-sky-200/80',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  red: 'bg-rose-50 text-rose-700 ring-rose-200/80',
};

export default function StatusBadge({ skin = 'blue', children, className = '', dot = true }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset sm:text-xs ${
        SKINS[skin] || SKINS.blue
      } ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}

export const mealPlanSkin = (plan) => (plan === 'school' ? 'emerald' : 'slate');
