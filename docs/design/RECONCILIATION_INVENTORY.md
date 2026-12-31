# Reconciliation inventory — master mission (31 December 2026)

Checkpoint branch: `checkpoint/master-mission-20261231` (`114d069`).
Working branch: `mission/complete-reconciliation`.
No force-push; existing history and uncommitted work preserved.

## Remote backend verification (anonymous REST + Edge Function probe)

Target: `https://xrqvmrwlpfqjssvnbauf.supabase.co` (from `.env`, keys never printed).
- Base schema (`schema.sql`) tables exist: `profiles`, `sections`, `classes`, `students`, `staff`, `staff_class_assignments`, `attendance`, `fee_payments`, `examinations`, `activities`, `subjects`, `academic_sessions`, `admission_counters` all return `401/42501` for `anon` (privilege denied, table present).
- `20261231_multi_role_core.sql` tables are **NOT deployed**: `teacher_staff_links`, `parent_student_links`, `student_profile_links`, `student_results`, `fee_invoices`, `announcements` return `404/PGRST205`.
- `provision-school-account` Edge Function is **NOT deployed** (`404 NOT_FOUND` on OPTIONS).
- Conclusion: remote Supabase is Phase 1 admin-only. Migrations and Edge Functions in the repo are code, not live infrastructure. No destructive SQL was run; no service-role key was requested or used.

## Feature inventory

| Area | Feature | Status | Action |
| --- | --- | --- | --- |
| Public identity | Official badge, name, Arabic name, mottos, address, trilingual EN/HA/AR, true RTL | KEEP | Preserve exact strings and `public/logo.png`; favicon fixed and deployed |
| Public homepage | Hero, identity, philosophy, Western stages (distinct), Islamiyya, Tahfiz, weekly rhythm, development continuum, photo placeholders, calendar, admissions steps, FAQ, contact, footer | KEEP | Preserve 13 sections; no duplicate sections |
| Public homepage | Original feeding/meals section (deleted in `fd9734b`) | RESTORE | Rebuild in current editorial design with EN/HA/AR, two cooked meals daily, optional plan, food from home allowed; add nav anchor |
| Public homepage | Original promotional/admission callout (deleted in `dcc66f5`) | RESTORE | Rebuild as concise closing admission CTA, without SS/Primary 6 or invented offers |
| Public homepage | Primary 1–5 structure | REPAIR | Dictionary says `Primary 1 – Primary 6`; seed has Primary 6 and SS 1–3; fix copy and mark inactive in DB (non-destructive) |
| Public homepage | Real school photographs | IMPLEMENT (blocked on owner) | No verified school photos in repo, Git history or accessible folders (31 WhatsApp images are unverified screenshots/messages); keep labelled placeholders and list exact photos needed |
| Public admission | Public application form → pending → review → interview/assessment → class confirm/change → approval → official record + accounts → payment-gated activation | IMPLEMENT | New `admission_applications` table + `/apply` page + admin review/approve workflow + Edge Function account provisioning gate |
| Accounts | Admin, teacher, parent, student roles; `App.jsx` route guards; `RolePortalPage.jsx`; `AccountsPage.jsx` invitation form | COMPLETE | Extend invitation/activation to handle existing students, payment gate, JSS student account |
| Accounts | Existing-student secure activation (private single-use expiring codes, first child creates reusable parent account, add more codes in-account, JSS student prepared) | IMPLEMENT | New `activation_codes` table + `/activate` page + `activate-family-code` Edge Function |
| Student ID | Collision-resistant DB-generated internal ID (`STU-000001`), separate from future official admission number | IMPLEMENT | Add `student_code` sequence/trigger; stop auto-assigning `admission_no` for new rows (legacy kept) |
| Parent portal | Child switching, fees/invoices/payments, notifications, profile, meal subscription | COMPLETE | Extend `RolePortalPage.jsx`; add notification centre + meal choice |
| Teacher portal | Individual logins, assigned classes, roster, attendance + history, result drafts, announcements | COMPLETE | Extend `RolePortalPage.jsx` with history/timetable/notifications/profile; no offline claim |
| Student portal | Own data only, published results, attendance, timetable, announcements, notifications | COMPLETE | Extend `RolePortalPage.jsx` |
| Admin portal | Students, staff, classes, attendance, timetable, accounts, operations, profile | COMPLETE | Add admissions review, activation codes, fee structures/receipts, meals, notifications |
| Fees | `fee_payments` + `fee_invoices` + admin record + family read | COMPLETE | Add `fee_structures`, invoice allocation, admin verification flag, receipt view, clear "online payment not connected" state |
| Meals | Feeding policy public section | RESTORE | Add public section + `meal_subscriptions` table + admin/parent management, no invented prices/menus |
| Notifications | `announcements` role-targeted read; no read/unread centre | IMPLEMENT | Add `notifications` table + in-app centre; no fake email/SMS/WhatsApp delivery |
| Security | RLS, RBAC, private photo buckets, audit `activities` (students/staff) | COMPLETE | Extend RLS/audit to new tables; secure activation hash; no secrets in frontend |
| Structure/seed | Primary 6 and SS 1–3 present in `schema.sql` | REPAIR | Additive migration sets `is_active = false` (reversible, non-destructive) |
| Tests | `stage3_qa.cjs` 44/44, `phase1_check.cjs` 29/29, `phase1_dash_check.cjs` 92/92, `stage3_motion_check.cjs` 9/9 | KEEP + EXTEND | Add suites for restored sections, Primary 1–5, admission/activation UI, RTL, portals |

## Consolidation decisions
- No second homepage, no second admissions section, no duplicate photos or logo files, no duplicate student/fee/notification tables.
- All new database objects live in one versioned additive migration `supabase/migrations/20261231_lifecycle_and_feeding.sql`, applied after the two existing migrations.
- Existing `OperationsPage.jsx` is extended rather than replaced by parallel fee/announcement pages.
- Existing `RolePortalPage.jsx` is extended for parent/teacher/student rather than adding three new pages.
