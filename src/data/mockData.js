/* =============================================================================
 * mockData.js — Phase 1 mock/dummy data for Al-Ilmu Wat-Taqwa Islamic Foundation
 * -----------------------------------------------------------------------------
 * Everything the UI renders comes from this file. There is NO backend yet.
 * When Supabase or Node.js + MongoDB goes live, replace the exported constants
 * with fetch()/supabase queries that return the same shapes — the components
 * will not need to change.
 * ========================================================================== */

/* ---------------------------------------------------------------------------
 * 1. School identity
 * ------------------------------------------------------------------------ */
export const schoolInfo = {
  name: 'AL-ILMU WAT-TAQWA ISLAMIC FOUNDATION',
  badgeName: 'Al-Ilmu Wat-Taquwa Schools',
  nameArabic: 'مؤسسة العلم والتقوى الإسلامية',
  nameHausa: 'Makarantar Musulunci',
  logo: `${import.meta.env.BASE_URL}logo.png`,

  motto: {
    en: 'Acquisition of Knowledge Before Implementation',
    ha: 'Makarantar ilimi da aiki da shi',
    ar: 'العلم قبل العمل',
  },

  address: {
    street: 'No. 24 Ahmed Chanchangi Road',
    area: 'Kinkinau',
    city: 'Kaduna, Nigeria',
    get full() {
      return `${this.street}, ${this.area}, ${this.city}`;
    },
  },

  phone: '0803 877 3488',
  phoneHref: 'tel:+2348038773488',

  levelsOffered: ['Nursery', 'Primary', 'Secondary (JSS 1 – SS 3)', 'Islamiyya', 'Tahfiz'],
  seniorSecondaryOffered: true, // SS 1 – SS 3 sit inside SECTION C: SECONDARY.

  tagline: 'A disciplined Islamic foundation that pairs moral upbringing with solid Western education.',
};

/* ---------------------------------------------------------------------------
 * 2. Weekly schedule / daily rhythm
 *    Mon–Wed : Western Education (morning – afternoon)
 *    Thursday: Western Education, then Qur'anic Memorisation (Tahfiz)
 *    Friday  : Western Education only
 *    Sat/Sun : Islamiyya & Memorisation (Tahfiz) only
 * ------------------------------------------------------------------------ */
export const scheduleKinds = {
  western: {
    id: 'western',
    label: 'Western Education',
    shortLabel: 'Western',
    color: '#0F4C81',
    bg: 'bg-brand-blue',
    chip: 'bg-brand-blue/10 text-brand-blue border-brand-blue/20',
  },
  tahfiz: {
    id: 'tahfiz',
    label: "Qur'anic Memorisation (Tahfiz)",
    shortLabel: 'Tahfiz',
    color: '#D9532F',
    bg: 'bg-brand-orange',
    chip: 'bg-brand-orange/10 text-brand-orange border-brand-orange/20',
  },
  islamiyya: {
    id: 'islamiyya',
    label: 'Islamiyya Classes',
    shortLabel: 'Islamiyya',
    color: '#EAB308',
    bg: 'bg-brand-gold',
    chip: 'bg-brand-gold/15 text-amber-700 border-brand-gold/40',
  },
};

