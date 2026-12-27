# Al-Ilmu Wat-Taqwa Islamic Foundation — School Portal (Phase 1)

Responsive glassmorphism frontend for **Al-Ilmu Wat-Taqwa Islamic Foundation**
(badge name: **Al-Ilmu Wat-Taquwa Schools** / Arabic: **مدرسة العلم والتقوى الإسلامية** /
Hausa: *Makarantar Musulunci*).

Built with **React + Vite + Tailwind CSS v4**, `react-router-dom` and `lucide-react`.
**No backend** — every record lives in `src/data/mockData.js`.

---

## Getting started

```bash
cd al-ilmu-portal
npm install
npm run dev
```

Then open the URL Vite prints (usually <http://localhost:5173>).

Other scripts:

```bash
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

---

## Routes

| Route | Description |
| --- | --- |
| `/` | Public landing page (hero, legacy, programs, schedule, feeding, gallery, contact) |
| `/login` | Role switcher: Student / Parent · Teacher · Admin, with a demo-login button |
| `/dashboard/admin` | Stats, feeding split, session & term, user management, announcements |
| `/dashboard/teacher` | Stats, daily attendance (Mon–Sun), CA / exam grade entry |
| `/dashboard/student` | Profile + meal badge, attendance, weekly timetable, term results (printable) |
| `/dashboard/profile` | Role-aware profile page |
| `*` | 404 |

### Demo logins
No password is checked in Phase 1 — use the **“Demo login → …”** button on `/login`.

---

## Where things live

```
src/
├── components/
│   ├── common/        Logo, GlassCard, StatCard, StatusBadge, SectionHeading, Toast
│   ├── home/          Navbar, Hero, AboutLegacy, Programs, WeeklyScheduleSection,
│   │                  FeedingSection, GalleryPreview, AdmissionCallout, Footer
│   ├── schedule/      ScheduleGrid (shared: landing page + student dashboard)
│   └── dashboard/     Sidebar, DashboardHeader, admin/, teacher/, student/
├── context/           AuthContext (Phase 1 demo session, localStorage-backed)
├── data/mockData.js   ← ALL mock data; swap for Supabase / MongoDB later
├── layouts/           PublicLayout, DashboardLayout
├── lib/logo.js        logo.png → logo.svg fallback
└── pages/             Landing, Login, NotFound, Profile, admin/, teacher/, student/
```

---

## The logo

Place the official badge at **`public/logo.png`** — it is used everywhere
automatically (navbar, hero, login, favicon, sidebar).

Until that file exists the app falls back to **`public/logo.svg`**, a vector
recreation of the badge, so nothing ever renders as a broken image.

---

## School facts encoded in the app

- **Address:** No. 24 Ahmadu Chanchangi Road, Kikinau / Phase 1, Unguwar Muazu
  (near Tudun Wada West), Kaduna South, Kaduna State, Nigeria
- **Phone:** 0803 877 3488
- **Levels:** Nursery, Primary, JSS 1 – JSS 3 — **no Senior Secondary (SS)**
- **Week:** Mon–Wed Western · Thu Western + Tahfiz · Fri Western only ·
  Sat–Sun Tahfiz (opens the day) + Islamiyya only
- **Feeding:** two cooked meals daily; the meal plan is **optional** —
  parents may subscribe *or* send food from home
- **Motto:** *Acquisition of knowledge before implementation* /
  *Makarantar ilimi da aiki da shi* / *العلم قبل العمل*

---

## Connecting a backend later

1. Keep the data shapes exported from `src/data/mockData.js`.
2. Replace each export with a fetch/Supabase query returning the same shape.
3. Swap `signIn()` in `src/context/AuthContext.jsx` for real session handling.

No component needs to change.
