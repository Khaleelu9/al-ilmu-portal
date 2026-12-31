# Project State — Master Redesign Handoff

**Date:** 31 December 2026
**Branch:** `design/master-redesign` (created from `main` at `29c1459`)
**Project root:** `C:\Users\Ibahr\DevelopmentAssistant\al-ilmu-portal`
**Status:** Stage 1 → 3 complete, verified, merged into `main` and deployed to GitHub Pages (31 December 2026, with explicit approval). The favicon was also fixed to use multi-size PNG/ICO icons generated from the official badge; the old interim `logo.svg` is no longer an icon candidate.

---

## 1. What was delivered

### Stage 1 — Audit (`STAGE1_AUDIT.md`)
Verified the React 19 + Vite 8 + Tailwind v4 (`@tailwindcss/vite`) + HashRouter stack, Supabase Auth/RLS schema, official badge, verified identity facts, and the split between public and restricted surfaces. Documented every fact that must not be invented and the tools available for verification.

### Stage 2 — Visual manifesto (`VISUAL_DESIGN_MANIFESTO.md`)
Defined the editorial "scholarly folio" art direction: parchment/paper surface rhythm, exact HEX token roles, Newsreader/Amiri display with Inter/Noto Naskh Arabic body and Plus Jakarta Sans UI, hairline rules, distinct programme identities, and reduced-motion-safe interaction.

### Stage 3 — Implementation
- **Trilingual public site (`en` / `ha` / `ar`)** with true document-level RTL on public routes and `/login`; `EN · HA · عربي` switcher persisted in `localStorage['aiwt_lang']`. `DashboardLayout` is explicitly `dir="ltr"` so admin screens never flip.
  - `src/i18n/dictionaries.js` — 204 keys per language, parity verified.
  - `src/context/LanguageContext.jsx` — language state, `document.documentElement.lang` / `dir`, localStorage persistence.
- **Exact public identity in `src/lib/siteIdentity.js`**: `Al-Ilmu Wat-Taqwa Islamic Foundation`, `مؤسسة العلم والتقوى الإسلامية`, `Acquisition of Knowledge Before Implementation.`, `العلم قبل العمل`, `Makarantar Musulunci da ilimi da aiki da shi.`, `No. 24 Ahmadu Chanchangi Road, Kinkinau, Kaduna South, Kaduna State, Nigeria.` The badge art prints "Kikinanu"; the badge itself is untouched and public text uses `Kinkinau`.
- **13 editorial homepage sections** in `src/components/home/` composed by `src/pages/LandingPage.jsx` (plus sticky `Navbar` and `Footer` in `PublicLayout`): Hero, Identity + trilingual motto plaque, Philosophy, Western Education (3-stage ARIA tablist), Islamiyya (two-division diptych), Tahfiz (medallion band), Weekly Rhythm, Development Continuum, Photo Plates, Calendar Ledger, Admissions, FAQ accordion, Contact. Seven superseded English-only components were deleted.
- **Design isolation**: `src/index.css` imports `src/styles/public-editorial.css` first via `@import`, so forced `.dark` on `<html>` changes zero public styles while the dashboard theme toggle continues to work. Explicit-hex tokens avoid Tailwind `oklch` drift on the public site.
- **Honesty**: contact details are clearly marked placeholders in one `PUBLIC_CONTACT` object (`src/lib/publicContact.js`); photo frames, calendar dates, mission/vision, and policies are explicitly labelled as awaiting school administration confirmation. No invented history, statistics, testimonials, fees, schedules, or stock photographs.
- **Preserved untouched**: original badge `public/logo.png` (479×512 PNG, also favicon), `/login`, `/reset-password`, `/dashboard`, auth, Supabase services, routes, and forms.

---

## 2. Verification evidence (production build + `vite preview` on port 4174)

| Suite | Result | Coverage |
| --- | --- | --- |
| `npm run build` | PASS | Clean production bundle (one pre-existing chunk-size advisory for the single JS bundle). |
| `stage3_qa.cjs` | **44 / 44 PASS** | Exact identity strings, authentic programme names, no SSS advertised, 13 section anchors, 479×512 badge, EN/HA/AR switching and RTL, keyboard ARIA tabs, FAQ accordion, dropdown/Escape, forced `.dark` immunity (0 computed-style changes), WCAG AA contrast, zero horizontal overflow at 375/390/768/1440 EN and 375/1440 AR, mobile drawer, login route, 0 console errors, 0 failed requests. |
| `phase1_check.cjs` | **29 / 29 PASS** | Updated for the exact motto/Arabic name and trilingual switcher; setup gate / real login form, 404, mobile, no light text on light backgrounds, 0 console errors, 0 failed requests (with real `.env`). |
| `phase1_dash_check.cjs` | **92 / 92 PASS** | Full admin dashboard regression with mocked Supabase (students, staff, classes, attendance, timetable, print docs, dark mode, mobile). Test harness now sets the auth storage key for the configured project as well as the dummy project. |
| `stage3_motion_check.cjs` | **9 / 9 PASS** | `prefers-reduced-motion: reduce` disables medallion animation, reveal transforms, transitions, and smooth scrolling; section jumps are immediate. |
| `stage3_visual_audit.cjs` | **0 overflow / 0 clipped text** | Six scenarios: 1440 EN, 1440 AR, 768 EN, 390 EN, 375 EN, 375 AR. Arabic display headings verified as Amiri in both EN→AR and initial AR loads. |

Screenshots: `C:\Users\Ibahr\AppData\Local\Temp\opencode\stage3_shots\` (1440 EN/HA/AR fold + full, 390/375/768 EN, 375 AR, mobile drawer, login AR).

---

## 3. Limitations and open decisions

- **Placeholder data**: `PUBLIC_CONTACT` email, phone, office hours, and social labels are placeholders. `src/data/mockData.js` still carries a legacy phone number (`0803 877 3488`) — replace the placeholders only after Ibrahim confirms the correct public details.
- **Hausa and Arabic translations** beyond the officially supplied motto and Arabic name are localisations prepared for this design and need native reviewer sign-off.
- **Photographs, calendar dates, mission/vision, policies**: intentionally omitted or labelled as placeholders until the school administration supplies verified material.
- **Verification method**: screenshots were checked by DOM geometry, computed styles, and Pillow numeric band statistics rather than visual image reading in this environment.
- **Unrelated open thread**: Arabic dictation on the laptop Jabir voice page still needs a real check (status line and output text if it misbehaves).

---

## 4. Handoff / next step

Merged into `main` with the parallel `440fe9d` multi-role portal commit preserved (no force-push), and deployed by `.github/workflows/deploy.yml`. To update the site later, commit on `main` and push; no further deploy is pending.