export const weeklySchedule = [
  {
    day: 'Monday',
    short: 'Mon',
    order: 1,
    blocks: [
      { kind: 'western', period: 'Morning – Afternoon', note: 'Full Western curriculum' },
    ],
  },
  {
    day: 'Tuesday',
    short: 'Tue',
    order: 2,
    blocks: [
      { kind: 'western', period: 'Morning – Afternoon', note: 'Full Western curriculum' },
    ],
  },
  {
    day: 'Wednesday',
    short: 'Wed',
    order: 3,
    blocks: [
      { kind: 'western', period: 'Morning – Afternoon', note: 'Full Western curriculum' },
    ],
  },
  {
    day: 'Thursday',
    short: 'Thu',
    order: 4,
    blocks: [
      { kind: 'western', period: 'Morning', note: 'Western Education first' },
      { kind: 'tahfiz', period: 'Afternoon', note: "Followed by Qur'anic Memorisation" },
    ],
  },
  {
    day: 'Friday',
    short: 'Fri',
    order: 5,
    blocks: [
      { kind: 'western', period: 'Morning – Afternoon', note: 'Western Education only' },
    ],
  },
  {
    day: 'Saturday',
    short: 'Sat',
    order: 6,
    blocks: [
      { kind: 'tahfiz', period: 'Morning (opens the day)', note: 'Memorisation starts the day' },
      { kind: 'islamiyya', period: 'Follows memorisation', note: 'Islamiyya classes only' },
    ],
    islamiyyaOnly: true,
  },
  {
    day: 'Sunday',
    short: 'Sun',
    order: 7,
    blocks: [
      { kind: 'tahfiz', period: 'Morning (opens the day)', note: 'Memorisation starts the day' },
      { kind: 'islamiyya', period: 'Follows memorisation', note: 'Islamiyya classes only' },
    ],
    islamiyyaOnly: true,
  },
];

/* ---------------------------------------------------------------------------
 * 3. Academic programmes / levels
 * ------------------------------------------------------------------------ */
export const programs = [
  {
    id: 'nursery',
    name: 'Nursery',
    nameArabic: 'رياض الأطفال',
    ageRange: '3 – 5 years',
    blurb: 'A gentle, play-based start that builds confidence, speech, numbers and good habits in a safe Islamic environment.',
    highlights: ['Play-based learning', 'Numbers & phonics', 'Adab & daily dua', 'Toilet & feeding support'],
    accent: '#0EA5E9',
  },
  {
    id: 'primary',
    name: 'Primary',
    nameArabic: 'المرحلة الابتدائية',
    ageRange: '6 – 11 years',
    blurb: 'Core Western subjects taught alongside Qur\'anic memorisation and Islamiyya, with continuous assessment from Primary 1 to Primary 6.',
    highlights: ['English, Maths, Science', 'Basic Technology', 'Tahfiz & Tajweed', 'Hausa & Arabic'],
    accent: '#0F4C81',
  },
  {
    id: 'jss',
    name: 'Junior Secondary (JSS 1 – JSS 3)',
    nameArabic: 'المرحلة المتوسطة',
    ageRange: '12 – 14 years',
    blurb: 'JSS 1 to JSS 3 preparing learners for the BECE while keeping memorisation and Islamiyya at the centre of the week.',
    highlights: ['BECE preparation', 'CA + Exam grading', 'Islamiyya & Tahfiz', 'Civic & Creative Arts'],
    accent: '#D9532F',
  },
  {
    id: 'ss',
    name: 'Senior Secondary (SS 1 – SS 3)',
    nameArabic: 'المرحلة الثانوية',
    ageRange: '15 – 17 years',
    blurb: 'SS 1 to SS 3 carrying learners towards WAEC and JAMB with the same Islamic discipline that opens the day.',
    highlights: ['WAEC & JAMB tracks', 'Science / Arts options', 'Tahfiz & Islamiyya', 'Career guidance'],
    accent: '#059669',
  },
];

export const levelNote =
  'All five sections run under one central administration: Nursery, Primary, Secondary (JSS 1 – SS 3), Islamiyya and Tahfiz.';

/* ---------------------------------------------------------------------------
 * 4. Feeding / meal policy (the plan is OPTIONAL)
 * ------------------------------------------------------------------------ */
export const mealPolicy = {
  mealsPerDay: 2,
  compulsory: false,
  headline: 'Two freshly cooked meals every school day',
  body:
    'Learning runs all day, so the school cooks two hot meals daily for the children. Subscribing to the school meal plan is entirely OPTIONAL — parents may either subscribe to the plan or pack/send food from home. No child is treated differently either way.',
  options: [
    {
      id: 'school',
      label: 'School Meal Plan',
      badge: 'Optional',
      description: 'Two freshly cooked meals served at school — breakfast/light meal and lunch.',
      icon: 'utensils',
      recommended: true,
    },
    {
      id: 'home',
      label: 'Bring Food from Home',
      badge: 'Also accepted',
      description: 'Pack or send your child\'s food from home. The school will keep it safe and serve it at the right time.',
      icon: 'home',
      recommended: false,
    },
  ],
};

