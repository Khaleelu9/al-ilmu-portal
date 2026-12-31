# Stage 1 — Project Audit & Capability Verification

**Date:** 31 December 2026
**Checked-out branch:** `design/master-redesign` (checkpoint from `main` at `29c1459`)
**Project root:** `C:\Users\Ibahr\DevelopmentAssistant\al-ilmu-portal`

---

## 1. Actual project condition

| Area | Finding |
| --- | --- |
| Stack | React 19 + Vite 8 + Tailwind CSS v4 (`@tailwindcss/vite`), `react-router-dom` 7 (`HashRouter`), `lucide-react`, `@supabase/supabase-js`. **JavaScript (`.jsx`), not TypeScript** — there is no `tsconfig`, no `.ts`/`.tsx` files, and no `tsc` script. |
| Scripts | `dev`, `build`, `preview` only. No lint, test or typecheck scripts in `package.json`. |
| Deploy | `.github/workflows/deploy.yml` builds with `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` repository secrets and deploys `dist/` to GitHub Pages on push to `main`. Relative `base: './'` in production. |
| Public surface | `src/pages/LandingPage.jsx` composes 8 English-only homepage components in `src/components/home/`; chrome in `PublicLayout.jsx` (`Navbar` + `Footer`). |
| Restricted surface | `/login`, `/reset-password`, and `/dashboard` (admin-only guard in `App.jsx`) with 7 admin pages, `AuthContext`, `ThemeContext`, `ToastProvider`, and 6 Supabase service modules. Private dashboards are **not** linked as homepage content; only `Portal Login` → `/login` is public. |
| Auth / database | Real Supabase Auth (PKCE, email + password, password reset, profile `role`), RLS-protected 13-table schema in `supabase/schema.sql`, private photo buckets with signed URLs. `.env` holds real keys locally (gitignored); SetupGate renders when keys are absent. |
| Assets | `public/logo.png` — official badge from Ibrahim's Desktop, trimmed and optimised (479×512 PNG, 103,316 bytes), also used as favicon. `public/logo.svg` is a fallback vector. **No photographs, no other images** anywhere in `public/`. |
| Identity strings | `src/lib/siteIdentity.js` is the public single source of truth. It currently differs from the master mission in three places: Arabic name (`مدرسة العلم والتقوى الإسلامية` vs required `مؤسسة العلم والتقوى الإسلامية`), Hausa motto (`Makarantar ilimi da aiki da shi` vs `Makarantar Musulunci da ilimi da aiki da shi.`), English motto capitalisation/period. `src/data/mockData.js` (portal-only) also carries older strings and must not be mixed into public copy. |
| Language / RTL | **No language dictionaries, no i18n library, no EN/HA/AR switcher.** Only isolated `lang="ar" dir="rtl"` spans (motto, Islamiyya division names, student Arabic names). `src/index.css` defines `[lang="ar"]` and `.arabic` with Amiri / Noto Naskh Arabic. There is no RTL document flow. |
| Design tokens | `src/index.css` uses Tailwind v4 `@theme` with legacy portal tokens (navy `#0F2A4A`, emerald `#059669`, gold `#D97706`). Homepage components hardcode a separate milk/dark-ash/sky/green palette with many repeated `rounded-2xl` white cards, glass pills, blurred blobs, and identical icon-card rows. |
| Docs | `README.md` and `PHASE1_COMPLETION_REPORT.md` describe Phase 1/2 and are partly outdated (they still mention demo logins and SS 3). No `docs/design/` directory existed. |
| Browser QA | Playwright installed at `C:/Users/Ibahr/DevelopmentAssistant/content/jungle_cabin_3d/node_modules/playwright` (`channel: 'chrome'`). Existing suites in `C:\Users\Ibahr\AppData\Local\Temp\opencode\`: `phase1_check.cjs` (28–29 landing/login/mobile/contrast checks), `phase1_dash_check.cjs` (92 dashboard checks with mocked Supabase), `home_shots.cjs`, `logo_check.cjs`. No `axe-core` or `lighthouse` package is installed anywhere in the workspace. |

## 2. Tool verification (no installations needed)

- `node v24.19.0`, `npm 11.17.0`, `python 3.12.0` (Pillow 12.3.0 for image verification).
- Playwright + Chrome channel verified working in prior runs; `npx vite preview --port 4174 --strictPort --host 127.0.0.1` works as a standalone background command.
- `websearch` returned no results in this environment; `webfetch` succeeded for institutional references (Aga Khan University, University of Oxford, IIIT Hyderabad). Design research therefore used direct page inspection rather than search results.
- TypeScript: **not configured** — `tsc` cannot be run against this JS codebase without adding a toolchain and files. Verified via `node_modules/.bin` that no `tsc` binary is present. Accessibility and performance are checked with direct DOM/computed-style audits plus Playwright; installing Lighthouse/axe is unnecessary and avoided.

## 3. Verified facts safe to publish

- Exact name, Arabic name, English/Arabic/Hausa motto, and full address as given in the master mission (`Kinkinau` confirmed by Ibrahim; badge stays untouched even though the badge art prints "Kikinanu").
- Three programmes: Western Education (Nursery, Primary, JSS 1–3 — **no SSS**), Islamiyya, Tahfiz.
- Authentic names to preserve: `Islamiyyah for Ummahaat`, `Al-Mutawassit`, `Tarbiyyah Wat Tasfiyyah`, `Conventional Education`, `Islamiyyat`, `Tahfiz`.
- Islamiyya's two strictly separated divisions: `القسم الابتدائي` and `القسم المتوسط`.
- Weekly rhythm from `src/data/mockData.js`: Mon–Wed Western; Thu Western then Tahfiz; Fri Western only; Sat–Sun Tahfiz opens the day followed by Islamiyya only.
- Active session `2026/2027` (from `siteIdentity.js` and `supabase/schema.sql`).
- Official badge (`public/logo.png`).

## 4. Things that must NOT be invented

No founding year, history, enrolment counts, exam results, awards, staff qualifications, facilities, photographs, fees, uniform/feeding/school-hour policies, term dates, admission deadlines, or official mission/vision prose that the school has not supplied. Every unavailable detail is either omitted or explicitly labelled as awaiting school administration confirmation.

## 5. Important limitations

1. **No institutional photography exists.** The hero and programme compositions use the verified badge, editorial typography, and purposeful SVG geometric linework; photography slots are explicitly marked placeholders.
2. **Contact details in the public footer are placeholders** (`CONTACT` object in `Footer.jsx`). `mockData.js` contains `0803 877 3488`, which can replace the placeholder once Ibrahim confirms it for public use.
3. **Hausa and Arabic translations beyond the officially supplied motto** are localisations prepared for this design; they need a native reviewer's sign-off before being treated as official school statements.
4. **No TypeScript or automated unit-test runner** exists in this project; verification uses the real production build, Playwright end-to-end suites, DOM contrast/a11y audits, and visual screenshot inspection.
5. **Parallel PRs** were merged on `main` earlier; we never force-push and this work stays on `design/master-redesign` until Ibrahim explicitly authorises pushing or deploying.

## 6. Checkpoint

- Branch created: `design/master-redesign` from `29c1459` before any redesign edits.
- Working tree clean at checkpoint.
