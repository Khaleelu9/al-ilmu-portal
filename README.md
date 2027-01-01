# Al-Ilmu Wat-Taqwa Islamic Foundation — Website and School Portal

Public website and multi-role school management portal for **Al-Ilmu Wat-Taqwa Islamic Foundation** (مؤسسة العلم والتقوى الإسلامية).

- **Live:** https://khaleelu9.github.io/al-ilmu-portal/
- **Repository:** https://github.com/Khaleelu9/al-ilmu-portal
- **Frontend:** React 19 + Vite + Tailwind CSS v4
- **Backend:** Supabase Auth, PostgreSQL, Row Level Security, Storage and Edge Functions

The public homepage is accessible without signing in. Admission, activation and role portals use the Supabase backend when configured.

## Local development

```bash
npm ci
cp .env.example .env
```

Set these values in the local `.env` file using the public project URL and anon key from the correct Supabase project:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Then run:

```bash
npm run dev
npm run build
npm run preview
```

Never put a Supabase service-role key in `.env` values prefixed with `VITE_`, frontend code, browser storage or public GitHub files.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Public trilingual homepage (English, Hausa and Arabic/RTL) |
| `/apply` | Public admission application |
| `/activate` | Private activation-code flow for verified existing students |
| `/login` | Supabase authentication |
| `/reset-password` | Password recovery |
| `/dashboard` | Administrator dashboard |
| `/dashboard/admissions` | Application review, assessment, fee-track and class confirmation |
| `/dashboard/students` | Student directory and records |
| `/dashboard/staff` | Staff records |
| `/dashboard/classes` | Classes and sections |
| `/dashboard/attendance` | Attendance management |
| `/dashboard/timetable` | Timetable management |
| `/dashboard/accounts` | School account provisioning and activation |
| `/dashboard/operations` | Invoices, payments, fee catalogue, results, meals and announcements |
| `/teacher` | Teacher portal |
| `/parent` | Parent portal and linked child spaces |
| `/student` | JSS student portal |

## Supabase setup

The base schema and migrations are stored under `supabase/`.

If the base schema has not been applied, first inspect the target project and apply `supabase/schema.sql` only after confirming it is the correct empty/new project. For the existing project, verify migration history and take a backup before production changes.

Apply these migrations in order:

1. `supabase/migrations/20261231_security_hardening.sql`
2. `supabase/migrations/20261231_multi_role_core.sql`
3. `supabase/migrations/20261231_lifecycle_and_feeding.sql`
4. `supabase/migrations/20270101_official_2026_2027_fee_catalog.sql`

Deploy all three Edge Functions:

- `provision-school-account`
- `issue-activation-code`
- `activate-family-code`

See [supabase/DEPLOYMENT_GUIDE.md](supabase/DEPLOYMENT_GUIDE.md) for the deployment order, configuration and production checks.

The GitHub Pages build reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from GitHub Actions repository secrets. Only the public anon key belongs in the browser bundle; RLS must protect every private record.

## Admission and account rules

- Public applications remain pending until management reviews and approves them.
- Approval creates one official student record and keeps portal access locked until required fee verification.
- Nursery and Primary students use parent accounts only.
- JSS 1–3 students may have a separate student account in addition to the parent account.
- Existing students are linked through private, expiring, single-use activation codes.
- One parent account may link multiple verified children.
- Teachers use individual accounts and class-scoped access.

## 2026/2027 school fees

The official fee catalogue is sourced from the owner-supplied `AL-ILMU-BREAK-DOWN- 2026-2027.pdf`. The migration stores the published totals and available itemisation, marks optional items as unselected by default, and preserves arithmetic discrepancies for management review.

Fee-track and fee-level assignments are separate from the student's educational class. The administrator assigns them during admission approval or when updating existing student records.

Disputed totals cannot be used to generate official invoices until an administrator confirms them. The First Bank account name appears differently on page 1 and pages 2–4 of the source PDF; the bank instruction remains hidden from parents until the exact registered account name is confirmed by management.

Online payment processing is not connected. Payments are recorded and verified by authorised school administrators.

## School identity

- **Official name:** Al-Ilmu Wat-Taqwa Islamic Foundation
- **Arabic:** مؤسسة العلم والتقوى الإسلامية
- **Motto:** Acquisition of Knowledge Before Implementation · العلم قبل العمل
- **Address:** No. 24 Ahmadu Chanchangi Road, Kinkinau, Kaduna South, Kaduna State, Nigeria
- **Official phone numbers:** 07066434282 · 08032381236 · 07081895151
- **Education levels:** Nursery, Primary 1–5 and JSS 1–3. Do not advertise Primary 6 or Senior Secondary School.
- **Feeding:** Two cooked meals daily; optional subscription, or parents may send food from home.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml` and deploys the frontend to GitHub Pages. This frontend deployment is separate from Supabase migration and Edge Function deployment. A successful Pages workflow alone does not prove the backend is operational.
