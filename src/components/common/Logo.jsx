import { handleLogoError, LOGO_PRIMARY } from '../../lib/logo.js';
import { schoolInfo } from '../../data/mockData.js';

/**
 * School badge with a graceful fallback: the official `public/logo.png`,
 * then the vector crest `public/logo.svg`, then a typographic monogram.
 */
export default function Logo({ size = 44, className = '', showText = false, variant = 'light' }) {
  const light = variant === 'light';

  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <span
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/95 shadow-[0_6px_18px_-6px_rgba(15,76,129,0.55)] ring-1 ring-white/60"
        style={{ width: size, height: size }}
      >
        {/* monogram sits underneath so it shows if every image source fails */}
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-blue to-brand-sky font-extrabold text-white"
          style={{ fontSize: Math.round(size / 2.4) }}
        >
          ع
        </span>

        <img
          src={LOGO_PRIMARY}
          alt={`${schoolInfo.badgeName} school badge`}
          width={size}
          height={size}
          onError={handleLogoError}
          className="relative h-full w-full object-contain p-[3px]"
        />
      </span>

      {showText && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={`truncate font-display text-[15px] font-extrabold sm:text-base ${
              light ? 'text-white' : 'text-brand-blue'
            }`}
          >
            {schoolInfo.badgeName}
          </span>
          <span
            className={`arabic truncate text-[13px] ${
              light ? 'text-white/75' : 'text-brand-blue/70'
            }`}
            lang="ar"
          >
            {schoolInfo.nameArabic}
          </span>
        </span>
      )}
    </span>
  );
}
