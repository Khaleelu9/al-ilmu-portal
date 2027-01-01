-- Payment verification and receipt controls.
-- New payments are unverified by default. A receipt is assigned only when an
-- authorised workflow records or changes the payment to verified.
begin;

alter table public.fee_payments
  alter column verified set default false,
  alter column receipt_no drop default;

alter table public.fee_payments
  add column if not exists verified_at timestamptz;

create index if not exists fee_payments_invoice_verified_idx
  on public.fee_payments(invoice_id)
  where verified is true;

create or replace function public.assign_verified_payment_receipt()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    if new.verified is true then
      new.receipt_no := 'RCP-' || lpad(nextval('public.receipt_seq')::text, 6, '0');
      new.verified_at := coalesce(new.verified_at, now());
      new.verified_by := coalesce(new.verified_by, auth.uid());
    else
      new.receipt_no := null;
      new.verified_at := null;
      new.verified_by := null;
    end if;
  elsif new.verified is true and old.verified is distinct from true then
    if new.receipt_no is null then
      new.receipt_no := 'RCP-' || lpad(nextval('public.receipt_seq')::text, 6, '0');
    end if;
    new.verified_at := coalesce(new.verified_at, now());
    new.verified_by := coalesce(new.verified_by, auth.uid());
  elsif new.verified is false and old.verified is distinct from true then
    new.receipt_no := null;
    new.verified_at := null;
    new.verified_by := null;
  end if;

  return new;
end;
$function$;

drop trigger if exists fee_payments_assign_receipt on public.fee_payments;
create trigger fee_payments_assign_receipt
before insert or update of verified on public.fee_payments
for each row execute function public.assign_verified_payment_receipt();

create or replace function public.notify_verified_payment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.verified is true and (tg_op = 'INSERT' or old.verified is distinct from new.verified) then
    perform public.notify_linked_families(
      new.student_id,
      'Payment recorded',
      'A school payment has been verified and recorded.',
      'payment'
    );
  end if;
  return new;
end;
$function$;

drop trigger if exists fee_payments_notify on public.fee_payments;
create trigger fee_payments_notify_insert
after insert on public.fee_payments
for each row execute function public.notify_verified_payment();

create trigger fee_payments_notify_verify
after update of verified on public.fee_payments
for each row execute function public.notify_verified_payment();

revoke all on function public.assign_verified_payment_receipt() from PUBLIC, anon, authenticated;
revoke all on function public.notify_verified_payment() from PUBLIC, anon, authenticated;

drop policy if exists payments_family_read on public.fee_payments;
create policy payments_family_read
on public.fee_payments
for select
to authenticated
using (
  verified is true
  and (
    public.is_parent_of_student(student_id)
    or public.is_student_account_for(student_id)
  )
);

comment on column public.fee_payments.verified_at is
  'Timestamp when an authorised administrator verified the payment.';

commit;
