# Supabase setup for the multi-role portal

This guide applies to the **al-ilmu-portal** repository and its existing Supabase backend.
Do not apply these steps to the separate public website project.

## 1. Database migrations

The original `supabase/schema.sql` is assumed to have already been run.

In Supabase Dashboard → SQL Editor, apply these files **in this order**:

1. `supabase/migrations/20261231_security_hardening.sql`
2. `supabase/migrations/20261231_multi_role_core.sql`

Run each file as one complete query. Do not paste only selected sections. These migrations add security controls, relationship mappings, assessment results, fee invoices, announcements, and role-scoped access.

Before applying to a database containing real school data, create a Supabase database backup. Do not run against production until the current schema has been checked and the backup is available.

## 2. Deploy the account invitation function

The admin dashboard calls the Edge Function named `provision-school-account`. It must be deployed before account invitations can be sent.

From a terminal with the Supabase CLI installed:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy provision-school-account
supabase secrets set ALLOWED_ORIGIN=https://khaleelu9.github.io
supabase secrets set INVITE_REDIRECT_URL=https://khaleelu9.github.io/al-ilmu-portal/
```

Replace `YOUR_PROJECT_REF` with the project reference from the Supabase project URL. Never put the service-role key in the React app, GitHub Pages variables, or this repository. Supabase supplies the server-side service-role environment to Edge Functions.

If the portal uses a custom domain, set `ALLOWED_ORIGIN` to that exact origin instead.

## 3. Authentication redirect settings

In Supabase → Authentication → URL Configuration:

- Set the Site URL to the deployed portal URL.
- Add `https://khaleelu9.github.io/al-ilmu-portal/` to the allowed redirect URLs.
- Keep email invitations enabled for the provider.
- Configure the email templates and sender settings before inviting real families.

## 4. Provision the first users

1. Confirm the administrator account can sign in at `/login`.
2. Add staff and student records in the administrator portal.
3. Open Dashboard → School Accounts.
4. Invite each teacher and link the invitation to their teaching staff record.
5. Invite each parent and select the correct child or children.
6. Invite each student and link their student record.
7. Assign teachers to classes in the existing staff/class assignment workflow.

Each person must have an individual login. Do not share teacher credentials.

## 5. Test before real use

Use test accounts and test records first:

- Teacher A can see only assigned classes and can mark attendance for those classes.
- Teacher A can save result drafts but cannot publish them.
- Parent A can see only linked children, their attendance, published results, invoices and payments.
- Student A can see only their own linked records.
- A parent cannot query the full student registration record or see address, phone, emergency contact or medical information.
- A signed-out visitor cannot access any private dashboard data.
- An ordinary user cannot change their own role or promote themselves to administrator.

Do not import real student or parent data until these checks pass.

## Current implementation limits

The role portals and secure invitation flow are now present in the development branch. The administrator still needs management screens for publishing results, issuing invoices, recording payments, and composing announcements. Those workflows are not yet complete. The migration and Edge Function also need to be applied/deployed and tested against the actual Supabase project before the portal is production-ready.
