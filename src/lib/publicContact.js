/**
 * EDIT ME — clearly identified placeholders for public contact details.
 *
 * Replace these values once the school administration confirms the official
 * email, telephone, WhatsApp number, office hours and social handles.
 * `schoolInfo.phone` in src/data/mockData.js also holds a legacy number that
 * can be promoted here after confirmation. No public component hardcodes
 * contact details; everything reads from this one object.
 */
export const PUBLIC_CONTACT = {
  email: 'info@alilmuwattaqwa.edu.ng',
  phone: '+234 800 000 0000',
  phoneHref: 'tel:+2348000000000',
  whatsapp: '+234 800 000 0000',
  whatsappHref: 'https://wa.me/2348000000000',
  hours: 'Monday – Friday, 7:30 AM – 3:00 PM',
  isPlaceholder: true,
};

export const PUBLIC_SOCIALS = [
  { label: 'Facebook', href: '#' },
  { label: 'Instagram', href: '#' },
  { label: 'WhatsApp', href: PUBLIC_CONTACT.whatsappHref },
  { label: 'YouTube', href: '#' },
];