/* ---------------------------------------------------------------------------
 * 5. Gallery placeholders (ready for the graduation photos)
 * ------------------------------------------------------------------------ */
export const galleryItems = [
  {
    id: 'graduation',
    title: 'Graduation Ceremonies',
    subtitle: 'Blue & Yellow Gowns',
    icon: 'graduation-cap',
    gradient: 'from-brand-blue via-brand-sky to-sky-300',
    count: 'Photos coming soon',
  },
  {
    id: 'awards',
    title: 'Award Presentations',
    subtitle: 'Prize giving day',
    icon: 'award',
    gradient: 'from-brand-gold via-amber-400 to-brand-orange',
    count: 'Photos coming soon',
  },
  {
    id: 'students',
    title: 'Students & Staff',
    subtitle: 'Our school family',
    icon: 'users',
    gradient: 'from-brand-orange via-rose-400 to-brand-gold',
    count: 'Photos coming soon',
  },
  {
    id: 'campus',
    title: 'Campus Activities',
    subtitle: 'Sports, drills & daily life',
    icon: 'activity',
    gradient: 'from-emerald-500 via-brand-sky to-brand-blue',
    count: 'Photos coming soon',
  },
];

/* ---------------------------------------------------------------------------
 * 6. Classes, subjects, grading scale
 * ------------------------------------------------------------------------ */
export const classes = [
  { id: 'nursery-a', name: 'Nursery A', level: 'Nursery' },
  { id: 'nursery-b', name: 'Nursery B', level: 'Nursery' },
  { id: 'primary-1', name: 'Primary 1', level: 'Primary' },
  { id: 'primary-2', name: 'Primary 2', level: 'Primary' },
  { id: 'primary-3', name: 'Primary 3', level: 'Primary' },
  { id: 'primary-4', name: 'Primary 4', level: 'Primary' },
  { id: 'primary-5', name: 'Primary 5', level: 'Primary' },
  { id: 'primary-6', name: 'Primary 6', level: 'Primary' },
  { id: 'jss-1', name: 'JSS 1', level: 'Junior Secondary' },
  { id: 'jss-2', name: 'JSS 2', level: 'Junior Secondary' },
  { id: 'jss-3', name: 'JSS 3', level: 'Junior Secondary' },
];

export const subjects = {
  western: [
    'English Language',
    'Mathematics',
    'Basic Science',
    'Basic Technology',
    'Social Studies',
    'Civic Education',
    'Creative Arts',
    'Physical & Health Education',
  ],
  islamiyya: [
    "Qur'an (Tahfiz)",
    'Tajweed',
    'Islamiyya Studies',
    'Islamic Studies',
    'Arabic Language',
    'Hausa Language',
  ],
  all: [
    'English Language',
    'Mathematics',
    'Basic Science',
    'Basic Technology',
    'Social Studies',
    'Civic Education',
    'Creative Arts',
    'Physical & Health Education',
    "Qur'an (Tahfiz)",
    'Tajweed',
    'Islamiyya Studies',
    'Islamic Studies',
    'Arabic Language',
    'Hausa Language',
  ],
};

/** CA is out of 40, Exam is out of 60, Total is out of 100. */
export const scoreLimits = { ca: 40, exam: 60, total: 100 };

/** Adjust these bands if the school uses a different scale. */
export const gradeScale = [
  { grade: 'A', min: 70, label: 'Excellent' },
  { grade: 'B', min: 60, label: 'Very Good' },
  { grade: 'C', min: 50, label: 'Good' },
  { grade: 'D', min: 45, label: 'Pass' },
  { grade: 'F', min: 0, label: 'Fail' },
];

export const gradeRemarks = {
  A: 'Excellent — keep it up.',
  B: 'Very good performance.',
  C: 'Good, but can improve.',
  D: 'Passed — more revision needed.',
  F: 'Failed — extra lessons required.',
};

