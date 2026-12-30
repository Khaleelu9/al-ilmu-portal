import { handleLogoError, LOGO_PRIMARY } from '../../lib/logo.js';
import { schoolInfo } from '../../data/mockData.js';

/**
 * School badge.
 *
 * The official `public/logo.png` is shown untouched: `object-contain` inside a
 * padded white rounded box — never cropped to a circle, never distorted.
 * `public/logo.svg` is the fallback, then a typographic monogram.
 */
export default function Logo({ size = 44, className = '', showText = false, variant = 'light' }) {
  const light = variant === 'light';

  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white p-2 text-navy shadow-[0_6px_18px_-8px_rgba(10,29,51,0.55)] ring-1 ring-slate-200"
        style={{ width: size, height: size }}
      >
        {/* monogram only appears if every image source fails */}
        <span
          aria-hidden="true"
          className="absolute flex items-center justify-center font-extrabold text-navy"
          style={{ fontSize: Math.round(size / 2.6) }}
        >
          ع
        </span>

        <img
          src={LOGO_PRIMARY}
          alt={`${schoolInfo.badgeName} school badge`}
          width={size}
          height={size}
          onError={handleLogoError}
          className="relative h-full w-full object-contain"
        />
      </span>

      {showText && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={`truncate font-display text-[15px] font-extrabold sm:text-base ${
              light ? 'text-white' : 'text-ink'
            }`}
          >
            {schoolInfo.badgeName}
          </span>
          <span
            className={`arabic truncate text-[13px] ${light ? 'text-white' : 'text-navy'}`}
            lang="ar"
          >
            {schoolInfo.nameArabic}
          </span>
        </span>
      )}
    </span>
  );
}
