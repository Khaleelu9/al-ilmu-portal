-- Multi-role foundation for Al-Ilmu Wat-Taqwa.
-- Apply after 20261231_security_hardening.sql.
-- This migration adds relationships and academic records without exposing
-- sensitive student columns to parent/student accounts.

begin;

create table if not exists public.teacher_staff_links (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  staff_id uuid not null unique references public.staff(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_profile_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  relationship text not null default 'Parent',
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique(parent_profile_id, student_id)
);

create index if not exists parent_student_links_student_idx
  on public.parent_student_links(student_id);

create table if not exists public.student_profile_links (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  student_id uuid not null unique references public.students(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.student_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id),
  subject_id uuid not null references public.subjects(id),
  session_id uuid references public.academic_sessions(id),
  term text not null,
  assessment_name text not null,
  score numeric(7,2) not null check (score >= 0),
  max_score numeric(7,2) not null check (max_score > 0 and score <= max_score),
  teacher_profile_id uuid references public.profiles(id),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists student_results_student_idx
  on public.student_results(student_id, session_id, term);

drop trigger if exists student_results_touch on public.student_results;
create trigger student_results_touch
  before update on public.student_results
  for each row execute function public.touch_updated_at();

create table if not exists public.fee_invoices (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  session_id uuid references public.academic_sessions(id),
  title text not null,
  amount_due numeric(12,2) not null check (amount_due >= 0),
  due_on date,
  created_at timestamptz not null default now(),
  unique(student_id, session_id, title)
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience_role text check (audience_role in ('teacher','parent','student')),
  section_id uuid references public.sections(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  published boolean not null default false,
  published_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists announcements_touch on public.announcements;
create trigger announcements_touch
  before update on public.announcements
  for each row execute function public.touch_updated_at();

-- These SECURITY DEFINER predicates read only relationship metadata. They
-- return booleans and never expose student/staff records.
create or replace function public.is_parent_of_student(p_student_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $body$
  select exists (
    select 1 from public.parent_student_links l
    where l.parent_profile_id = auth.uid()
      and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent')
      and l.student_id = p_student_id
  );
$body$;

create or replace function public.is_student_account_for(p_student_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $body$
  select exists (
    select 1 from public.student_profile_links l
    where l.profile_id = auth.uid()
      and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student')
      and l.student_id = p_student_id
  );
$body$;

create or replace function public.is_teacher_for_class(p_class_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $body$
  select exists (
    select 1
    from public.teacher_staff_links tl
    join public.staff_class_assignments a on a.staff_id = tl.staff_id
    where tl.profile_id = auth.uid()
      and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher')
      and a.class_id = p_class_id
  );
$body$;

-- Safe student summary RPC: deliberately omits address, phone, medical
-- information, emergency contacts and other private registration fields.
create or replace function public.my_linked_students()
returns table (
  id uuid,
  admission_no text,
  full_name text,
  gender text,
  status text,
  section_id uuid,
  class_id uuid,
  relationship text
)
language sql stable security definer
set search_path = public
as $body$
  select s.id, s.admission_no, s.full_name, s.gender, s.status,
         s.section_id, s.class_id, l.relationship
  from public.parent_student_links l
  join public.students s on s.id = l.student_id
  where l.parent_profile_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent')
  union all
  select s.id, s.admission_no, s.full_name, s.gender, s.status,
         s.section_id, s.class_id, 'Student'
  from public.student_profile_links l
  join public.students s on s.id = l.student_id
  where l.profile_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student');
$body$;

-- Teachers receive only the minimum roster fields needed for attendance and
-- classroom work; registration contacts and medical fields remain private.
create or replace function public.teacher_class_roster(p_class_id uuid)
returns table (id uuid, admission_no text, full_name text, gender text, status text)
language sql stable security definer
set search_path = public
as $body$
  select s.id, s.admission_no, s.full_name, s.gender, s.status
  from public.students s
  where s.class_id = p_class_id and s.status = 'Active'
    and (public.is_admin() or public.is_teacher_for_class(p_class_id))
  order by s.full_name;
$body$;


create or replace function public.student_belongs_to_class(p_student_id uuid, p_class_id uuid)
returns boolean language sql stable security definer set search_path = public
as $body$
  select exists (
    select 1 from public.students s
    where s.id = p_student_id and s.class_id = p_class_id
      and (public.is_admin() or public.is_teacher_for_class(p_class_id))
  );
$body$;

create or replace function public.is_parent_for_class(p_class_id uuid)
returns boolean language sql stable security definer set search_path = public
as $body$
  select exists (
    select 1 from public.parent_student_links l
    join public.students s on s.id = l.student_id
    where l.parent_profile_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent') and s.class_id = p_class_id
  );
$body$;

create or replace function public.is_student_for_class(p_class_id uuid)
returns boolean language sql stable security definer set search_path = public
as $body$
  select exists (
    select 1 from public.student_profile_links l
    join public.students s on s.id = l.student_id
    where l.profile_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student') and s.class_id = p_class_id
  );
$body$;

create or replace function public.is_teacher_for_section(p_section_id uuid)
returns boolean language sql stable security definer set search_path = public
as $body$
  select exists (
    select 1 from public.teacher_staff_links tl
    join public.staff_class_assignments a on a.staff_id = tl.staff_id
    join public.classes c on c.id = a.class_id
    where tl.profile_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher') and c.section_id = p_section_id
  );
$body$;

create or replace function public.is_parent_for_section(p_section_id uuid)
returns boolean language sql stable security definer set search_path = public
as $body$
  select exists (
    select 1 from public.parent_student_links l
    join public.students s on s.id = l.student_id
    where l.parent_profile_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent') and s.section_id = p_section_id
  );
$body$;

create or replace function public.is_student_for_section(p_section_id uuid)
returns boolean language sql stable security definer set search_path = public
as $body$
  select exists (
    select 1 from public.student_profile_links l
    join public.students s on s.id = l.student_id
    where l.profile_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student') and s.section_id = p_section_id
  );
$body$;

revoke all on function public.my_linked_students() from public, anon;
revoke all on function public.teacher_class_roster(uuid) from public, anon;

create or replace function public.my_teacher_classes()
returns table (class_id uuid, class_name text, section_name text, section_id uuid)
language sql stable security definer
set search_path = public
as $body$
  select c.id, c.name, s.name, s.id
  from public.teacher_staff_links tl
  join public.staff_class_assignments a on a.staff_id = tl.staff_id
  join public.classes c on c.id = a.class_id
  join public.sections s on s.id = c.section_id
  where tl.profile_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher')
  order by s.sort_order, c.sort_order;
$body$;
revoke all on function public.my_teacher_classes() from public, anon;

-- Enable RLS on new tables.
alter table public.teacher_staff_links enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.student_profile_links enable row level security;
alter table public.student_results enable row level security;
alter table public.fee_invoices enable row level security;
alter table public.announcements enable row level security;

-- Account holders can see their own relationship mapping only. Admin manages
-- mappings through the protected admin dashboard.
drop policy if exists teacher_link_self_read on public.teacher_staff_links;
create policy teacher_link_self_read on public.teacher_staff_links
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
drop policy if exists teacher_link_admin_manage on public.teacher_staff_links;
create policy teacher_link_admin_manage on public.teacher_staff_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists parent_link_self_read on public.parent_student_links;
create policy parent_link_self_read on public.parent_student_links
  for select to authenticated using (parent_profile_id = auth.uid() or public.is_admin());
drop policy if exists parent_link_admin_manage on public.parent_student_links;
create policy parent_link_admin_manage on public.parent_student_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists student_link_self_read on public.student_profile_links;
create policy student_link_self_read on public.student_profile_links
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
drop policy if exists student_link_admin_manage on public.student_profile_links;
create policy student_link_admin_manage on public.student_profile_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Teacher attendance: only assigned classes. Parent/student attendance is
-- read-only and limited to their linked child / own account.
drop policy if exists attendance_teacher_manage on public.attendance;
create policy attendance_teacher_manage on public.attendance
  for all to authenticated
  using (public.is_teacher_for_class(class_id))
  with check (
    public.is_teacher_for_class(class_id)
    and public.student_belongs_to_class(attendance.student_id, attendance.class_id)
  );

drop policy if exists attendance_family_read on public.attendance;
create policy attendance_family_read on public.attendance
  for select to authenticated
  using (
    public.is_parent_of_student(student_id)
    or public.is_student_account_for(student_id)
  );

-- Teachers may record results only for assigned classes. Families see only
-- published results for linked students.
drop policy if exists results_teacher_manage on public.student_results;
create policy results_teacher_manage on public.student_results
  for all to authenticated
  using (not is_published and public.is_teacher_for_class(class_id))
  with check (
    not is_published
    and teacher_profile_id = auth.uid()
    and public.is_teacher_for_class(class_id)
    and public.student_belongs_to_class(student_results.student_id, student_results.class_id)
  );

drop policy if exists results_admin_manage on public.student_results;
create policy results_admin_manage on public.student_results
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists results_family_read on public.student_results;
create policy results_family_read on public.student_results
  for select to authenticated
  using (
    is_published and (
      public.is_parent_of_student(student_id)
      or public.is_student_account_for(student_id)
    )
  );

drop policy if exists invoices_admin_manage on public.fee_invoices;
create policy invoices_admin_manage on public.fee_invoices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists invoices_family_read on public.fee_invoices;
create policy invoices_family_read on public.fee_invoices
  for select to authenticated
  using (
    public.is_parent_of_student(student_id)
    or public.is_student_account_for(student_id)
  );

drop policy if exists payments_family_read on public.fee_payments;
create policy payments_family_read on public.fee_payments
  for select to authenticated
  using (
    public.is_parent_of_student(student_id)
    or public.is_student_account_for(student_id)
  );

-- Authenticated users may read the non-sensitive school structure needed by
-- their dashboards. All writes remain administrator-only.
drop policy if exists structure_authenticated_read on public.sections;
create policy structure_authenticated_read on public.sections
  for select to authenticated using (true);
drop policy if exists classes_authenticated_read on public.classes;
create policy classes_authenticated_read on public.classes
  for select to authenticated using (true);
drop policy if exists subjects_authenticated_read on public.subjects;
create policy subjects_authenticated_read on public.subjects
  for select to authenticated using (true);
drop policy if exists sessions_authenticated_read on public.academic_sessions;
create policy sessions_authenticated_read on public.academic_sessions
  for select to authenticated using (true);

drop policy if exists announcements_audience_read on public.announcements;
create policy announcements_audience_read on public.announcements
  for select to authenticated
  using (
    published and (
      audience_role is null
      or audience_role = (select p.role from public.profiles p where p.id = auth.uid())
    ) and (
      class_id is null
      or public.is_teacher_for_class(class_id)
      or public.is_parent_for_class(class_id)
      or public.is_student_for_class(class_id)
    ) and (
      section_id is null
      or public.is_teacher_for_section(section_id)
      or public.is_parent_for_section(section_id)
      or public.is_student_for_section(section_id)
    )
  );

drop policy if exists announcements_admin_manage on public.announcements;
create policy announcements_admin_manage on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Authenticated clients need table privileges; RLS above controls the rows.
grant select, insert, update, delete on
  public.teacher_staff_links, public.parent_student_links,
  public.student_profile_links, public.student_results,
  public.fee_invoices, public.announcements
to authenticated;
grant execute on function public.is_parent_of_student(uuid) to authenticated;
grant execute on function public.is_student_account_for(uuid) to authenticated;
grant execute on function public.is_teacher_for_class(uuid) to authenticated;
grant execute on function public.student_belongs_to_class(uuid, uuid) to authenticated;
grant execute on function public.is_parent_for_class(uuid) to authenticated;
grant execute on function public.is_student_for_class(uuid) to authenticated;
grant execute on function public.is_teacher_for_section(uuid) to authenticated;
grant execute on function public.is_parent_for_section(uuid) to authenticated;
grant execute on function public.is_student_for_section(uuid) to authenticated;
grant execute on function public.my_linked_students() to authenticated;
grant execute on function public.teacher_class_roster(uuid) to authenticated;
grant execute on function public.my_teacher_classes() to authenticated;

notify pgrst, 'reload schema';
commit;
