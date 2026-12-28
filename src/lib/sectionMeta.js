/**
 * Presentation metadata for the five sections.
 *
 * The section rows themselves live in the database (seeded by
 * supabase/schema.sql) — this file only carries how each one LOOKS: label
 * fallback, accent colour and icon key. Keys match sections.code.
 */
export const SECTION_META = {
  nursery: {
    code: 'nursery',
    label: 'Nursery',
    hint: 'Pre-Nursery · Nursery 1 · Nursery 2',
    accent: '#059669',
    icon: 'baby',
  },
  primary: {
    code: 'primary',
    label: 'Primary',
    hint: 'Primary 1 – Primary 6',
    accent: '#0F2A4A',
    icon: 'book',
  },
  secondary: {
    code: 'secondary',
    label: 'Secondary',
    hint: 'JSS 1 – JSS 3 · SS 1 – SS 3',
    accent: '#D97706',
    icon: 'graduation',
  },
  islamiyya: {
    code: 'islamiyya',
    label: 'Islamiyya',
    hint: 'القسم الابتدائي · القسم المتوسط',
    accent: '#047857',
    icon: 'moon',
  },
  tahfiz: {
    code: 'tahfiz',
    label: 'Tahfiz',
    hint: 'Qur’anic memorisation levels',
    accent: '#B45309',
    icon: 'quran',
  },
};

export const SECTION_ORDER = ['nursery', 'primary', 'secondary', 'islamiyya', 'tahfiz'];

export function sectionMeta(code) {
  return SECTION_META[code] || { code, label: code, hint: '', accent: '#0F2A4A', icon: 'book' };
}

/** The two Islamiyya categories, kept strictly apart everywhere in the UI. */
export const ISLAMIYYA_CATEGORIES = ['القسم الابتدائي', 'القسم المتوسط'];

export function isRtlClass(name = '') {
  // Arabic class names render right-to-left wherever they appear.
  return /[\u0600-\u06FF]/.test(name);
}
