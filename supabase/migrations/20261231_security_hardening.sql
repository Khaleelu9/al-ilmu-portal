-- Security hardening for Al-Ilmu Wat-Taqwa portal.
-- Apply AFTER supabase/schema.sql. Safe to re-run.
begin;

-- Public sign-up must never choose its own privilege level.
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

-- Prevent any non-admin from changing their own role.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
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
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- Replace the permissive profile policies with explicit least-privilege rules.
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_admin_insert" on public.profiles;
drop policy if exists "profiles_admin_delete" on public.profiles;
drop policy if exists "profiles_insert_self_student" on public.profiles;
drop policy if exists "profiles_insert_admin" on public.profiles;
drop policy if exists "profiles_update_self_or_admin" on public.profiles;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_insert_self_student"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() and role = 'student');

create policy "profiles_insert_admin"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

create policy "profiles_update_self_or_admin"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "profiles_admin_delete"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- Signed URLs require SELECT permission on private storage objects.
drop policy if exists "Admins view photos" on storage.objects;
create policy "Admins view photos"
  on storage.objects for select to authenticated
  using (bucket_id in ('student-photos', 'staff-photos') and public.is_admin());

-- These SECURITY DEFINER functions must not be callable by ordinary users.
-- Promotion is reserved for trusted SQL Editor / service-role administration.
revoke all on function public.promote_to_admin(text) from public, anon, authenticated;
grant execute on function public.promote_to_admin(text) to service_role;

-- Admission counters are changed only through the student-insert trigger.
revoke all on function public.next_admission_no() from public, anon, authenticated;

notify pgrst, 'reload schema';
commit;
