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
  phone: '07066434282',
  phoneHref: 'tel:+2347066434282',
  phoneNumbers: [
    { label: '07066434282', href: 'tel:+2347066434282' },
    { label: '08032381236', href: 'tel:+2348032381236' },
    { label: '07081895151', href: 'tel:+2347081895151' },
  ],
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
