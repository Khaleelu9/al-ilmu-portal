-- =============================================================================
-- Al-Ilmu Wat-Taqwa Islamic Foundation — Phase 1 + Phase 2 schema
-- -----------------------------------------------------------------------------
-- PostgreSQL / Supabase (PostgREST + Auth + Storage).
--
-- Run this whole file in the Supabase SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run).
-- It is idempotent: every object is created with `if not exists` /
-- `drop ... if exists` / `on conflict do nothing`, so re-running it on the
-- live database only applies what is missing.
--
-- What it creates:
--   * 5 sections (Nursery, Primary, Secondary, Islamiyya, Tahfiz) + their exact
--     classes, pre-seeded
--   * students (18 fields), staff, attendance, fees, academic sessions
--   * Row Level Security on every table — only the central admin can touch data
--   * API grants so an authenticated admin never gets a 403 before RLS runs
--   * storage bucket for student/staff photographs (private, signed URLs)
--   * audit timestamps + an activity log (one logger per table)
--
-- It deliberately does NOT insert any student, staff or financial records.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Extensions
-- -----------------------------------------------------------------------------
create extension if not exists pgcrypto;   -- gen_random_uuid()

-- -----------------------------------------------------------------------------
-- 1. Helpers
-- -----------------------------------------------------------------------------

-- Keep updated_at honest on every UPDATE.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Profiles — who is signed in, and what may they do
-- -----------------------------------------------------------------------------
-- Phase 1 ships a single central administrator. The other roles exist so
-- Teacher / Parent / Student accounts can be added in later phases without a
-- migration.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  role        text not null default 'student'
                check (role in ('admin', 'teacher', 'parent', 'student')),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is
  'One row per Supabase Auth user. role drives RLS: admin is the central administrator.';

-- True when the signed-in user is the central administrator.
-- SECURITY DEFINER so tables can call it from their own RLS policies without
-- recursing into the profiles policy.
-- (Declared AFTER public.profiles so the reference always resolves.)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
      from public.profiles
     where id = auth.uid()
       and role = 'admin'
  );
$$;

-- Non-admin users must never promote themselves or change their own role.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $
begin
  if auth.role() <> 'service_role' and auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.role <> 'student' then
        raise exception 'New accounts cannot assign their own role';
      end if;
    elsif new.role is distinct from old.role then
      raise exception 'Only a central administrator may change account roles';
    end if;
  end if;
  return new;
