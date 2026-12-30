/**
 * Exact public-facing identity for Al-Ilmu Wat-Taqwa Islamic Foundation.
 *
 * Single source of truth for the marketing homepage (navbar, hero, about,
 * footer). The admin portal keeps using `data/mockData.js` — do not mix them.
 * These strings are the school's official identity and must not be paraphrased.
 */

export const IDENTITY = {
  name: 'Al-Ilmu Wat-Taqwa Islamic Foundation',
  nameShort: 'Al-Ilmu Wat-Taqwa',
  nameArabic: 'مدرسة العلم والتقوى الإسلامية',
  nameHausa: 'Makarantar Musulunci',

  motto: {
    en: 'Acquisition of knowledge before implementation',
    ha: 'Makarantar ilimi da aiki da shi',
    ar: 'العلم قبل العمل',
  },

  address: {
    line1: 'No. 24 Ahmadu Chanchangi Road',
    area: 'Kinkinau',
    city: 'Kaduna South, Kaduna State',
    get full() {
      return `${this.line1}, ${this.area}, ${this.city}`;
    },
  },

  session: '2026/2027',
};

/**
 * Smooth-scroll to an in-page section.
 * Never write `window.location.hash` here: the router owns the hash
 * (HashRouter), so touching it would hijack navigation.
 */
export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** onClick factory for `<a href="#section">` anchors on the homepage. */
export function anchorTo(id) {
  return (event) => {
    event.preventDefault();
    scrollToSection(id);
  };
}
