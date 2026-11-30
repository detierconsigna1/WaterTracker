-- =============================================================================
-- WaterTrack · 0005_billing.sql
--
-- Additive billing module for resident water accounts, bills, payments and
-- receipts. Nothing in this migration drops or rewrites the existing report,
-- incident, source, sanitation or user tables.
--
-- Design notes
--   • Money is numeric(12,2) in PHP; balances are derived from completed
--     payments and guarded by triggers, never trusted from the client.
--   • Residents may read only their own account, bills, payments and receipts.
--   • Payment writes go through SECURITY DEFINER functions, so the client can
--     never insert a completed payment or change an amount directly.
--   • Demo payments are explicitly flagged. A production deployment must add a
--     provider verification function before a real payment becomes 'completed'.
--   • Every payment status transition is copied to payment_audit and audit_logs.
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. Enums
-- ---------------------------------------------------------------------------
create type public.account_status       as enum ('active', 'inactive', 'disconnected');
create type public.connection_status    as enum ('connected', 'disconnected', 'suspended');
create type public.bill_status          as enum ('unpaid', 'partial', 'paid', 'overdue', 'cancelled');
create type public.payment_status       as enum ('pending', 'completed', 'failed', 'cancelled');
create type public.payment_method_kind  as enum ('gcash', 'maya', 'cash_office', 'bank_transfer');
create type public.payment_channel      as enum ('digital', 'cash', 'bank');
create type public.service_status_level as enum ('normal', 'maintenance', 'interruption', 'emergency');
create type public.announcement_type    as enum (
  'interruption', 'maintenance', 'restoration', 'payment_reminder', 'emergency', 'general'
);
create type public.announcement_status  as enum ('active', 'scheduled', 'resolved', 'expired');

-- ---------------------------------------------------------------------------
-- 2. Payment methods (configuration; cash and e-wallet options)
-- ---------------------------------------------------------------------------
create table public.payment_methods (
  id                    text primary key,
  name                  text not null,
  kind                  public.payment_method_kind not null,
  channel               public.payment_channel not null,
  instructions          text not null default '',
  enabled               boolean not null default true,
  requires_verification boolean not null default true,
  fee                   numeric(12,2) not null default 0 check (fee >= 0),
  is_demo               boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  deleted_at            timestamptz,
  constraint payment_methods_name_len check (char_length(btrim(name)) between 2 and 80)
);

insert into public.payment_methods
  (id, name, kind, channel, instructions, enabled, requires_verification, fee, is_demo)
