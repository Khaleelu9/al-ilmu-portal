-- Official 2026/2027 school fee catalogue for Al-Ilmu Wat-Taqwa Islamic Foundation.
-- Source: owner-transcribed AL-ILMU-BREAK-DOWN- 2026-2027.pdf.
-- Additive and idempotent. Disputed printed totals are retained but blocked
-- from automatic invoice generation until management confirms them.

begin;

-- Make the documented 2026/2027 session the active session without deleting
-- or rewriting historical session records.
update public.academic_sessions set is_active = false where is_active;
insert into public.academic_sessions (name, is_active)
values ('2026/2027', true)
on conflict (name) do update set is_active = true;

create table if not exists public.school_fee_schedules (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.academic_sessions(id),
  track_code text not null check (track_code in ('integrated','conventional','islamiyyah','tahfeez_ummahat')),
  student_type text not null check (student_type in ('new_intake','returning')),
  level_code text not null check (level_code in ('nursery','primary','secondary','ummahat')),
  term_code text not null check (term_code in ('admission','first','second','third')),
  printed_total numeric(12,2) not null check (printed_total >= 0),
  printed_total_with_feeding numeric(12,2),
  printed_total_without_feeding numeric(12,2),
  calculated_total numeric(12,2),
  requires_confirmation boolean not null default false,
  confirmation_note text,
  source_document text not null default 'AL-ILMU-BREAK-DOWN- 2026-2027.pdf',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, track_code, student_type, level_code, term_code)
);

alter table public.fee_invoices add column if not exists school_fee_schedule_id uuid references public.school_fee_schedules(id);
alter table public.fee_payments alter column verified set default false;
alter table public.school_fee_schedules add column if not exists confirmed_by uuid references public.profiles(id);
alter table public.school_fee_schedules add column if not exists confirmed_at timestamptz;

create table if not exists public.school_fee_schedule_items (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references public.school_fee_schedules(id) on delete cascade,
  item_code text not null,
  item_label text not null,
  amount numeric(12,2) not null check (amount >= 0),
  is_optional boolean not null default false,
  is_selected_by_default boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (schedule_id, item_code)
);

create table if not exists public.school_payment_instructions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.academic_sessions(id),
  bank_name text not null,
  account_number text not null,
  account_name_printed_page_1 text not null,
  account_name_printed_pages_2_4 text not null,
  is_verified boolean not null default false,
  verification_note text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.school_payment_instructions add column if not exists confirmed_account_name text;
alter table public.school_payment_instructions add column if not exists confirmed_by uuid references public.profiles(id);
alter table public.school_payment_instructions add column if not exists confirmed_at timestamptz;

create index if not exists fee_invoices_school_fee_schedule_idx on public.fee_invoices(school_fee_schedule_id);
create index if not exists school_fee_schedules_lookup_idx
  on public.school_fee_schedules(session_id, track_code, student_type, level_code, term_code);
create index if not exists school_fee_schedule_items_schedule_idx
  on public.school_fee_schedule_items(schedule_id, sort_order);

alter table public.school_fee_schedules enable row level security;
alter table public.school_fee_schedule_items enable row level security;
alter table public.school_payment_instructions enable row level security;

drop policy if exists school_fee_schedules_parent_admin_read on public.school_fee_schedules;
create policy school_fee_schedules_parent_admin_read
  on public.school_fee_schedules for select to authenticated
  using (
    public.is_admin()
    or (requires_confirmation = false and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent'))
  );

drop policy if exists school_fee_schedules_admin_manage on public.school_fee_schedules;
create policy school_fee_schedules_admin_manage
  on public.school_fee_schedules for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists school_fee_items_parent_admin_read on public.school_fee_schedule_items;
create policy school_fee_items_parent_admin_read
  on public.school_fee_schedule_items for select to authenticated
  using (
    public.is_admin()
    or (
      exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent')
      and exists (select 1 from public.school_fee_schedules f where f.id = schedule_id and f.requires_confirmation = false)
    )
  );

drop policy if exists school_fee_items_admin_manage on public.school_fee_schedule_items;
create policy school_fee_items_admin_manage
  on public.school_fee_schedule_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists school_payment_instructions_parent_admin_read on public.school_payment_instructions;
create policy school_payment_instructions_parent_admin_read
  on public.school_payment_instructions for select to authenticated
  using (
    public.is_admin()
    or (
      is_verified = true and confirmed_account_name is not null
      and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'parent')
    )
  );