export function gradeFor(total) {
  const band = gradeScale.find((g) => total >= g.min) || gradeScale[gradeScale.length - 1];
  return { ...band, remark: gradeRemarks[band.grade] };
}

/* ---------------------------------------------------------------------------
 * 7. Sessions & terms
 * ------------------------------------------------------------------------ */
export const sessions = ['2025/2026', '2026/2027', '2027/2028'];
export const terms = ['First Term', 'Second Term', 'Third Term'];
export const defaultSession = '2026/2027';
export const defaultTerm = 'First Term';

/* ---------------------------------------------------------------------------
 * 8. Students
 *    mealPlan: 'school' (School Meal Plan — 2 Meals/Day) | 'home' (Home Food)
 * ------------------------------------------------------------------------ */
export const students = [
  { id: 'AIW-2026-001', name: 'Aisha Muhammad Bello', gender: 'F', classId: 'jss-2', mealPlan: 'school', guardian: 'M. Bello', phone: '0803 111 2201', status: 'active' },
  { id: 'AIW-2026-002', name: 'Yusuf Abdullahi Danjuma', gender: 'M', classId: 'jss-2', mealPlan: 'home', guardian: 'A. Danjuma', phone: '0803 111 2202', status: 'active' },
  { id: 'AIW-2026-003', name: 'Fatima Sani Kachallah', gender: 'F', classId: 'jss-2', mealPlan: 'school', guardian: 'S. Kachallah', phone: '0803 111 2203', status: 'active' },
  { id: 'AIW-2026-004', name: 'Ibrahim Musa Suleiman', gender: 'M', classId: 'jss-1', mealPlan: 'school', guardian: 'M. Suleiman', phone: '0803 111 2204', status: 'active' },
  { id: 'AIW-2026-005', name: 'Zainab Aliyu Haruna', gender: 'F', classId: 'jss-1', mealPlan: 'home', guardian: 'A. Haruna', phone: '0803 111 2205', status: 'active' },
  { id: 'AIW-2026-006', name: 'Musa Bala Abubakar', gender: 'M', classId: 'jss-3', mealPlan: 'school', guardian: 'B. Abubakar', phone: '0803 111 2206', status: 'active' },
  { id: 'AIW-2026-007', name: 'Hauwa Idris Kwakwa', gender: 'F', classId: 'jss-3', mealPlan: 'school', guardian: 'I. Kwakwa', phone: '0803 111 2207', status: 'active' },
  { id: 'AIW-2026-008', name: 'Abdulrahman Nasiru Biki', gender: 'M', classId: 'primary-6', mealPlan: 'home', guardian: 'N. Biki', phone: '0803 111 2208', status: 'active' },
  { id: 'AIW-2026-009', name: 'Maryam Saidu Zaria', gender: 'F', classId: 'primary-6', mealPlan: 'school', guardian: 'S. Zaria', phone: '0803 111 2209', status: 'active' },
  { id: 'AIW-2026-010', name: 'Bashir Tijjani Kajuru', gender: 'M', classId: 'primary-5', mealPlan: 'school', guardian: 'T. Kajuru', phone: '0803 111 2210', status: 'active' },
  { id: 'AIW-2026-011', name: 'Amina Shehu Chanchangi', gender: 'F', classId: 'primary-5', mealPlan: 'home', guardian: 'S. Chanchangi', phone: '0803 111 2211', status: 'active' },
  { id: 'AIW-2026-012', name: 'Umar Kabiru Dattijo', gender: 'M', classId: 'primary-4', mealPlan: 'school', guardian: 'K. Dattijo', phone: '0803 111 2212', status: 'active' },
  { id: 'AIW-2026-013', name: 'Safiya Lawal Malali', gender: 'F', classId: 'primary-4', mealPlan: 'school', guardian: 'L. Malali', phone: '0803 111 2213', status: 'active' },
  { id: 'AIW-2026-014', name: 'Abubakar Sadiq Unguwar', gender: 'M', classId: 'primary-3', mealPlan: 'home', guardian: 'S. Unguwar', phone: '0803 111 2214', status: 'active' },
  { id: 'AIW-2026-015', name: 'Khadija Yusuf Tudun Wada', gender: 'F', classId: 'primary-3', mealPlan: 'school', guardian: 'Y. Tudun Wada', phone: '0803 111 2215', status: 'active' },
  { id: 'AIW-2026-016', name: 'Salisu Danlami Kaduna', gender: 'M', classId: 'primary-2', mealPlan: 'school', guardian: 'D. Kaduna', phone: '0803 111 2216', status: 'active' },
  { id: 'AIW-2026-017', name: 'Rukayat Abdulquadri', gender: 'F', classId: 'primary-2', mealPlan: 'home', guardian: 'A. Abdulquadri', phone: '0803 111 2217', status: 'active' },
  { id: 'AIW-2026-018', name: 'Nasiru Ahmad Kikinau', gender: 'M', classId: 'primary-1', mealPlan: 'school', guardian: 'A. Kikinau', phone: '0803 111 2218', status: 'active' },
  { id: 'AIW-2026-019', name: 'Salamatu Bello Muazu', gender: 'F', classId: 'primary-1', mealPlan: 'school', guardian: 'B. Muazu', phone: '0803 111 2219', status: 'active' },
  { id: 'AIW-2026-020', name: 'Hassan Aliyu Giwa', gender: 'M', classId: 'nursery-b', mealPlan: 'home', guardian: 'A. Giwa', phone: '0803 111 2220', status: 'active' },
  { id: 'AIW-2026-021', name: 'Zulaiha Ibrahim Kudan', gender: 'F', classId: 'nursery-b', mealPlan: 'school', guardian: 'I. Kudan', phone: '0803 111 2221', status: 'active' },
  { id: 'AIW-2026-022', name: 'Tijjani Uthman Sabon', gender: 'M', classId: 'nursery-a', mealPlan: 'school', guardian: 'U. Sabon', phone: '0803 111 2222', status: 'active' },
  { id: 'AIW-2026-023', name: 'Bilkisu Ishaq Barnawa', gender: 'F', classId: 'nursery-a', mealPlan: 'home', guardian: 'I. Barnawa', phone: '0803 111 2223', status: 'active' },
  { id: 'AIW-2026-024', name: 'Ismaila Garba Rigasa', gender: 'M', classId: 'primary-6', mealPlan: 'school', guardian: 'G. Rigasa', phone: '0803 111 2224', status: 'inactive' },
];

