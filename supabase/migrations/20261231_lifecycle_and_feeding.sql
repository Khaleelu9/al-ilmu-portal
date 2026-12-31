-- =============================================================================
-- Al-Ilmu Wat-Taqwa Islamic Foundation — admission lifecycle, secure family
-- activation, internal student ID, fee allocation, feeding and notifications.
--
-- Apply AFTER:
--   1. supabase/schema.sql
--   2. supabase/migrations/20261231_security_hardening.sql
--   3. supabase/migrations/20261231_multi_role_core.sql
--
-- Additive and idempotent: no table or column is dropped, no student/staff or
-- financial row is deleted. Primary 6 and SS 1–3 are deactivated (reversible),
-- not removed. Take a database backup before applying to a live school project.
-- =============================================================================

begin;

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Internal Student ID (STU-000001), separate from future official numbers
-- -----------------------------------------------------------------------------
alter table public.students add column if not exists student_code text unique;
alter table public.students add column if not exists portal_access_active boolean not null default false;

create sequence if not exists public.student_code_seq start with 1 increment by 1;

create or replace function public.assign_student_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.student_code is null or btrim(new.student_code) = '' then
    new.student_code := 'STU-' || lpad(nextval('public.student_code_seq')::text, 6, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists students_assign_admission_no on public.students;
drop trigger if exists students_assign_student_code on public.students;
create trigger students_assign_student_code
  before insert on public.students
  for each row execute function public.assign_student_code();

-- Backfill internal IDs for any pre-existing records without duplicating rows.
update public.students set student_code = 'STU-' || lpad(nextval('public.student_code_seq')::text, 6, '0')
 where student_code is null or btrim(student_code) = '';

-- The school has not established a traditional registration-number policy:
-- stop auto-generating admission_no for NEW rows. Existing values are untouched.
create or replace function public.assign_admission_no()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  return new;
end;
$$;

-- Advertise only Nursery, Primary 1–5, JSS 1–3 (reversible deactivation).
alter table public.sections add column if not exists is_active boolean not null default true;
update public.classes set is_active = false
 where name in ('Primary 6', 'SS 1', 'SS 2', 'SS 3');

-- -----------------------------------------------------------------------------
-- 2. Public admission applications (pending until management reviews)
-- -----------------------------------------------------------------------------
create sequence if not exists public.admission_application_seq start with 100001 increment by 1;

create table if not exists public.admission_applications (
  id                    uuid primary key default gen_random_uuid(),
  reference             text not null unique default ('APP-' || lpad(nextval('public.admission_application_seq')::text, 6, '0')),
  child_full_name       text not null,
  child_arabic_name     text,
  gender                text not null check (gender in ('Male', 'Female')),
  date_of_birth         date,
  previous_school       text,
  medical_info          text,
  requested_section_id  uuid references public.sections(id),
  requested_class_id    uuid references public.classes(id),
  guardian_name         text not null,
  guardian_phone        text not null,
  guardian_email        text,
  residential_address   text,
  status                text not null default 'pending'
                          check (status in ('pending', 'under_review', 'interview_scheduled', 'assessed', 'approved', 'declined')),
  review_notes          text,
  interview_notes       text,
  assessment_notes      text,
  confirmed_section_id  uuid references public.sections(id),
  confirmed_class_id    uuid references public.classes(id),
  student_id            uuid references public.students(id),
  fees_verified         boolean not null default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists admission_applications_status_idx on public.admission_applications (status, created_at desc);
create unique index if not exists admission_applications_student_unique
  on public.admission_applications (student_id) where student_id is not null;

drop trigger if exists admission_applications_touch on public.admission_applications;
create trigger admission_applications_touch
  before update on public.admission_applications
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Private single-use expiring activation codes (stored as SHA-256 hashes)
-- -----------------------------------------------------------------------------
create table if not exists public.activation_codes (
  id          uuid primary key default gen_random_uuid(),
  code_hash   text not null unique,
  student_id  uuid not null references public.students(id) on delete cascade,
  parent_hint text,
  expires_at  timestamptz not null default (now() + interval '30 days'),
  used_at     timestamptz,
  used_by     uuid references public.profiles(id),
  created_by  uuid references public.profiles(id) default auth.uid(),
  created_at  timestamptz not null default now()
);

-- One unused code per student prevents duplicate / conflicting parent claims.
create unique index if not exists activation_codes_one_active_per_student
  on public.activation_codes (student_id) where used_at is null;

create index if not exists activation_codes_hash_idx on public.activation_codes (code_hash);

-- -----------------------------------------------------------------------------
-- 4. Fee structures, allocation, verification and receipts
-- -----------------------------------------------------------------------------
create table if not exists public.fee_structures (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid references public.academic_sessions(id),
  section_id  uuid references public.sections(id),
  class_id    uuid references public.classes(id),
  title       text not null,
  amount      numeric(12,2) not null check (amount >= 0),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists fee_structures_touch on public.fee_structures;
create trigger fee_structures_touch
  before update on public.fee_structures
  for each row execute function public.touch_updated_at();

alter table public.fee_invoices add column if not exists fee_structure_id uuid references public.fee_structures(id);
alter table public.fee_invoices add column if not exists status text not null default 'issued'
  check (status in ('issued', 'part_paid', 'paid', 'cancelled'));
alter table public.fee_invoices add column if not exists verified_by uuid references public.profiles(id);
alter table public.fee_invoices add column if not exists verified_at timestamptz;

create sequence if not exists public.receipt_seq start with 100001 increment by 1;

alter table public.fee_payments add column if not exists invoice_id uuid references public.fee_invoices(id);
alter table public.fee_payments add column if not exists verified boolean not null default true;
alter table public.fee_payments add column if not exists verified_by uuid references public.profiles(id);
alter table public.fee_payments add column if not exists receipt_no text unique
  default ('RCP-' || lpad(nextval('public.receipt_seq')::text, 6, '0'));

create index if not exists fee_payments_invoice_idx on public.fee_payments (invoice_id);

-- -----------------------------------------------------------------------------
-- 5. Optional meal subscription (two cooked meals daily, or food from home)
-- -----------------------------------------------------------------------------
create table if not exists public.meal_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null unique references public.students(id) on delete cascade,
  session_id  uuid references public.academic_sessions(id),
  opted_in    boolean not null default false,
  updated_by  uuid references public.profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists meal_subscriptions_touch on public.meal_subscriptions;
create trigger meal_subscriptions_touch
  before update on public.meal_subscriptions
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Role / family targeted in-app notifications (no fake external delivery)
-- -----------------------------------------------------------------------------
create table if not exists public.notifications (
  id                    uuid primary key default gen_random_uuid(),
  recipient_profile_id  uuid references public.profiles(id) on delete cascade,
  audience_role         text check (audience_role in ('admin', 'teacher', 'parent', 'student')),
  student_id            uuid references public.students(id) on delete cascade,
  title                 text not null,
  body                  text not null,
  category              text not null default 'announcement',
  read_at               timestamptz,
  created_at            timestamptz not null default now()
);

create index if not exists notifications_recipient_idx
  on public.notifications (recipient_profile_id, read_at, created_at desc);

-- Class timetable entries (admin-managed; the public weekly rhythm stays fact-only)
create table if not exists public.timetable_entries (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  session_id  uuid references public.academic_sessions(id),
  day_of_week int not null check (day_of_week between 0 and 6),
  period      int not null check (period > 0),
  subject_id  uuid references public.subjects(id),
  label       text not null,
  created_at  timestamptz not null default now(),
  unique (class_id, session_id, day_of_week, period)
);

-- -----------------------------------------------------------------------------
-- 7. Safe notification fan-out (SECURITY DEFINER, no PII in payload)
-- -----------------------------------------------------------------------------
create or replace function public.notify_linked_families(
  p_student_id uuid,
  p_title text,
  p_body text,
  p_category text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (recipient_profile_id, student_id, title, body, category)
  select l.parent_profile_id, p_student_id, p_title, p_body, p_category
    from public.parent_student_links l
   where l.student_id = p_student_id
  union all
  select l.profile_id, p_student_id, p_title, p_body, p_category
    from public.student_profile_links l
   where l.student_id = p_student_id;
end;
$$;

revoke all on function public.notify_linked_families(uuid, text, text, text)
  from public, anon, authenticated;
revoke all on function public.log_sensitive_activity()
  from public, anon, authenticated;

create or replace function public.notify_new_invoice()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_linked_families(new.student_id, 'New fee invoice', new.title, 'invoice');
  return new;
end;
$$;

drop trigger if exists fee_invoices_notify on public.fee_invoices;
create trigger fee_invoices_notify after insert on public.fee_invoices
  for each row execute function public.notify_new_invoice();

create or replace function public.notify_verified_payment()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.verified then
    perform public.notify_linked_families(new.student_id, 'Payment recorded', 'A school payment has been verified and recorded.', 'payment');
  end if;
  return new;
end;
$$;

drop trigger if exists fee_payments_notify on public.fee_payments;
create trigger fee_payments_notify after insert on public.fee_payments
  for each row execute function public.notify_verified_payment();

create or replace function public.notify_published_result()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.is_published and (old.is_published is distinct from true) then
    perform public.notify_linked_families(new.student_id, 'Result published', 'A new assessment result is available.', 'result');
  end if;
  return new;
end;
$$;

drop trigger if exists student_results_notify on public.student_results;
create trigger student_results_notify after update on public.student_results
  for each row execute function public.notify_published_result();

create or replace function public.notify_published_announcement()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.published and (tg_op = 'INSERT' or old.published is distinct from true) then
    insert into public.notifications (audience_role, title, body, category)
    values (new.audience_role, new.title, new.body, 'announcement');
  end if;
  return new;
end;
$$;

drop trigger if exists announcements_notify on public.announcements;
create trigger announcements_notify after insert or update on public.announcements
  for each row execute function public.notify_published_announcement();

-- -----------------------------------------------------------------------------
-- 8. Audit trail for sensitive administration actions (no PII in detail)
-- -----------------------------------------------------------------------------
create or replace function public.log_sensitive_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row jsonb;
begin
  v_row := to_jsonb(new);
  insert into public.activities (actor_id, actor_name, action, entity, entity_id, detail)
  values (
    auth.uid(),
    (select full_name from public.profiles where id = auth.uid()),
    tg_table_name || '.' || lower(tg_op),
    tg_table_name,
    coalesce((v_row ->> 'id')::uuid, (v_row ->> 'student_id')::uuid),
    jsonb_strip_nulls(jsonb_build_object(
      'status',    v_row ->> 'status',
      'amount',    v_row ->> 'amount',
      'student_id', v_row ->> 'student_id',
      'used_at',   v_row ->> 'used_at',
      'opted_in',  v_row ->> 'opted_in'
    ))
  );
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'admission_applications', 'activation_codes', 'fee_invoices',
    'fee_payments', 'meal_subscriptions', 'fee_structures', 'timetable_entries'
  ]
  loop
    execute format('drop trigger if exists %I_audit on public.%I', t, t);
    execute format(
      'create trigger %I_audit after insert or update on public.%I for each row execute function public.log_sensitive_activity()',
      t, t
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- 9. Row Level Security
-- -----------------------------------------------------------------------------
alter table public.admission_applications enable row level security;
alter table public.activation_codes      enable row level security;
alter table public.fee_structures        enable row level security;
alter table public.meal_subscriptions    enable row level security;
alter table public.notifications         enable row level security;
alter table public.timetable_entries     enable row level security;

-- Public applicants may INSERT only the form columns; they cannot read any
-- application or set review/approval/payment fields.
grant usage on schema public to anon;
grant usage, select on sequence public.admission_application_seq to anon;
grant select on public.sections, public.classes to anon;
drop policy if exists structure_public_read on public.sections;
create policy structure_public_read on public.sections
  for select to anon using (is_active);
drop policy if exists classes_public_read on public.classes;
create policy classes_public_read on public.classes
  for select to anon using (is_active);
revoke all on public.admission_applications from anon;
grant insert (
  child_full_name, child_arabic_name, gender, date_of_birth, previous_school,
  medical_info, requested_section_id, requested_class_id,
  guardian_name, guardian_phone, guardian_email, residential_address
) on public.admission_applications to anon;
grant select, insert, update, delete on public.admission_applications to authenticated;

drop policy if exists admission_public_insert on public.admission_applications;
create policy admission_public_insert on public.admission_applications
  for insert to anon with check (
    status = 'pending' and student_id is null and fees_verified = false
  );
drop policy if exists admission_admin_all on public.admission_applications;
create policy admission_admin_all on public.admission_applications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Activation codes are never readable through the API; only Edge Functions
-- (service role) create, hash-check and redeem them.
revoke all on public.activation_codes from anon, authenticated;

-- Fee structures and timetables: read-only for signed-in school users.
drop policy if exists fee_structures_read on public.fee_structures;
create policy fee_structures_read on public.fee_structures
  for select to authenticated using (true);
drop policy if exists fee_structures_admin on public.fee_structures;
create policy fee_structures_admin on public.fee_structures
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists timetable_read on public.timetable_entries;
create policy timetable_read on public.timetable_entries
  for select to authenticated using (true);
drop policy if exists timetable_admin on public.timetable_entries;
create policy timetable_admin on public.timetable_entries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Meals: admin manages; families read and choose only for linked children.
drop policy if exists meals_admin on public.meal_subscriptions;
create policy meals_admin on public.meal_subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists meals_family_read on public.meal_subscriptions;
create policy meals_family_read on public.meal_subscriptions
  for select to authenticated
  using (public.is_parent_of_student(student_id) or public.is_student_account_for(student_id));
drop policy if exists meals_parent_choose on public.meal_subscriptions;
create policy meals_parent_choose on public.meal_subscriptions
  for update to authenticated
  using (public.is_parent_of_student(student_id))
  with check (public.is_parent_of_student(student_id));
grant update (opted_in, updated_by) on public.meal_subscriptions to authenticated;
grant insert (student_id, session_id, opted_in, updated_by) on public.meal_subscriptions to authenticated;

-- Notifications: strict per-recipient read and mark-as-read.
drop policy if exists notifications_own_read on public.notifications;
create policy notifications_own_read on public.notifications
  for select to authenticated
  using (
    recipient_profile_id = auth.uid()
    or (recipient_profile_id is null and audience_role = (
      select p.role from public.profiles p where p.id = auth.uid()
    ))
  );
drop policy if exists notifications_own_read_flag on public.notifications;
create policy notifications_own_read_flag on public.notifications
  for update to authenticated
  using (recipient_profile_id = auth.uid())
  with check (recipient_profile_id = auth.uid());
grant update (read_at) on public.notifications to authenticated;
drop policy if exists notifications_admin_manage on public.notifications;
create policy notifications_admin_manage on public.notifications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Authenticated roles need table privileges; RLS above restricts every row.
grant select, insert, update, delete on
  public.fee_structures, public.meal_subscriptions,
  public.notifications, public.timetable_entries
to authenticated;

-- -----------------------------------------------------------------------------
-- 10. Safe family/teacher summaries including the internal student code
-- -----------------------------------------------------------------------------
create or replace function public.my_linked_students()
returns table (
  id uuid,
  admission_no text,
  student_code text,
  full_name text,
  gender text,
  status text,
  section_id uuid,
  class_id uuid,
  class_name text,
  relationship text
)
language sql stable security definer
set search_path = public
as $body$
  select s.id, s.admission_no, s.student_code, s.full_name, s.gender, s.status,
         s.section_id, s.class_id, c.name, l.relationship
  from public.parent_student_links l
  join public.students s on s.id = l.student_id
  left join public.classes c on c.id = s.class_id
  where l.parent_profile_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent')
  union all
  select s.id, s.admission_no, s.student_code, s.full_name, s.gender, s.status,
         s.section_id, s.class_id, c.name, 'Student'
  from public.student_profile_links l
  join public.students s on s.id = l.student_id
  left join public.classes c on c.id = s.class_id
  where l.profile_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student');
$body$;
revoke all on function public.my_linked_students() from public, anon;
grant execute on function public.my_linked_students() to authenticated;

create or replace function public.teacher_class_roster(p_class_id uuid)
returns table (id uuid, admission_no text, student_code text, full_name text, gender text, status text)
language sql stable security definer set search_path = public
as $body$
  select s.id, s.admission_no, s.student_code, s.full_name, s.gender, s.status
  from public.students s
  where s.class_id = p_class_id and s.status = 'Active'
    and (public.is_admin() or public.is_teacher_for_class(p_class_id))
  order by s.full_name;
$body$;
revoke all on function public.teacher_class_roster(uuid) from public, anon;
grant execute on function public.teacher_class_roster(uuid) to authenticated;

notify pgrst, 'reload schema';
commit;