drop policy if exists school_payment_instructions_admin_manage on public.school_payment_instructions;
create policy school_payment_instructions_admin_manage
  on public.school_payment_instructions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.school_fee_schedules, public.school_fee_schedule_items,
  public.school_payment_instructions to authenticated;
grant insert, update, delete on public.school_fee_schedules,
  public.school_fee_schedule_items, public.school_payment_instructions to authenticated;

-- Preserve both conflicting account names. Parents must not be shown an
-- unverified bank instruction as an approved payment destination.
insert into public.school_payment_instructions (
  session_id, bank_name, account_number,
  account_name_printed_page_1, account_name_printed_pages_2_4,
  is_verified, verification_note
)
select s.id, 'First Bank Nigeria PLC', '5601784051',
  'AL-ILMU WAT-TAQWA SCHOOL',
  'AL-ILMU WAT-TAQWA ISLAMIC FOUNDATION',
  false,
  'The source PDF prints different account names on page 1 and pages 2–4. Management must confirm the bank-registered account name before this instruction is presented as verified.'
from public.academic_sessions s
where s.name = '2026/2027'
  and not exists (
    select 1 from public.school_payment_instructions p
    where p.session_id = s.id and p.account_number = '5601784051'
  );

-- The school fee track is distinct from the educational section/class.
-- Management assigns it during admission review or when verifying legacy records.
alter table public.students add column if not exists fee_track_code text;
alter table public.students add column if not exists fee_level_code text;
alter table public.students add column if not exists fee_student_type text;
alter table public.admission_applications add column if not exists fee_track_code text;
alter table public.admission_applications add column if not exists fee_level_code text;
alter table public.admission_applications add column if not exists fee_student_type text;

alter table public.students drop constraint if exists students_fee_track_code_check;
alter table public.students add constraint students_fee_track_code_check
  check (fee_track_code is null or fee_track_code in ('integrated','conventional','islamiyyah','tahfeez_ummahat'));
alter table public.admission_applications drop constraint if exists admission_applications_fee_track_code_check;
alter table public.admission_applications add constraint admission_applications_fee_track_code_check
  check (fee_track_code is null or fee_track_code in ('integrated','conventional','islamiyyah','tahfeez_ummahat'));

alter table public.students drop constraint if exists students_fee_level_code_check;
alter table public.students add constraint students_fee_level_code_check
  check (fee_level_code is null or fee_level_code in ('nursery','primary','secondary','ummahat'));
alter table public.students drop constraint if exists students_fee_student_type_check;
alter table public.students add constraint students_fee_student_type_check
  check (fee_student_type is null or fee_student_type in ('new_intake','returning'));

alter table public.admission_applications drop constraint if exists admission_applications_fee_level_code_check;
alter table public.admission_applications add constraint admission_applications_fee_level_code_check
  check (fee_level_code is null or fee_level_code in ('nursery','primary','secondary','ummahat'));
alter table public.admission_applications drop constraint if exists admission_applications_fee_student_type_check;
alter table public.admission_applications add constraint admission_applications_fee_student_type_check
  check (fee_student_type is null or fee_student_type in ('new_intake','returning'));

-- Official printed totals. Disputed entries retain the printed amount and
-- separately record the component-calculated amount; they are not billable
-- until an administrator confirms them.
insert into public.school_fee_schedules (
  session_id, track_code, student_type, level_code, term_code,
  printed_total, printed_total_with_feeding, printed_total_without_feeding,
  calculated_total, requires_confirmation, confirmation_note
)
select s.id, v.track_code, v.student_type, v.level_code, v.term_code,
       v.printed_total, v.with_feeding, v.without_feeding, v.calculated_total,
       v.requires_confirmation, v.confirmation_note
