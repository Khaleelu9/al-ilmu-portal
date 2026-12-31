# Supabase deployment and production verification

This guide applies only to `Khaleelu9/al-ilmu-portal` and its existing Supabase project. Do not apply it to the separate public-website repository.

## 1. Before production changes

1. Confirm the Supabase project reference from the existing `VITE_SUPABASE_URL`.
2. Confirm the dashboard is open on that exact project.
3. Create and verify a database backup before applying migrations.
4. Inspect the existing schema and migration history. Do not assume that a SQL file in Git is already deployed.
5. Never place a service-role key in the frontend, GitHub Pages secrets, or repository files.

## 2. Database migration order

The existing base schema must already be present. Then apply these migrations in order, each as a complete file:

1. `supabase/migrations/20261231_security_hardening.sql`
2. `supabase/migrations/20261231_multi_role_core.sql`
3. `supabase/migrations/20261231_lifecycle_and_feeding.sql`
4. `supabase/migrations/20270101_official_2026_2027_fee_catalog.sql`

The last migration adds the official 2026/2027 fee catalogue, line items, and bank-payment instructions. It preserves the two account-name variants from the source PDF and marks the bank instruction unverified. It also flags printed totals whose component sums disagree. Do not issue invoices from fee schedules marked `requires_confirmation = true` until management resolves them.

The base schema file is `supabase/schema.sql`. Do not rerun it blindly against a live school database; first inspect its objects and the actual migration history.

After each migration, verify the expected tables, columns, indexes, constraints, policies and seed rows. Confirm that 2026/2027 is the active academic session.

## 3. Edge Functions

Deploy all three functions:

- `provision-school-account`
- `issue-activation-code`
- `activate-family-code`

Example CLI commands after authenticating and linking the verified project:

```bash
supabase login
supabase link --project-ref YOUR_VERIFIED_PROJECT_REF
supabase functions deploy provision-school-account
supabase functions deploy issue-activation-code
supabase functions deploy activate-family-code
```

The functions use Supabase's server-provided `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` environment variables. Never copy the service-role key into frontend code or commit it.

Set the exact production origin and invitation redirect:

```bash
supabase secrets set ALLOWED_ORIGIN=https://khaleelu9.github.io
supabase secrets set INVITE_REDIRECT_URL=https://khaleelu9.github.io/al-ilmu-portal/
```

Do not invent or expose credentials. Verify each function's deployment status and inspect logs for errors without printing secrets.

## 4. Authentication and GitHub Pages

In Supabase Authentication → URL Configuration:

- Site URL: `https://khaleelu9.github.io/al-ilmu-portal/`
- Allowed redirect URL: `https://khaleelu9.github.io/al-ilmu-portal/`
- Keep only the intended authentication providers enabled.
- Do not enable unrestricted public student/parent signup.
- Confirm invitation and password-reset redirects return to the correct deployed routes.

The GitHub Pages workflow builds with these repository Actions secrets:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The anon key is intended for browser use and is safe only when database permissions and RLS are correctly configured. No service-role key belongs in GitHub Pages.

## 5. Official bank instructions and fee discrepancies

The 2026/2027 PDF lists First Bank Nigeria PLC, account `5601784051`, but prints two account names:

- Page 1: `AL-ILMU WAT-TAQWA SCHOOL`
- Pages 2–4: `AL-ILMU WAT-TAQWA ISLAMIC FOUNDATION`

The migration stores both names and leaves `is_verified = false`. Do not present this as a verified payment destination until management confirms the bank-registered name.

The following totals require management confirmation because the printed total and itemised components differ:

- Integrated returning Primary, first term: printed ₦125,000 with feeding; components sum to ₦123,500.
- Islamiyyah returning Nursery, first term: printed ₦17,000; components sum to ₦17,500.
- Islamiyyah returning Primary, first term: printed ₦22,500; components sum to ₦21,500.
- Islamiyyah returning Primary, second and third terms: printed ₦11,000; supplied component sum is ₦11,500.
- Tahfeez/Ummahat new intake: all four printed totals are ₦500 below the supplied component sums.

Preserve printed values and calculated values separately. Do not silently correct the source or generate invoices using disputed totals.

## 6. Production verification checklist

Use controlled test accounts and test records. Do not send real invitations or notifications to people without approval.

- [ ] Confirm migrations are applied to the intended project.
- [ ] Confirm all three Edge Functions are deployed.
- [ ] Confirm RLS is enabled and policies are active on all new tables.
- [ ] Confirm public visitors can submit admission applications but cannot read applications.
- [ ] Confirm only administrators can review/approve applications and issue activation codes.
- [ ] Confirm activation codes are hashed, expiring and single-use.
- [ ] Confirm parent-child links prevent cross-family access.
- [ ] Confirm teacher access is limited to assigned classes.
- [ ] Confirm student access is limited to the student's own published information.
- [ ] Confirm portal activation remains blocked until the required approval and verified-fee conditions are met.
- [ ] Confirm fee schedules and item lines match the official 2026/2027 source.
- [ ] Confirm disputed fee schedules are blocked from automatic invoicing.
- [ ] Confirm unverified bank instructions are not shown as approved payment instructions.
- [ ] Confirm payment records and receipts are created only through authorised administration.
- [ ] Confirm no service-role secret is present in the frontend bundle or repository.
- [ ] Confirm the deployed frontend uses the intended Supabase URL and public anon key.

A successful GitHub Pages deployment does not prove that the Supabase backend is deployed or operational. Report database and function status only after checking the live project.