end;
$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Every new Auth user automatically gets a profile. The role comes from the
-- sign-up metadata (default 'student'); run `select promote_to_admin('you@x.com')`
-- after creating the administrator account.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Promote an existing Auth user to central administrator.
--   select public.promote_to_admin('admin@school.org');
create or replace function public.promote_to_admin(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(p_email) limit 1;
  if v_id is null then
    raise exception 'No Supabase Auth user found for %', p_email;
  end if;

  insert into public.profiles (id, email, role, full_name)
  values (v_id, p_email, 'admin', 'Central Administrator')
  on conflict (id) do update set role = 'admin';
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Academic sessions — 2026/2027 etc.
-- -----------------------------------------------------------------------------
create table if not exists public.academic_sessions (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,               -- '2026/2027'
  starts_on   date,
  ends_on     date,
  is_active   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- At most one active session. Kept as a separate partial unique index instead
-- of an inline table constraint (matches the live database).
create unique index if not exists active_session_unique
  on public.academic_sessions (is_active) where is_active;

drop trigger if exists academic_sessions_touch on public.academic_sessions;
create trigger academic_sessions_touch
  before update on public.academic_sessions
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Sections — the five top-level divisions
-- -----------------------------------------------------------------------------
create table if not exists public.sections (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,               -- nursery | primary | secondary | islamiyya | tahfiz
  name        text not null,                      -- 'NURSERY'
  name_arabic text,                               -- optional Arabic label
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists sections_touch on public.sections;
create trigger sections_touch
  before update on public.sections
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Classes — exact class list per section
-- -----------------------------------------------------------------------------
-- `category` groups classes inside a section:
--   * Islamiyya  → 'القسم الابتدائي' / 'القسم المتوسط'  (never mixed)
--   * Secondary  → 'Junior Secondary' / 'Senior Secondary'
--   * otherwise  → null
create table if not exists public.classes (
  id            uuid primary key default gen_random_uuid(),
  section_id    uuid not null references public.sections (id) on delete cascade,
  name          text not null,                    -- 'Primary 3'
  name_arabic   text,                             -- 'فصل عمر بن الخطاب'
  category      text,
  sort_order    int  not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (section_id, name)
);

drop trigger if exists classes_touch on public.classes;
create trigger classes_touch
  before update on public.classes
  for each row execute function public.touch_updated_at();

create index if not exists classes_section_idx on public.classes (section_id, sort_order);

-- -----------------------------------------------------------------------------
-- 6. Admission-number sequences (unique, collision-free)
-- -----------------------------------------------------------------------------
create table if not exists public.admission_counters (
  year         int primary key,
  last_number  int not null default 0
);

-- Row lock on the counter serialises concurrent registrations, so two admins
-- registering at the same instant can never receive the same number.
-- The UNIQUE constraint on students.admission_no is the backstop.
create or replace function public.next_admission_no()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from current_date)::int;
  v_next int;
begin
  insert into public.admission_counters (year, last_number)
  values (v_year, 0)
  on conflict (year) do nothing;

  update public.admission_counters
     set last_number = last_number + 1
   where year = v_year
  returning last_number into v_next;

  return 'AIW/' || v_year || '/' || lpad(v_next::text, 4, '0');
end;
$$;

create or replace function public.assign_admission_no()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.admission_no is null or btrim(new.admission_no) = '' then
    new.admission_no := public.next_admission_no();
  end if;
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. Students — the 18-field registration
-- -----------------------------------------------------------------------------
create table if not exists public.students (
  id                    uuid primary key default gen_random_uuid(),

  -- 2. admission number (auto-assigned, never duplicated)
  admission_no          text unique,

  -- 3. full name
  full_name             text not null,

  -- 4. Arabic name (optional, RTL)
  arabic_name           text,

  -- 5. gender
  gender                text not null check (gender in ('Male', 'Female')),

  -- 6. date of birth
  date_of_birth         date,

  -- 7. residential address
  residential_address   text,

  -- 8. state of origin
  state_of_origin       text,

  -- 9. parent / guardian name
  parent_guardian_name  text not null,

  -- 10. parent phone
  parent_phone          text not null,

  -- 11. alternative phone
  alternative_phone     text,

  -- 12. emergency contact
  emergency_contact     text,

  -- 13. educational section
  section_id            uuid not null references public.sections (id),

  -- 14. class / level (Islamiyya rows resolve through their category)
  class_id              uuid not null references public.classes (id),

  -- 15. admission date
  admission_date        date not null default current_date,

  -- 16. previous school
  previous_school       text,

  -- 17. medical information
  medical_info          text,

  -- 18. status
  status                text not null default 'Active'
                          check (status in ('Active', 'Transferred', 'Withdrawn')),

  -- photograph (Supabase Storage path, private bucket)
  photo_path            text,

  academic_session_id   uuid references public.academic_sessions (id),

  created_by            uuid references auth.users (id) default auth.uid(),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

comment on column public.students.photo_path is
  'Storage object path inside the student-photos bucket; render with a signed URL.';

drop trigger if exists students_assign_admission_no on public.students;
create trigger students_assign_admission_no
  before insert on public.students
  for each row execute function public.assign_admission_no();

drop trigger if exists students_touch on public.students;
create trigger students_touch
  before update on public.students
  for each row execute function public.touch_updated_at();

create index if not exists students_section_idx  on public.students (section_id);
create index if not exists students_class_idx    on public.students (class_id);
create index if not exists students_status_idx   on public.students (status);
create index if not exists students_name_idx     on public.students (lower(full_name));
create index if not exists students_admitted_idx on public.students (admission_date desc);

-- -----------------------------------------------------------------------------
-- 8. Staff — teaching and non-teaching
-- -----------------------------------------------------------------------------
create table if not exists public.staff (
  id                    uuid primary key default gen_random_uuid(),
  staff_id              text unique not null,     -- e.g. AIW-STF/0001
  full_name             text not null,
  gender                text not null check (gender in ('Male', 'Female')),
  phone                 text,
  email                 text,
  residential_address   text,
  qualification         text,
  designation           text not null check (designation in ('Teaching', 'Non-Teaching')),
  employment_date       date not null default current_date,
  assigned_section_id   uuid references public.sections (id),
  assigned_subjects     text[] default '{}',
  employment_status     text not null default 'Active'
                          check (employment_status in ('Active', 'On Leave', 'Resigned', 'Terminated')),
  photo_path            text,
  created_by            uuid references auth.users (id) default auth.uid(),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

drop trigger if exists staff_touch on public.staff;
create trigger staff_touch
  before update on public.staff
  for each row execute function public.touch_updated_at();

create index if not exists staff_section_idx on public.staff (assigned_section_id);
create index if not exists staff_name_idx    on public.staff (lower(full_name));

-- A teacher may be assigned to any number of classes.
create table if not exists public.staff_class_assignments (
  staff_id   uuid not null references public.staff (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (staff_id, class_id)
);

-- -----------------------------------------------------------------------------
-- 9. Attendance — powers "present today" / "absent today" on the dashboard
-- -----------------------------------------------------------------------------
-- Phase 2 records the daily roll call from the Attendance module; the dashboard
-- cards count this table live for today.
create table if not exists public.attendance (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.students (id) on delete cascade,
  class_id     uuid not null references public.classes (id),
  session_id   uuid references public.academic_sessions (id),
  day          date not null default current_date,
  status       text not null check (status in ('Present', 'Absent', 'Late')),
  recorded_by  uuid references auth.users (id) default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (student_id, day)                 -- one mark per student per day
);

drop trigger if exists attendance_touch on public.attendance;
create trigger attendance_touch
  before update on public.attendance
  for each row execute function public.touch_updated_at();

create index if not exists attendance_day_idx on public.attendance (day, status);

-- -----------------------------------------------------------------------------
-- 10. Fees — payments only (structure arrives in a later phase)
-- -----------------------------------------------------------------------------
-- Empty in Phase 1: "Total Fees Collected" reads the real SUM (0),
-- "Outstanding Fees" is shown as 0 until fee structures exist.
create table if not exists public.fee_payments (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.students (id) on delete cascade,
  session_id   uuid references public.academic_sessions (id),
  amount       numeric(12, 2) not null check (amount >= 0),
  method       text check (method in ('Cash', 'Transfer', 'Bank Deposit', 'Other')),
  reference    text,
  paid_on      date not null default current_date,
  recorded_by  uuid references auth.users (id) default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists fee_payments_touch on public.fee_payments;
create trigger fee_payments_touch
  before update on public.fee_payments
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 11. Examinations — placeholder table for the dashboard card
-- -----------------------------------------------------------------------------
create table if not exists public.examinations (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  session_id   uuid references public.academic_sessions (id),
  starts_on    date,
  ends_on      date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists examinations_touch on public.examinations;
create trigger examinations_touch
  before update on public.examinations
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- 12. Activity log — real audit trail, written automatically
-- -----------------------------------------------------------------------------
create table if not exists public.activities (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references auth.users (id),
  actor_name  text,
  action      text not null,                      -- 'student.saved'
  entity      text not null,                      -- 'student'
  entity_id   uuid,
  detail      jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists activities_created_idx on public.activities (created_at desc);

-- SECURITY DEFINER so the triggers below can log even though the table is
-- admin-read-only through RLS.
--
-- One logger per table. A single `log_activity()` with a CASE over
-- tg_table_name used to fail with `record "new" has no field "staff_id"`
-- the moment a student row was inserted (PL/pgSQL resolves new.<field>
-- against every branch), so students and staff each get their own function.
create or replace function public.log_student_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.activities (actor_id, actor_name, action, entity, entity_id, detail)
  values (
    auth.uid(),
    (select full_name from public.profiles where id = auth.uid()),
    'student.saved',
    'student',
    new.id,
    jsonb_build_object(
      'full_name',    new.full_name,
      'admission_no', new.admission_no,
      'status',       new.status
    )
  );
  return new;
end;
$$;

create or replace function public.log_staff_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.activities (actor_id, actor_name, action, entity, entity_id, detail)
  values (
    auth.uid(),
    (select full_name from public.profiles where id = auth.uid()),
    'staff.saved',
    'staff',
    new.id,
    jsonb_build_object(
      'full_name',   new.full_name,
      'staff_id',    new.staff_id,
      'designation', new.designation
    )
  );
  return new;
end;
$$;

-- The old combined logger is no longer used anywhere.
drop function if exists public.log_activity();

drop trigger if exists students_log on public.students;
create trigger students_log
  after insert or update on public.students
  for each row execute function public.log_student_activity();

drop trigger if exists staff_log on public.staff;
create trigger staff_log
  after insert or update on public.staff
  for each row execute function public.log_staff_activity();

-- =============================================================================
-- 13. SEED — sections, classes and subjects (structure only, no fake records)
-- =============================================================================

-- 13a. The five sections -------------------------------------------------------
insert into public.sections (code, name, name_arabic, sort_order) values
  ('nursery',   'NURSERY',   null,                 1),
  ('primary',   'PRIMARY',   null,                 2),
  ('secondary', 'SECONDARY', null,                 3),
  ('islamiyya', 'ISLAMIYYA', 'القسم الإسلامي',      4),
  ('tahfiz',    'TAHFIZ',    'تحفيظ القرآن',        5)
on conflict (code) do nothing;

-- 13b. Exact class lists -------------------------------------------------------
-- The two Islamiyya categories are kept strictly apart: every class carries the
-- exact Arabic category name and they are never merged.
-- SS 1 / SS 2 / SS 3 stay in the seed for future use.
insert into public.classes (section_id, name, name_arabic, category, sort_order)
select s.id, v.name, v.name_arabic, v.category, v.sort_order
from (values
  -- SECTION A: NURSERY
  ('nursery', 'Pre-Nursery', null,                      null,                 1),
  ('nursery', 'Nursery 1',   null,                      null,                 2),
  ('nursery', 'Nursery 2',   null,                      null,                 3),

  -- SECTION B: PRIMARY
  ('primary', 'Primary 1',   null,                      null,                 1),
  ('primary', 'Primary 2',   null,                      null,                 2),
  ('primary', 'Primary 3',   null,                      null,                 3),
  ('primary', 'Primary 4',   null,                      null,                 4),
  ('primary', 'Primary 5',   null,                      null,                 5),
  ('primary', 'Primary 6',   null,                      null,                 6),

  -- SECTION C: SECONDARY
  ('secondary', 'JSS 1',     null,                      'Junior Secondary',   1),
  ('secondary', 'JSS 2',     null,                      'Junior Secondary',   2),
  ('secondary', 'JSS 3',     null,                      'Junior Secondary',   3),
  ('secondary', 'SS 1',      null,                      'Senior Secondary',   4),
  ('secondary', 'SS 2',      null,                      'Senior Secondary',   5),
  ('secondary', 'SS 3',      null,                      'Senior Secondary',   6),

  -- SECTION D: ISLAMIYYA — category 1: القسم الابتدائي
  ('islamiyya', 'فصل أبي بكر الصديق',   null,           'القسم الابتدائي',    1),
  ('islamiyya', 'فصل عمر بن الخطاب',    null,           'القسم الابتدائي',    2),
  ('islamiyya', 'فصل عثمان بن عفان',    null,           'القسم الابتدائي',    3),
  ('islamiyya', 'فصل علي بن أبي طالب',  null,           'القسم الابتدائي',    4),
  ('islamiyya', 'فصل يزيد بن معاوية',   null,           'القسم الابتدائي',    5),
  ('islamiyya', 'فصل معاوية بن أبي سفيان', null,        'القسم الابتدائي',    6),

  -- SECTION D: ISLAMIYYA — category 2: القسم المتوسط
  ('islamiyya', 'صف الأول المتوسط',     null,           'القسم المتوسط',      7),
  ('islamiyya', 'صف الثاني المتوسط',    null,           'القسم المتوسط',      8),
  ('islamiyya', 'صف الثالث المتوسط',    null,           'القسم المتوسط',      9)

  -- SECTION E: TAHFIZ — intentionally empty; the admin creates these levels.
) as v(section_code, name, name_arabic, category, sort_order)
join public.sections s on s.code = v.section_code
on conflict (section_id, name) do nothing;

-- 13c. Core subjects (structure — edit freely, no student/staff/fee data) ------
create table if not exists public.subjects (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  sort_order int  not null default 0,
  created_at timestamptz not null default now()
);

insert into public.subjects (name, sort_order) values
  ('Mathematics', 1),
  ('English Language', 2),
  ('Hausa Language', 3),
  ('Arabic Language', 4),
  ('Islamic Studies', 5),
  ('Qur''an & Tajweed', 6),
  ('Basic Science', 7),
  ('Social Studies', 8),
  ('Creative Arts', 9),
  ('Physical & Health Education', 10),
  ('Basic Technology', 11),
  ('Computer Studies', 12),
  ('Civic Education', 13),
  ('Business Studies', 14)
on conflict (name) do nothing;

-- 13d. First academic session --------------------------------------------------
-- Only takes the "active" slot when no other session holds it, so re-running
-- the script can never violate the single-active-session constraint.
do $$
begin
  if exists (select 1 from public.academic_sessions where is_active) then
    insert into public.academic_sessions (name, starts_on, ends_on, is_active)
    values ('2026/2027', date '2026-09-01', date '2027-07-31', false)
    on conflict (name) do nothing;
  else
    insert into public.academic_sessions (name, starts_on, ends_on, is_active)
    values ('2026/2027', date '2026-09-01', date '2027-07-31', true)
    on conflict (name) do nothing;
  end if;
end $$;

-- =============================================================================
-- 14. Storage — private photo bucket
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-photos', 'student-photos', false,
  5242880,                                          -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'staff-photos', 'staff-photos', false,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- Admins manage the objects; images are served through short-lived signed URLs
-- so photographs are never publicly listable.
drop policy if exists "Admins view photos" on storage.objects;
create policy "Admins view photos"
  on storage.objects for select to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and public.is_admin());

drop policy if exists "Admins upload photos" on storage.objects;
create policy "Admins upload photos"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('student-photos', 'staff-photos') and public.is_admin());

drop policy if exists "Admins update photos" on storage.objects;
create policy "Admins update photos"
  on storage.objects for update to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and public.is_admin());

drop policy if exists "Admins delete photos" on storage.objects;
create policy "Admins delete photos"
  on storage.objects for delete to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and public.is_admin());

-- =============================================================================
-- 15. ROW LEVEL SECURITY
-- =============================================================================
-- Every table: only the central administrator reads or writes. Nothing is
-- exposed to anonymous visitors or to future teacher/parent/student roles until
-- a later phase adds narrower policies.
alter table public.profiles             enable row level security;
alter table public.academic_sessions    enable row level security;
alter table public.sections             enable row level security;
alter table public.classes              enable row level security;
alter table public.students             enable row level security;
alter table public.staff                enable row level security;
alter table public.staff_class_assignments enable row level security;
alter table public.attendance           enable row level security;
alter table public.fee_payments         enable row level security;
alter table public.examinations         enable row level security;
alter table public.activities           enable row level security;
alter table public.subjects             enable row level security;
alter table public.admission_counters   enable row level security;

-- Profiles: a user may read their own row; only the admin reads/edits all.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_admin_insert" on public.profiles;
create policy "profiles_admin_insert"
  on public.profiles for insert to authenticated
  with check ((id = auth.uid() and role = 'student') or public.is_admin());

drop policy if exists "profiles_admin_delete" on public.profiles;
create policy "profiles_admin_delete"
  on public.profiles for delete
  using (public.is_admin());

-- Everything else: admin only.
do $$
declare
  t text;
begin
  foreach t in array array[
    'academic_sessions', 'sections', 'classes', 'students', 'staff',
    'staff_class_assignments', 'attendance', 'fee_payments',
    'examinations', 'activities', 'subjects', 'admission_counters'
  ]
  loop
    execute format('drop policy if exists "admin_all_%s" on public.%I', t, t);
    execute format(
      'create policy "admin_all_%s" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t, t
    );
  end loop;
end $$;

-- =============================================================================
-- 16. API GRANTS — PostgREST permissions for the signed-in app
-- =============================================================================
-- Row Level Security still decides WHO may touch each row; these grants only
-- make sure a signed-in admin is not rejected with a 403 before RLS is even
-- consulted. Nothing is granted to `anon`, so signed-out visitors stay locked out.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- Privileged SECURITY DEFINER functions are not general-purpose API methods.
revoke all on function public.promote_to_admin(text) from public, anon, authenticated;
grant execute on function public.promote_to_admin(text) to service_role;
revoke all on function public.next_admission_no() from public, anon, authenticated;

-- Make PostgREST pick up the new functions/grants immediately.
notify pgrst, 'reload schema';

-- =============================================================================
-- DONE.
-- Next: Authentication → Providers → Email, create the administrator account,
-- then run:   select public.promote_to_admin('your-email@example.com');
-- =============================================================================