from public.academic_sessions s
cross join (values
  ('integrated','new_intake','nursery','admission',142000::numeric,142000::numeric,113000::numeric,142000::numeric,false,null::text),
  ('integrated','new_intake','primary','admission',165500,165500,135500,165500,false,null),
  ('integrated','new_intake','secondary','admission',185000,185000,155000,185000,false,null),
  ('integrated','returning','nursery','first',108000,108000,79000,108000,false,null),
  ('integrated','returning','nursery','second',83000,83000,54000,83000,false,null),
  ('integrated','returning','nursery','third',83000,83000,54000,83000,false,null),
  ('integrated','returning','primary','first',125000,125000,93500,123500,true,'Printed with-feeding total is ₦125,000; listed components calculate to ₦123,500.'),
  ('integrated','returning','primary','second',87500,87500,57500,87500,false,null),
  ('integrated','returning','primary','third',87500,87500,57500,87500,false,null),
  ('integrated','returning','secondary','first',133000,133000,103000,133000,false,null),
  ('integrated','returning','secondary','second',96000,96000,66000,96000,false,null),
  ('integrated','returning','secondary','third',96000,96000,66000,96000,false,null),

  ('conventional','new_intake','nursery','admission',83500,null,null,83500,false,null),
  ('conventional','new_intake','primary','admission',100500,null,null,100500,false,null),
  ('conventional','new_intake','secondary','admission',102500,null,null,102500,false,null),
  ('conventional','returning','nursery','first',51500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','nursery','second',35500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','nursery','third',35500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','primary','first',60500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','primary','second',37500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','primary','third',37500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','secondary','first',64500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','secondary','second',44500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('conventional','returning','secondary','third',44500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),

  ('islamiyyah','new_intake','nursery','admission',32500,null,null,32500,false,null),
  ('islamiyyah','new_intake','primary','admission',41500,null,null,41500,false,null),
  ('islamiyyah','new_intake','secondary','admission',44500,null,null,44500,false,null),
  ('islamiyyah','returning','nursery','first',17000,null,null,17500,true,'Printed ₦17,000; listed components calculate to ₦17,500.'),
  ('islamiyyah','returning','nursery','second',10000,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('islamiyyah','returning','nursery','third',10000,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('islamiyyah','returning','primary','first',22500,null,null,21500,true,'Printed ₦22,500; listed components calculate to ₦21,500.'),
  ('islamiyyah','returning','primary','second',11000,null,null,11500,true,'Printed ₦11,000; listed components calculate to ₦11,500.'),
  ('islamiyyah','returning','primary','third',11000,null,null,11500,true,'Printed ₦11,000; listed components calculate to ₦11,500.'),
  ('islamiyyah','returning','secondary','first',24500,null,null,24500,false,null),
  ('islamiyyah','returning','secondary','second',12500,null,null,12500,false,null),
  ('islamiyyah','returning','secondary','third',12500,null,null,12500,false,null),

  ('tahfeez_ummahat','new_intake','nursery','admission',34000,null,null,34500,true,'Printed ₦34,000; listed components calculate to ₦34,500.'),
  ('tahfeez_ummahat','new_intake','primary','admission',35000,null,null,35500,true,'Printed ₦35,000; listed components calculate to ₦35,500.'),
  ('tahfeez_ummahat','new_intake','secondary','admission',37000,null,null,37500,true,'Printed ₦37,000; listed components calculate to ₦37,500.'),
  ('tahfeez_ummahat','new_intake','ummahat','admission',37000,null,null,37500,true,'Printed ₦37,000; listed components calculate to ₦37,500.'),
  ('tahfeez_ummahat','returning','nursery','first',14500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','nursery','second',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','nursery','third',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','primary','first',15500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','primary','second',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','primary','third',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','secondary','first',17500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','secondary','second',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','secondary','third',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','ummahat','first',17500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','ummahat','second',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.'),
  ('tahfeez_ummahat','returning','ummahat','third',12500,null,null,null,false,'Source provides a total only; component breakdown not supplied.')
) as v(track_code, student_type, level_code, term_code, printed_total, with_feeding, without_feeding, calculated_total, requires_confirmation, confirmation_note)
where s.name = '2026/2027'
on conflict (session_id, track_code, student_type, level_code, term_code)
do update set
  printed_total = excluded.printed_total,
  printed_total_with_feeding = excluded.printed_total_with_feeding,
  printed_total_without_feeding = excluded.printed_total_without_feeding,
  calculated_total = excluded.calculated_total,
  requires_confirmation = excluded.requires_confirmation,
  confirmation_note = excluded.confirmation_note,
  is_active = true,
  updated_at = now();

-- Itemised new-intake components. Optional items are recorded as optional;
-- printed totals remain the source totals and are not silently recalculated.
with rows(track_code, level_code, item_code, item_label, amount, is_optional, sort_order) as (values
  ('integrated','nursery','form','Form and registration',7000::numeric,false,1),
  ('integrated','nursery','tuition','Tuition',47000,false,2),
  ('integrated','nursery','uniform','One set of uniform (Islamiyya and Conventional)',10000,false,3),
  ('integrated','nursery','feeding','Feeding',29000,true,4),
  ('integrated','nursery','sportswear','Sportswear with T-shirt',17000,true,5),
  ('integrated','nursery','exam','Examination fee',2000,false,6),
  ('integrated','nursery','development','Development levy',2000,false,7),
  ('integrated','nursery','materials','Learning materials',28000,true,8),
  ('integrated','primary','form','Form and registration',7000,false,1),
  ('integrated','primary','tuition','Tuition',50000,false,2),
  ('integrated','primary','uniform','One set of uniform (Islamiyya and Conventional)',15000,false,3),
  ('integrated','primary','feeding','Feeding',30000,true,4),
  ('integrated','primary','sportswear','Sportswear with T-shirt',20000,true,5),
  ('integrated','primary','exam','Examination fee',2500,false,6),
  ('integrated','primary','development','Development levy',2000,false,7),
  ('integrated','primary','materials','Learning materials',39000,true,8),
  ('integrated','secondary','form','Form and registration',7000,false,1),
  ('integrated','secondary','tuition','Tuition',58000,false,2),
  ('integrated','secondary','uniform','One set of uniform (Islamiyya and Conventional)',25000,false,3),
  ('integrated','secondary','feeding','Feeding',30000,true,4),
  ('integrated','secondary','sportswear','Sportswear with T-shirt',20000,true,5),
  ('integrated','secondary','exam','Examination fee',3000,false,6),
  ('integrated','secondary','development','Development levy',2000,false,7),
  ('integrated','secondary','materials','Learning materials',40000,true,8),

  ('conventional','nursery','form','Form',5000,false,1),
  ('conventional','nursery','tuition','Tuition',29000,false,2),
  ('conventional','nursery','uniform','Uniform',10000,false,3),
  ('conventional','nursery','sportswear','Sportswear',17000,false,4),
  ('conventional','nursery','exam','Examination fee',1500,false,5),
  ('conventional','nursery','development','Development levy',2000,false,6),
  ('conventional','nursery','materials','Learning materials',19000,false,7),
  ('conventional','primary','form','Form',5000,false,1),
  ('conventional','primary','tuition','Tuition',31000,false,2),
  ('conventional','primary','uniform','Uniform',15000,false,3),
  ('conventional','primary','sportswear','Sportswear',20000,false,4),
  ('conventional','primary','exam','Examination fee',1500,false,5),
  ('conventional','primary','development','Development levy',2000,false,6),
  ('conventional','primary','materials','Learning materials',26000,false,7),
  ('conventional','secondary','form','Form',5000,false,1),
  ('conventional','secondary','tuition','Tuition',38000,false,2),
  ('conventional','secondary','uniform','Uniform',15000,false,3),
  ('conventional','secondary','sportswear','Sportswear',20000,false,4),
  ('conventional','secondary','exam','Examination fee',1500,false,5),
  ('conventional','secondary','development','Development levy',2000,false,6),
  ('conventional','secondary','materials','Learning materials',21000,false,7),

  ('islamiyyah','nursery','form','Form',5000,false,1),
  ('islamiyyah','nursery','tuition','Tuition',8000,false,2),
  ('islamiyyah','nursery','uniform','Uniform',10000,false,3),
  ('islamiyyah','nursery','exam','Examination fee',1500,false,4),
  ('islamiyyah','nursery','development','Development levy',1000,false,5),
  ('islamiyyah','nursery','materials','Learning materials',7000,false,6),
  ('islamiyyah','primary','form','Form',5000,false,1),
  ('islamiyyah','primary','tuition','Tuition',9000,false,2),
  ('islamiyyah','primary','uniform','Uniform',15000,false,3),
  ('islamiyyah','primary','exam','Examination fee',1500,false,4),
  ('islamiyyah','primary','development','Development levy',1000,false,5),
  ('islamiyyah','primary','materials','Learning materials',10000,false,6),
  ('islamiyyah','secondary','form','Form',5000,false,1),
  ('islamiyyah','secondary','tuition','Tuition',10000,false,2),
  ('islamiyyah','secondary','uniform','Uniform',15000,false,3),
  ('islamiyyah','secondary','exam','Examination fee',1500,false,4),
  ('islamiyyah','secondary','development','Development levy',1000,false,5),
  ('islamiyyah','secondary','materials','Learning materials',12000,false,6),

  ('tahfeez_ummahat','nursery','form','Form',5000,false,1),
  ('tahfeez_ummahat','nursery','tuition','Tuition',10000,false,2),
  ('tahfeez_ummahat','nursery','uniform','Uniform',15000,false,3),
  ('tahfeez_ummahat','nursery','exam','Examination fee',1500,false,4),
  ('tahfeez_ummahat','nursery','development','Development levy',1000,false,5),
  ('tahfeez_ummahat','nursery','materials','Learning materials',2000,false,6),
  ('tahfeez_ummahat','primary','form','Form',5000,false,1),
  ('tahfeez_ummahat','primary','tuition','Tuition',10000,false,2),
  ('tahfeez_ummahat','primary','uniform','Uniform',15000,false,3),
  ('tahfeez_ummahat','primary','exam','Examination fee',1500,false,4),
  ('tahfeez_ummahat','primary','development','Development levy',1000,false,5),
  ('tahfeez_ummahat','primary','materials','Learning materials',3000,false,6),
  ('tahfeez_ummahat','secondary','form','Form',5000,false,1),
  ('tahfeez_ummahat','secondary','tuition','Tuition',10000,false,2),
  ('tahfeez_ummahat','secondary','uniform','Uniform',15000,false,3),
  ('tahfeez_ummahat','secondary','exam','Examination fee',1500,false,4),
  ('tahfeez_ummahat','secondary','development','Development levy',1000,false,5),
  ('tahfeez_ummahat','secondary','materials','Learning materials',5000,false,6),
  ('tahfeez_ummahat','ummahat','form','Form',5000,false,1),
  ('tahfeez_ummahat','ummahat','tuition','Tuition',10000,false,2),
  ('tahfeez_ummahat','ummahat','uniform','Uniform',15000,false,3),
  ('tahfeez_ummahat','ummahat','exam','Examination fee',1500,false,4),
  ('tahfeez_ummahat','ummahat','development','Development levy',1000,false,5),
  ('tahfeez_ummahat','ummahat','materials','Learning materials',5000,false,6)
)
insert into public.school_fee_schedule_items (schedule_id, item_code, item_label, amount, is_optional, is_selected_by_default, sort_order)
select f.id, r.item_code, r.item_label, r.amount, r.is_optional,
       case when r.item_code = 'feeding' then false else true end, r.sort_order
from rows r
join public.school_fee_schedules f
  on f.track_code = r.track_code and f.level_code = r.level_code
 and f.student_type = 'new_intake' and f.term_code = 'admission'
join public.academic_sessions s on s.id = f.session_id and s.name = '2026/2027'
on conflict (schedule_id, item_code) do update set
  item_label = excluded.item_label, amount = excluded.amount,
  is_optional = excluded.is_optional, is_selected_by_default = excluded.is_selected_by_default, sort_order = excluded.sort_order;

-- Integrated returning item breakdown is supplied in the source for all terms.
with rows(level_code, term_code, item_code, item_label, amount, sort_order) as (values
  ('nursery','first','development','Development levy',2000::numeric,1),
  ('nursery','first','tuition','Tuition',47000,2),
  ('nursery','first','feeding','Feeding',29000,3),
  ('nursery','first','materials','Learning materials',28000,4),
  ('nursery','first','exam','Examination fee',2000,5),
  ('nursery','second','development','Development levy',2000,1),
  ('nursery','second','tuition','Tuition',47000,2),
  ('nursery','second','feeding','Feeding',29000,3),
  ('nursery','second','materials','Learning materials',3000,4),
  ('nursery','second','exam','Examination fee',2000,5),
  ('nursery','third','development','Development levy',2000,1),
  ('nursery','third','tuition','Tuition',47000,2),
  ('nursery','third','feeding','Feeding',29000,3),
  ('nursery','third','materials','Learning materials',3000,4),
  ('nursery','third','exam','Examination fee',2000,5),
  ('primary','first','development','Development levy',2000,1),
  ('primary','first','tuition','Tuition',50000,2),
  ('primary','first','feeding','Feeding',30000,3),
  ('primary','first','materials','Learning materials',39000,4),
  ('primary','first','exam','Examination fee',2500,5),
  ('primary','second','development','Development levy',2000,1),
  ('primary','second','tuition','Tuition',50000,2),
  ('primary','second','feeding','Feeding',30000,3),
  ('primary','second','materials','Learning materials',3000,4),
  ('primary','second','exam','Examination fee',2500,5),
  ('primary','third','development','Development levy',2000,1),
  ('primary','third','tuition','Tuition',50000,2),
  ('primary','third','feeding','Feeding',30000,3),
  ('primary','third','materials','Learning materials',3000,4),
  ('primary','third','exam','Examination fee',2500,5),
  ('secondary','first','development','Development levy',2000,1),
  ('secondary','first','tuition','Tuition',58000,2),
  ('secondary','first','feeding','Feeding',30000,3),
  ('secondary','first','materials','Learning materials',40000,4),
  ('secondary','first','exam','Examination fee',3000,5),
  ('secondary','second','development','Development levy',2000,1),
  ('secondary','second','tuition','Tuition',58000,2),
  ('secondary','second','feeding','Feeding',30000,3),
  ('secondary','second','materials','Learning materials',3000,4),
  ('secondary','second','exam','Examination fee',3000,5),
  ('secondary','third','development','Development levy',2000,1),
  ('secondary','third','tuition','Tuition',58000,2),
  ('secondary','third','feeding','Feeding',30000,3),
  ('secondary','third','materials','Learning materials',3000,4),
  ('secondary','third','exam','Examination fee',3000,5)
)
insert into public.school_fee_schedule_items (schedule_id, item_code, item_label, amount, is_optional, is_selected_by_default, sort_order)
select f.id, r.item_code, r.item_label, r.amount, r.item_code = 'feeding', r.item_code <> 'feeding', r.sort_order
from rows r
join public.school_fee_schedules f
  on f.track_code = 'integrated' and f.student_type = 'returning'
 and f.level_code = r.level_code and f.term_code = r.term_code
join public.academic_sessions s on s.id = f.session_id and s.name = '2026/2027'
on conflict (schedule_id, item_code) do update set
  amount = excluded.amount, is_optional = excluded.is_optional,
  is_selected_by_default = excluded.is_selected_by_default,
  sort_order = excluded.sort_order;

comment on table public.school_fee_schedules is
  'Official 2026/2027 school fee totals. Rows requiring confirmation must not be used to issue invoices.';
comment on table public.school_fee_schedule_items is
  'Source itemisation for the official 2026/2027 fee schedule; optional items are explicitly flagged.';
comment on table public.school_payment_instructions is
  'Bank instructions from the 2026/2027 source document. Account-name conflict remains unverified until management confirms it.';

notify pgrst, 'reload schema';
commit;
