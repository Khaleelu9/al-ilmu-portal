-- Close self-service profile creation. School accounts must be provisioned
-- through the administrator-controlled Edge Functions or activation-code flow.
begin;

drop policy if exists profiles_insert_self_student on public.profiles;

-- Auth users are created only through controlled invitation/activation flows.
-- Those Edge Functions explicitly upsert the correct profile role after Auth
-- creates the user. A generic Auth signup must not automatically become a
-- usable student profile.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  return new;
end;
$function$;

revoke all on function public.handle_new_user() from PUBLIC, anon, authenticated;

-- These are trigger-only functions. They must not be callable as public RPCs.
revoke all on function public.assign_admission_no() from PUBLIC, anon, authenticated;
revoke all on function public.assign_student_code() from PUBLIC, anon, authenticated;
revoke all on function public.protect_profile_role() from PUBLIC, anon, authenticated;
revoke all on function public.notify_new_invoice() from PUBLIC, anon, authenticated;
revoke all on function public.notify_published_announcement() from PUBLIC, anon, authenticated;
revoke all on function public.notify_published_result() from PUBLIC, anon, authenticated;
revoke all on function public.notify_verified_payment() from PUBLIC, anon, authenticated;
revoke all on function public.log_staff_activity() from PUBLIC, anon, authenticated;
revoke all on function public.log_student_activity() from PUBLIC, anon, authenticated;

-- RLS helper functions intentionally remain executable by authenticated users
-- because policies call them. Remove the inherited PUBLIC grant so anonymous
-- visitors cannot invoke authorization helpers directly.
revoke execute on function public.is_admin() from PUBLIC;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.is_parent_for_class(uuid) from PUBLIC;
grant execute on function public.is_parent_for_class(uuid) to authenticated;
revoke execute on function public.is_parent_for_section(uuid) from PUBLIC;
grant execute on function public.is_parent_for_section(uuid) to authenticated;
revoke execute on function public.is_parent_of_student(uuid) from PUBLIC;
grant execute on function public.is_parent_of_student(uuid) to authenticated;
revoke execute on function public.is_student_account_for(uuid) from PUBLIC;
grant execute on function public.is_student_account_for(uuid) to authenticated;
revoke execute on function public.is_student_for_class(uuid) from PUBLIC;
grant execute on function public.is_student_for_class(uuid) to authenticated;
revoke execute on function public.is_student_for_section(uuid) from PUBLIC;
grant execute on function public.is_student_for_section(uuid) to authenticated;
revoke execute on function public.is_teacher_for_class(uuid) from PUBLIC;
grant execute on function public.is_teacher_for_class(uuid) to authenticated;
revoke execute on function public.is_teacher_for_section(uuid) from PUBLIC;
grant execute on function public.is_teacher_for_section(uuid) to authenticated;
revoke execute on function public.student_belongs_to_class(uuid, uuid) from PUBLIC;
grant execute on function public.student_belongs_to_class(uuid, uuid) to authenticated;

comment on function public.handle_new_user() is
  'Intentionally does not create profiles. Provisioning and activation Edge Functions create profiles with the correct role.';

commit;
