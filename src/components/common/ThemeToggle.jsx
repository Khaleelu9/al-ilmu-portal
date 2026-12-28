import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

/**
 * Light / Dark mode switch — persists the choice and flips `.dark` on <html>.
 * `variant="onDark"` styles it for navy/transparent surfaces (public navbar).
 */
export default function ThemeToggle({ className = '', compact = false, variant = 'default' }) {
  const { isDark, toggle } = useTheme();

  const onDark = variant === 'onDark';
  const skin = onDark
    ? 'border-white/35 bg-white/15 text-white hover:bg-white/25 backdrop-blur-md'
    : 'border-line bg-surface text-ink hover:bg-surface-2';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition ${skin} ${
        compact ? 'h-9 w-9' : 'h-10 px-3'
      } ${className}`}
    >
      {isDark ? (
        <Sun size={17} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Moon size={17} strokeWidth={2.4} aria-hidden="true" />
      )}
      {!compact && <span className="text-[13px] font-bold">{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