export function classNameOf(classId) {
  return classes.find((c) => c.id === classId)?.name || classId;
}

export function levelOf(classId) {
  return classes.find((c) => c.id === classId)?.level || '';
}

/* ---------------------------------------------------------------------------
 * 9. Teachers
 * ------------------------------------------------------------------------ */
export const teachers = [
  { id: 'TCH-001', name: 'Ustaz Fatima Yusuf', gender: 'F', role: 'teacher', subjects: ['Islamic Studies', "Qur'an (Tahfiz)", 'Arabic Language'], classes: ['jss-1', 'jss-2', 'jss-3'], phone: '0803 222 3301', status: 'active' },
  { id: 'TCH-002', name: 'Malam Abdullahi Suleiman', gender: 'M', role: 'teacher', subjects: ['Mathematics', 'Basic Science'], classes: ['jss-1', 'jss-2', 'jss-3'], phone: '0803 222 3302', status: 'active' },
  { id: 'TCH-003', name: 'Miss Grace Audu', gender: 'F', role: 'teacher', subjects: ['English Language', 'Social Studies'], classes: ['primary-5', 'primary-6'], phone: '0803 222 3303', status: 'active' },
  { id: 'TCH-004', name: 'Ustaz Ibrahim Kabir', gender: 'M', role: 'teacher', subjects: ['Tajweed', "Qur'an (Tahfiz)"], classes: ['primary-3', 'primary-4', 'primary-5', 'primary-6'], phone: '0803 222 3304', status: 'active' },
  { id: 'TCH-005', name: 'Malam Sani Bello', gender: 'M', role: 'teacher', subjects: ['Basic Technology', 'Civic Education'], classes: ['primary-1', 'primary-2', 'primary-3'], phone: '0803 222 3305', status: 'active' },
  { id: 'TCH-006', name: 'Hajiya Amina Sani', gender: 'F', role: 'teacher', subjects: ['Hausa Language', 'Creative Arts'], classes: ['nursery-a', 'nursery-b', 'primary-1'], phone: '0803 222 3306', status: 'active' },
  { id: 'TCH-007', name: 'Mr. Peter Oche', gender: 'M', role: 'teacher', subjects: ['Physical & Health Education'], classes: ['primary-4', 'primary-5', 'primary-6', 'jss-1', 'jss-2', 'jss-3'], phone: '0803 222 3307', status: 'active' },
  { id: 'TCH-008', name: 'Ustaza Hauwa Danjuma', gender: 'F', role: 'teacher', subjects: ['Islamiyya Studies', 'Arabic Language'], classes: ['nursery-a', 'nursery-b', 'primary-2'], phone: '0803 222 3308', status: 'active' },
];

