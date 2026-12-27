/**
 * Logo resolution for Phase 1.
 *
 * `public/logo.png` holds the official badge. Until that file is dropped in
 * (or if it is ever missing), the vector recreation at `public/logo.svg`
 * is used instead so no slot ever renders a broken image.
 */
// BASE_URL keeps these correct whether the app is served from the domain
// root (`/`) or a subpath (`/al-ilmu-portal/`) — Vite rewrites it per base.
const BASE = import.meta.env.BASE_URL;

export const LOGO_PRIMARY = `${BASE}logo.png`;
export const LOGO_FALLBACK = `${BASE}logo.svg`;

/**
 * Pass to an <img> onError handler: swaps in the SVG crest once,
 * then hides the image if that also fails.
 */
export function handleLogoError(event) {
  const img = event.currentTarget;
  if (!img) return;

  if (img.dataset.logoFallback !== '1') {
    img.dataset.logoFallback = '1';
    img.src = LOGO_FALLBACK;
    return;
  }

  // Both sources failed — hide it and let the surrounding crest show through.
  img.style.display = 'none';
}