values
  ('pm-gcash', 'GCash (demo)', 'gcash', 'digital',
   'Demo e-wallet checkout. No real GCash request is created and no money is moved.',
   true, true, 0, true),
  ('pm-maya', 'Maya (demo)', 'maya', 'digital',
   'Demo e-wallet checkout. No real Maya request is created and no money is moved.',
   true, true, 0, true),
  ('pm-cash', 'Cash at Barangay Office', 'cash_office', 'cash',
   'Bring your bill reference to the Barangay Treasurer. The payment stays pending until the cashier verifies it.',
   true, true, 0, true),
  ('pm-bank', 'Bank transfer (demo)', 'bank_transfer', 'bank',
   'Demo bank transfer. No real account is debited. A treasurer must verify the deposit reference.',
   true, true, 0, true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Water accounts (one service connection per account number)
-- ---------------------------------------------------------------------------
create table public.water_accounts (
  id                 uuid primary key default gen_random_uuid(),
  account_no         text not null,
  user_id            uuid not null references public.users(id) on delete restrict,
  household_id       uuid references public.households(id) on delete set null,
  purok_id           uuid not null references public.puroks(id) on delete restrict,
  source_id          uuid references public.water_sources(id) on delete set null,
  holder_name        text not null,
  meter_no           text not null,
  address_line       text,
  status             public.account_status not null default 'active',
  connection_status  public.connection_status not null default 'connected',
  is_demo            boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  deleted_at         timestamptz,
  constraint water_accounts_holder_len check (char_length(btrim(holder_name)) between 2 and 120)
);

create unique index water_accounts_no_uq on public.water_accounts (account_no) where deleted_at is null;
create unique index water_accounts_meter_uq on public.water_accounts (meter_no) where deleted_at is null;
create index water_accounts_user_idx on public.water_accounts (user_id) where deleted_at is null;
create index water_accounts_purok_idx on public.water_accounts (purok_id) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 4. Bills and bill details
-- ---------------------------------------------------------------------------
create table public.water_bills (
  id              uuid primary key default gen_random_uuid(),
  bill_no         text not null,
  account_id      uuid not null references public.water_accounts(id) on delete cascade,
  user_id         uuid not null references public.users(id) on delete restrict,
  purok_id        uuid not null references public.puroks(id) on delete restrict,
  billing_period  text not null,
  period_start    date not null,
  period_end      date not null,
  issue_date      date not null default current_date,
  due_date        date not null,
  amount_due      numeric(12,2) not null check (amount_due >= 0),
  amount_paid     numeric(12,2) not null default 0 check (amount_paid >= 0),
  status          public.bill_status not null default 'unpaid',
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz,
  constraint water_bills_period_chk check (period_end >= period_start),
  constraint water_bills_due_chk    check (due_date >= issue_date),
  constraint water_bills_paid_chk   check (amount_paid <= amount_due)
);

create unique index water_bills_no_uq on public.water_bills (bill_no) where deleted_at is null;
create unique index water_bills_account_period_uq
  on public.water_bills (account_id, billing_period) where deleted_at is null;
create index water_bills_user_idx on public.water_bills (user_id, due_date desc) where deleted_at is null;
create index water_bills_account_idx on public.water_bills (account_id, issue_date desc) where deleted_at is null;
create index water_bills_open_idx on public.water_bills (status, due_date) where deleted_at is null;

create table public.water_bill_details (
  id                   uuid primary key default gen_random_uuid(),
  bill_id              uuid not null unique references public.water_bills(id) on delete cascade,
  previous_reading     numeric(12,2) not null default 0 check (previous_reading >= 0),
  current_reading      numeric(12,2) not null default 0 check (current_reading >= 0),
  consumption_m3       numeric(12,2) not null default 0 check (consumption_m3 >= 0),
  rate_per_m3          numeric(12,2) not null default 0 check (rate_per_m3 >= 0),
  water_charge         numeric(12,2) not null default 0 check (water_charge >= 0),
  other_charges        jsonb not null default '[]'::jsonb,
  total_amount         numeric(12,2) not null default 0 check (total_amount >= 0),
  reading_date         date,
  is_demo              boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint water_bill_details_reading_chk check (current_reading >= previous_reading)
);

create index water_bill_details_bill_idx on public.water_bill_details (bill_id);

-- ---------------------------------------------------------------------------
-- 5. Payments and receipts
-- ---------------------------------------------------------------------------
create sequence public.water_payment_ref_seq start 1;
create sequence public.payment_receipt_seq start 1;

create table public.water_payments (
  id                  uuid primary key default gen_random_uuid(),
  transaction_ref     text not null,
  bill_id             uuid not null references public.water_bills(id) on delete restrict,
  account_id          uuid not null references public.water_accounts(id) on delete restrict,
  user_id             uuid not null references public.users(id) on delete restrict,
  amount              numeric(12,2) not null check (amount > 0),
  method_id           text not null references public.payment_methods(id) on update cascade,
  method_name         text not null,
  status              public.payment_status not null default 'pending',
  paid_at             timestamptz,
  verified_at         timestamptz,
  verified_by         uuid references public.users(id) on delete set null,
  verification_note   text not null default '',
  receipt_id          uuid,
  failure_reason      text,
  is_demo             boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint payments_verified_chk check (
    status <> 'completed' or (paid_at is not null and verified_at is not null)
  )
);

create unique index water_payments_ref_uq on public.water_payments (transaction_ref);
create index water_payments_user_idx on public.water_payments (user_id, created_at desc);
create index water_payments_bill_idx on public.water_payments (bill_id, created_at desc);
create index water_payments_pending_idx on public.water_payments (bill_id) where status = 'pending';

create table public.payment_receipts (
  id           uuid primary key default gen_random_uuid(),
  receipt_no   text not null,
  payment_id   uuid not null unique references public.water_payments(id) on delete restrict,
  bill_id      uuid not null references public.water_bills(id) on delete restrict,
  user_id      uuid not null references public.users(id) on delete restrict,
  account_id   uuid not null references public.water_accounts(id) on delete restrict,
  issued_at    timestamptz not null default now(),
  is_demo      boolean not null default true,
  created_at   timestamptz not null default now()
);

create unique index payment_receipts_no_uq on public.payment_receipts (receipt_no);
create index payment_receipts_user_idx on public.payment_receipts (user_id, issued_at desc);

alter table public.water_payments
  add constraint water_payments_receipt_fk
  foreign key (receipt_id) references public.payment_receipts(id) on delete set null;

-- ---------------------------------------------------------------------------
-- 6. Consumption history, service status and announcements
-- ---------------------------------------------------------------------------
create table public.water_consumption (
  id               uuid primary key default gen_random_uuid(),
  account_id       uuid not null references public.water_accounts(id) on delete cascade,
  user_id          uuid not null references public.users(id) on delete restrict,
  period           text not null,
  period_start     date not null,
  previous_reading numeric(12,2) not null default 0 check (previous_reading >= 0),
  current_reading  numeric(12,2) not null default 0 check (current_reading >= 0),
  consumption_m3   numeric(12,2) not null default 0 check (consumption_m3 >= 0),
  average_daily_m3 numeric(12,2) not null default 0 check (average_daily_m3 >= 0),
  is_demo          boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint water_consumption_reading_chk check (current_reading >= previous_reading)
);

create unique index water_consumption_account_period_uq
  on public.water_consumption (account_id, period_start);
create index water_consumption_user_idx on public.water_consumption (user_id, period_start desc);

create table public.water_service_status (
  id                     uuid primary key default gen_random_uuid(),
  purok_id               uuid not null unique references public.puroks(id) on delete cascade,
  status                 public.service_status_level not null default 'normal',
  supply_availability    text not null default 'Available',
  scheduled_maintenance  text,
  current_interruption   text,
  is_demo                boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create table public.announcements (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  body        text not null,
  type        public.announcement_type not null default 'general',
  status      public.announcement_status not null default 'active',
  purok_id    uuid references public.puroks(id) on delete cascade,
  published_at timestamptz not null default now(),
  expires_at  timestamptz,
  created_by  uuid references public.users(id) on delete set null,
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  constraint announcements_title_len check (char_length(btrim(title)) between 3 and 140)
);

create index announcements_publish_idx on public.announcements (published_at desc) where deleted_at is null;
create index announcements_purok_idx on public.announcements (purok_id) where deleted_at is null;

-- ---------------------------------------------------------------------------
-- 7. Payment audit trail (append-only)
-- ---------------------------------------------------------------------------
create table public.payment_audit (
  id          bigint generated always as identity primary key,
  payment_id  uuid not null references public.water_payments(id) on delete cascade,
  bill_id     uuid not null references public.water_bills(id) on delete cascade,
  actor_id    uuid references public.users(id) on delete set null,
  action      text not null,
  from_status public.payment_status,
  to_status   public.payment_status not null,
  note        text not null default '',
  created_at  timestamptz not null default now()
);

create index payment_audit_payment_idx on public.payment_audit (payment_id, created_at desc);
create index payment_audit_bill_idx on public.payment_audit (bill_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 8. updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
  tables text[] := array[
    'payment_methods','water_accounts','water_bills','water_bill_details',
    'water_payments','water_consumption','water_service_status','announcements'
  ];
begin
  foreach t in array tables loop
    execute format(
      'create trigger trg_touch_%1$s before update on public.%1$I
         for each row execute function public.fn_touch_updated_at()', t);
  end loop;
end;
$$;

-- Keep amount_paid and status consistent with the bill's due date.
create or replace function public.fn_sync_water_bill_status()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.status = 'cancelled' then
    return new;
  end if;

  if new.amount_paid >= new.amount_due - 0.005 then
    new.status := 'paid';
  elsif new.due_date < (now() at time zone 'Asia/Manila')::date then
    if new.amount_paid > 0 then
      new.status := 'overdue';
    else
      new.status := 'overdue';
    end if;
  elsif new.amount_paid > 0 then
    new.status := 'partial';
  else
    new.status := 'unpaid';
  end if;

  return new;
end;
$$;

create trigger trg_sync_water_bill_status
  before insert or update of amount_due, amount_paid, due_date, status
  on public.water_bills
  for each row execute function public.fn_sync_water_bill_status();

-- Every payment status change is appended to payment_audit and audit_logs.
create or replace function public.fn_audit_payment_status()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor uuid;
  v_action text;
begin
  v_actor := case
    when auth.uid() is not null and exists (select 1 from public.users u where u.id = auth.uid())
      then auth.uid()
    else null
  end;

  if tg_op = 'INSERT' then
    insert into public.payment_audit
      (payment_id, bill_id, actor_id, action, from_status, to_status, note)
    values
      (new.id, new.bill_id, v_actor, 'Payment created', null, new.status,
       coalesce(new.method_name, '') || ' · ' || new.transaction_ref);

    insert into public.audit_logs (actor_id, action, entity_type, entity_id, after)
    values (v_actor, 'payment.create', 'water_payment', new.id, to_jsonb(new));
  elsif new.status is distinct from old.status then
    v_action := case new.status
      when 'completed' then 'Payment verified'
      when 'failed'    then 'Payment failed'
      when 'cancelled' then 'Payment cancelled'
      else 'Payment status changed'
    end;

    insert into public.payment_audit
      (payment_id, bill_id, actor_id, action, from_status, to_status, note)
    values
      (new.id, new.bill_id, v_actor, v_action, old.status, new.status,
       coalesce(new.verification_note, new.failure_reason, ''));

    insert into public.audit_logs (actor_id, action, entity_type, entity_id, before, after)
    values (v_actor, 'payment.status', 'water_payment', new.id, to_jsonb(old), to_jsonb(new));
  end if;

  return new;
end;
$$;

create trigger trg_audit_payment_status
  after insert or update of status on public.water_payments
  for each row execute function public.fn_audit_payment_status();

-- ---------------------------------------------------------------------------
-- 9. Resident payment RPCs
-- ---------------------------------------------------------------------------
create or replace function public.fn_start_water_payment(
  p_bill_id   uuid,
  p_method_id text,
  p_amount    numeric
)
returns public.water_payments
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := auth.uid();
  v_bill      public.water_bills;
  v_account   public.water_accounts;
  v_method    public.payment_methods;
  v_balance   numeric(12,2);
  v_payment   public.water_payments;
  v_ref       text;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED' using hint = 'Sign in before paying a water bill.';
  end if;

  select * into v_bill
  from public.water_bills
  where id = p_bill_id and deleted_at is null
  for update;

  if not found then
    raise exception 'BILL_NOT_FOUND' using hint = 'The bill does not exist or was removed.';
  end if;
  if v_bill.user_id <> v_uid then
    raise exception 'NOT_BILL_OWNER' using hint = 'You can only pay your own water bill.';
  end if;
  if v_bill.status = 'cancelled' then
    raise exception 'BILL_CANCELLED' using hint = 'This bill was cancelled.';
  end if;

  select * into v_account
  from public.water_accounts
  where id = v_bill.account_id and user_id = v_uid and deleted_at is null;

  if not found then
    raise exception 'ACCOUNT_NOT_FOUND' using hint = 'No water account is linked to this profile.';
  end if;
  if v_account.status <> 'active' or v_account.connection_status <> 'connected' then
    raise exception 'ACCOUNT_INACTIVE' using hint = 'Contact the barangay office before paying.';
  end if;

  v_balance := round(v_bill.amount_due - v_bill.amount_paid, 2);
  if v_balance <= 0 then
    raise exception 'BILL_ALREADY_PAID' using hint = 'This bill is already fully paid.';
  end if;
  if p_amount is null or p_amount <= 0 or p_amount > v_balance then
    raise exception 'INVALID_AMOUNT' using hint = 'The amount must be greater than zero and no more than the remaining balance.';
  end if;

  if exists (
    select 1 from public.water_payments p
    where p.bill_id = v_bill.id and p.status = 'pending'
  ) then
    raise exception 'PAYMENT_PENDING' using hint = 'A payment for this bill is already waiting for verification.';
  end if;

  select * into v_method
  from public.payment_methods
  where id = p_method_id and enabled and deleted_at is null;

  if not found then
    raise exception 'METHOD_UNAVAILABLE' using hint = 'Choose an available payment method.';
  end if;

  v_ref := 'TXN-' || to_char(now() at time zone 'Asia/Manila', 'YYYYMMDD') || '-' ||
           lpad(nextval('public.water_payment_ref_seq')::text, 5, '0');

  insert into public.water_payments (
    transaction_ref, bill_id, account_id, user_id, amount,
    method_id, method_name, status, is_demo
  ) values (
    v_ref, v_bill.id, v_bill.account_id, v_uid, round(p_amount, 2),
    v_method.id, v_method.name, 'pending', true
  )
  returning * into v_payment;

  return v_payment;
end;
$$;

create or replace function public.fn_verify_demo_payment(
  p_payment_id uuid,
  p_note       text default null
)
returns public.water_payments
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := auth.uid();
  v_payment   public.water_payments;
  v_bill      public.water_bills;
  v_receipt   public.payment_receipts;
  v_is_admin  boolean := public.fn_is_admin();
  v_note      text;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED' using hint = 'Sign in before verifying a payment.';
  end if;

  select * into v_payment
  from public.water_payments
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'PAYMENT_NOT_FOUND' using hint = 'The payment does not exist.';
  end if;
  if v_payment.user_id <> v_uid and not v_is_admin then
    raise exception 'NOT_PAYMENT_OWNER' using hint = 'You can only verify your own payment.';
  end if;
  if v_payment.status <> 'pending' then
    raise exception 'PAYMENT_NOT_PENDING' using hint = 'Only a pending payment can be verified.';
  end if;
  if not v_payment.is_demo then
    raise exception 'PROVIDER_VERIFICATION_REQUIRED' using hint = 'Real payments must be verified by the provider.';
  end if;

  select * into v_bill
  from public.water_bills
  where id = v_payment.bill_id
  for update;

  if not found then
    raise exception 'BILL_NOT_FOUND' using hint = 'The bill for this payment was removed.';
  end if;

  v_note := coalesce(
    nullif(btrim(p_note), ''),
    'Demo verification only. No payment gateway was contacted and no real money was moved.'
  );

  insert into public.payment_receipts
    (receipt_no, payment_id, bill_id, user_id, account_id, issued_at, is_demo)
  values (
    'RCPT-' || to_char(now() at time zone 'Asia/Manila', 'YYYYMM') || '-' ||
      lpad(nextval('public.payment_receipt_seq')::text, 5, '0'),
    v_payment.id, v_payment.bill_id, v_payment.user_id, v_payment.account_id,
    now(), true
  )
  returning * into v_receipt;

  update public.water_payments
  set status = 'completed',
      paid_at = now(),
      verified_at = now(),
      verified_by = v_uid,
      verification_note = v_note,
      receipt_id = v_receipt.id
  where id = v_payment.id
  returning * into v_payment;

  update public.water_bills
  set amount_paid = least(amount_due, round(amount_paid + v_payment.amount, 2))
  where id = v_bill.id;

  insert into public.notifications (user_id, type, title, body, entity_type, entity_id, action_url)
  values (
    v_bill.user_id,
    'system',
    'Payment confirmed (demo)',
    v_payment.transaction_ref || ' was verified in demo mode. Receipt ' || v_receipt.receipt_no || '.',
    'water_payment',
    v_payment.id,
    '/my-bills'
  );

  return v_payment;
end;
$$;

create or replace function public.fn_mark_water_payment_failed(
  p_payment_id uuid,
  p_reason     text
)
returns public.water_payments
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := auth.uid();
  v_payment public.water_payments;
  v_admin   boolean := public.fn_is_admin();
  v_reason  text := nullif(btrim(p_reason), '');
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED' using hint = 'Sign in first.';
  end if;
  if v_reason is null or char_length(v_reason) < 5 then
    raise exception 'REASON_REQUIRED' using hint = 'Add a short reason for the failed payment.';
  end if;

  select * into v_payment
  from public.water_payments
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'PAYMENT_NOT_FOUND' using hint = 'The payment does not exist.';
  end if;
  if v_payment.user_id <> v_uid and not v_admin then
    raise exception 'NOT_PAYMENT_OWNER' using hint = 'You can only update your own payment.';
  end if;
  if v_payment.status <> 'pending' then
    raise exception 'PAYMENT_NOT_PENDING' using hint = 'Only a pending payment can be marked failed.';
  end if;

  update public.water_payments
  set status = 'failed',
      failure_reason = v_reason,
      verification_note = v_reason,
      verified_at = now(),
      verified_by = v_uid
  where id = v_payment.id
  returning * into v_payment;

  return v_payment;
end;
$$;

revoke all on function public.fn_start_water_payment(uuid, text, numeric) from public;
revoke all on function public.fn_verify_demo_payment(uuid, text) from public;
revoke all on function public.fn_mark_water_payment_failed(uuid, text) from public;
grant execute on function public.fn_start_water_payment(uuid, text, numeric) to authenticated;
grant execute on function public.fn_verify_demo_payment(uuid, text) to authenticated;
grant execute on function public.fn_mark_water_payment_failed(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 10. Row level security
-- ---------------------------------------------------------------------------
alter table public.payment_methods     enable row level security;
alter table public.water_accounts      enable row level security;
alter table public.water_bills         enable row level security;
alter table public.water_bill_details  enable row level security;
alter table public.water_payments      enable row level security;
alter table public.payment_receipts    enable row level security;
alter table public.water_consumption   enable row level security;
alter table public.water_service_status enable row level security;
alter table public.announcements       enable row level security;
alter table public.payment_audit       enable row level security;

create policy payment_methods_read on public.payment_methods
  for select to authenticated
  using (enabled and deleted_at is null);
create policy payment_methods_admin_write on public.payment_methods
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy water_accounts_read_own on public.water_accounts
  for select to authenticated
  using (deleted_at is null and (user_id = auth.uid() or public.fn_is_admin()));
create policy water_accounts_admin_write on public.water_accounts
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy water_bills_read_own on public.water_bills
  for select to authenticated
  using (deleted_at is null and (user_id = auth.uid() or public.fn_is_admin()));
create policy water_bills_admin_write on public.water_bills
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy water_bill_details_read_own on public.water_bill_details
  for select to authenticated
  using (
    exists (
      select 1 from public.water_bills b
      where b.id = water_bill_details.bill_id
        and b.deleted_at is null
        and (b.user_id = auth.uid() or public.fn_is_admin())
    )
  );
create policy water_bill_details_admin_write on public.water_bill_details
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy water_payments_read_own on public.water_payments
  for select to authenticated
  using (user_id = auth.uid() or public.fn_is_admin());
-- No INSERT/UPDATE/DELETE policy: payments are only written by the RPCs above.

create policy payment_receipts_read_own on public.payment_receipts
  for select to authenticated
  using (user_id = auth.uid() or public.fn_is_admin());
-- No write policy: receipts are issued by fn_verify_demo_payment.

create policy water_consumption_read_own on public.water_consumption
  for select to authenticated
  using (user_id = auth.uid() or public.fn_is_admin());
create policy water_consumption_admin_write on public.water_consumption
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy water_service_status_read on public.water_service_status
  for select to authenticated using (true);
create policy water_service_status_admin_write on public.water_service_status
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy announcements_read on public.announcements
  for select to authenticated
  using (
    deleted_at is null
    and (
      public.fn_is_admin()
      or purok_id is null
      or purok_id = public.fn_current_purok()
    )
  );
create policy announcements_admin_write on public.announcements
  for all to authenticated
  using (public.fn_is_admin()) with check (public.fn_is_admin());

create policy payment_audit_read_own on public.payment_audit
  for select to authenticated
  using (
    public.fn_is_admin()
    or exists (
      select 1 from public.water_payments p
      where p.id = payment_audit.payment_id
        and p.user_id = auth.uid()
    )
  );
-- Append-only: no INSERT/UPDATE/DELETE policy. The trigger and RPCs write it.

-- ---------------------------------------------------------------------------
-- 11. Demo helper: link a seeded account to a resident (admin only)
-- ---------------------------------------------------------------------------
create or replace function public.fn_admin_create_demo_account(
  p_user_id   uuid,
  p_account_no text,
  p_meter_no  text,
  p_holder    text,
  p_address   text default null
)
returns public.water_accounts
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user    public.users;
  v_account public.water_accounts;
  v_source  uuid;
begin
  if not public.fn_is_admin() then
    raise exception 'NOT_ADMIN' using hint = 'Only an administrator can create a water account.';
  end if;

  select * into v_user from public.users where id = p_user_id and deleted_at is null;
  if not found then
    raise exception 'USER_NOT_FOUND' using hint = 'Resident not found.';
  end if;
  if v_user.role_id <> 'resident' then
    raise exception 'NOT_RESIDENT' using hint = 'Water accounts are linked to residents.';
  end if;

  select id into v_source
  from public.water_sources
  where purok_id = v_user.purok_id and is_active and deleted_at is null
  order by created_at
  limit 1;

  insert into public.water_accounts (
    account_no, user_id, household_id, purok_id, source_id,
    holder_name, meter_no, address_line, status, connection_status, is_demo
  ) values (
    p_account_no, v_user.id, v_user.household_id, v_user.purok_id, v_source,
    p_holder, p_meter_no, coalesce(p_address, v_user.address_line),
    'active', 'connected', true
  )
  returning * into v_account;

  return v_account;
end;
$$;

revoke all on function public.fn_admin_create_demo_account(uuid, text, text, text, text) from public;
grant execute on function public.fn_admin_create_demo_account(uuid, text, text, text, text) to authenticated;

commit;