/* ---------------------------------------------------------------------------
 * 10. Announcements (admin posts, everyone reads)
 * ------------------------------------------------------------------------ */
export const announcements = [
  {
    id: 'ann-1',
    title: 'First Term 2026/2027 begins Monday',
    body: 'Resumption is Monday 14th September. New uniform and textbooks lists are with the class teachers.',
    audience: 'Everyone',
    author: 'Malam Abdullahi Suleiman',
    date: '2026-09-08',
    pinned: true,
  },
  {
    id: 'ann-2',
    title: 'Meal plan subscription window is open',
    body: 'Parents who want the two-meals-a-day plan can subscribe before Friday. Sending food from home remains fully accepted.',
    audience: 'Parents',
    author: 'School Bursary',
    date: '2026-09-10',
    pinned: false,
  },
  {
    id: 'ann-3',
    title: 'Saturday Tahfiz grading for JSS students',
    body: 'Memorisation assessment for JSS 1 – JSS 3 holds this Saturday morning. Students should bring their Qur\'an and notebook.',
    audience: 'Students',
    author: 'Ustaz Fatima Yusuf',
    date: '2026-09-12',
    pinned: false,
  },
];

/* ---------------------------------------------------------------------------
 * 11. Attendance history (student view)
 * ------------------------------------------------------------------------ */
export const attendanceHistory = [
  { date: '2026-09-21', day: 'Monday', status: 'present', note: 'Full day' },
  { date: '2026-09-20', day: 'Sunday', status: 'present', note: 'Tahfiz + Islamiyya' },
  { date: '2026-09-19', day: 'Saturday', status: 'present', note: 'Tahfiz + Islamiyya' },
  { date: '2026-09-18', day: 'Friday', status: 'late', note: 'Arrived 8:25am' },
  { date: '2026-09-17', day: 'Thursday', status: 'present', note: 'Western + Tahfiz' },
  { date: '2026-09-16', day: 'Wednesday', status: 'present', note: 'Full day' },
  { date: '2026-09-15', day: 'Tuesday', status: 'present', note: 'Full day' },
  { date: '2026-09-14', day: 'Monday', status: 'absent', note: 'Sick — letter sent' },
  { date: '2026-09-13', day: 'Sunday', status: 'present', note: 'Tahfiz + Islamiyya' },
  { date: '2026-09-12', day: 'Saturday', status: 'present', note: 'Tahfiz + Islamiyya' },
  { date: '2026-09-11', day: 'Friday', status: 'present', note: 'Full day' },
  { date: '2026-09-10', day: 'Thursday', status: 'present', note: 'Western + Tahfiz' },
];

export const attendanceSummary = {
  totalDays: 120,
  present: 112,
  late: 5,
  absent: 3,
  get percentage() {
    return Math.round(((this.present + this.late) / this.totalDays) * 100);
  },
};

/* ---------------------------------------------------------------------------
 * 12. Term results (student view) — CA /40, Exam /60, Total /100
 * ------------------------------------------------------------------------ */
export const termResults = {
  studentId: 'AIW-2026-001',
  session: '2026/2027',
  term: 'First Term',
  subjects: [
    { subject: 'English Language', ca: 34, exam: 51, remark: 'Very good.' },
    { subject: 'Mathematics', ca: 37, exam: 55, remark: 'Excellent — keep it up.' },
    { subject: 'Basic Science', ca: 30, exam: 46, remark: 'Good.' },
    { subject: 'Basic Technology', ca: 28, exam: 44, remark: 'Good.' },
    { subject: 'Social Studies', ca: 32, exam: 48, remark: 'Very good.' },
    { subject: 'Civic Education', ca: 35, exam: 52, remark: 'Excellent — keep it up.' },
    { subject: "Qur'an (Tahfiz)", ca: 39, exam: 58, remark: 'Excellent — keep it up.' },
    { subject: 'Tajweed', ca: 36, exam: 54, remark: 'Excellent — keep it up.' },
    { subject: 'Islamic Studies', ca: 33, exam: 50, remark: 'Very good.' },
    { subject: 'Arabic Language', ca: 31, exam: 47, remark: 'Very good.' },
    { subject: 'Hausa Language', ca: 30, exam: 45, remark: 'Good.' },
    { subject: 'Creative Arts', ca: 38, exam: 56, remark: 'Excellent — keep it up.' },
  ],
  teacherRemark: 'Aisha is disciplined, punctual and leads the class in Tahfiz. Continue the same way.',
  formTeacher: 'Ustaz Fatima Yusuf',
};

/* ---------------------------------------------------------------------------
 * 13. Demo accounts for Phase 1 login (no backend auth yet)
 * ------------------------------------------------------------------------ */
export const demoAccounts = {
  admin: {
    id: 'ADM-001',
    role: 'admin',
    roleLabel: 'Administrator',
    name: 'Malam Abdullahi Suleiman',
    email: 'admin@alilmu.edu.ng',
    subtitle: 'School Administration',
    initials: 'AS',
  },
  teacher: {
    id: 'TCH-001',
    role: 'teacher',
    roleLabel: 'Teacher',
    name: 'Ustaz Fatima Yusuf',
    email: 'fatima.yusuf@alilmu.edu.ng',
    subtitle: 'JSS 1 – JSS 3 · Islamiyya & Tahfiz',
    assignedClasses: ['jss-1', 'jss-2', 'jss-3'],
    subjects: ['Islamic Studies', "Qur'an (Tahfiz)", 'Arabic Language', 'Tajweed'],
    initials: 'FY',
  },
  student: {
    id: 'AIW-2026-001',
    role: 'student',
    roleLabel: 'Student / Parent',
    name: 'Aisha Muhammad Bello',
    email: 'aisha.bello@alilmu.edu.ng',
    subtitle: 'JSS 2 · 2026/2027',
    classId: 'jss-2',
    mealPlan: 'school',
    guardian: 'M. Bello',
    initials: 'AB',
  },
};

/* ---------------------------------------------------------------------------
 * 14. Derived helpers used across dashboards
 * ------------------------------------------------------------------------ */
export function mealPlanLabel(plan) {
  return plan === 'school' ? 'School Meal Plan — 2 Meals/Day' : 'Home Food';
}

export function mealPlanCounts(list = students) {
  const school = list.filter((s) => s.mealPlan === 'school').length;
  const home = list.filter((s) => s.mealPlan === 'home').length;
  return { school, home, total: school + home };
}

export function studentsInClass(classId, list = students) {
  return list.filter((s) => s.classId === classId && s.status === 'active');
}

export function teacherStats(teacher = demoAccounts.teacher) {
  const assigned = teacher.assignedClasses || [];
  const totalStudents = assigned.reduce((sum, id) => sum + studentsInClass(id).length, 0);
  return {
    assignedClasses: assigned.length,
    totalStudents,
    todayAttendance: 94,
    pendingGrades: 6,
  };
}
