-- Raincheck MVP: accounts, virtual-credit wallet, bets, withdrawals, admin tools, AARRR metrics.
--
-- Money rule: nobody writes balances directly. Every change goes through
-- private.apply_tx(), which updates profiles.balance and appends a row to
-- public.transactions in the same statement batch. Clients only read.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  balance numeric(12, 2) not null default 0 check (balance >= 0),
  is_admin boolean not null default false,
  referral_code text not null unique,
  referred_by uuid references public.profiles (id) on delete set null,
  referral_rewarded boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.bets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  city_id text not null,
  event_date date not null,
  threshold text not null check (threshold in ('light', 'moderate', 'heavy')),
  time_window text not null check (time_window in ('allday', 'morning', 'afternoon', 'evening')),
  stake numeric(12, 2) not null check (stake > 0),
  price numeric(6, 4) not null check (price > 0 and price < 1),
  payout numeric(12, 2) not null check (payout > 0),
  consensus numeric(6, 4) not null,
  forecast jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active', 'won', 'lost')),
  recorded_mm numeric(8, 2),
  settled_at timestamptz,
  settled_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index bets_user_idx on public.bets (user_id, created_at desc);
create index bets_status_date_idx on public.bets (status, event_date);

create table public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  destination text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  processed_at timestamptz,
  processed_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index withdrawals_user_idx on public.withdrawals (user_id, created_at desc);
create index withdrawals_status_idx on public.withdrawals (status, created_at);

create table public.transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('signup_bonus', 'bet', 'payout', 'withdrawal', 'withdrawal_refund', 'admin_grant', 'referral_bonus')),
  amount numeric(12, 2) not null check (amount <> 0),
  balance_after numeric(12, 2) not null,
  memo text,
  bet_id uuid references public.bets (id) on delete set null,
  withdrawal_id uuid references public.withdrawals (id) on delete set null,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index transactions_user_idx on public.transactions (user_id, created_at desc);

-- Product analytics for the AARRR funnel (clicks we can't see in other tables).
create table public.analytics_events (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  name text not null check (name in ('deposit_click', 'referral_copy', 'referral_share', 'feature_interest', 'withdraw_open')),
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index analytics_events_name_idx on public.analytics_events (name, created_at);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function private.random_code(len int)
returns text
language sql
volatile
set search_path = ''
as $$
  -- No 0/O/1/I so codes are easy to read aloud.
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, len);
$$;

-- The only place balances change.
create or replace function private.apply_tx(
  p_user uuid,
  p_kind text,
  p_amount numeric,
  p_memo text default null,
  p_bet uuid default null,
  p_withdrawal uuid default null,
  p_actor uuid default null
)
returns numeric
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_balance numeric(12, 2);
begin
  update public.profiles
     set balance = balance + p_amount
   where id = p_user
  returning balance into v_balance;

  if not found then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;
  -- profiles.balance has a CHECK (balance >= 0); an overdraft fails above with 23514.

  insert into public.transactions (user_id, kind, amount, balance_after, memo, bet_id, withdrawal_id, created_by)
  values (p_user, p_kind, p_amount, v_balance, p_memo, p_bet, p_withdrawal, p_actor);

  return v_balance;
end;
$$;

-- ---------------------------------------------------------------------------
-- Sign-up: profile + referral code + $10 starting credit
-- ---------------------------------------------------------------------------

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
  v_referrer uuid;
  v_ref_input text := upper(trim(coalesce(new.raw_user_meta_data ->> 'referral_code', '')));
begin
  loop
    v_code := private.random_code(6);
    exit when not exists (select 1 from public.profiles where referral_code = v_code);
  end loop;

  if v_ref_input <> '' then
    select id into v_referrer from public.profiles where referral_code = v_ref_input;
  end if;

  insert into public.profiles (id, email, referral_code, referred_by)
  values (new.id, coalesce(new.email, ''), v_code, v_referrer);

  perform private.apply_tx(new.id, 'signup_bonus', 10, 'Welcome credit');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Bets (called by the place-bet Edge Function with the service role, after it
-- has priced the cover server-side from live forecasts)
-- ---------------------------------------------------------------------------

create or replace function public.place_bet(
  p_user uuid,
  p_title text,
  p_city text,
  p_date date,
  p_threshold text,
  p_window text,
  p_stake numeric,
  p_price numeric,
  p_consensus numeric,
  p_forecast jsonb
)
returns public.bets
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_bet public.bets;
  v_profile public.profiles;
  v_code text;
  v_first boolean;
begin
  if p_stake < 1 or p_stake > 5000 or p_stake <> round(p_stake) then
    raise exception 'Stake must be a whole amount between $1 and $5,000' using errcode = 'P0001';
  end if;

  select * into v_profile from public.profiles where id = p_user for update;
  if not found then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;
  if v_profile.balance < p_stake then
    raise exception 'Not enough credit: balance is $%', v_profile.balance using errcode = 'P0001';
  end if;

  v_first := not exists (select 1 from public.bets where user_id = p_user);

  loop
    v_code := 'RC-' || private.random_code(6);
    exit when not exists (select 1 from public.bets where code = v_code);
  end loop;

  insert into public.bets (code, user_id, title, city_id, event_date, threshold, time_window, stake, price, payout, consensus, forecast)
  values (v_code, p_user, left(p_title, 120), p_city, p_date, p_threshold, p_window, p_stake, p_price, round(p_stake / p_price, 2), p_consensus, p_forecast)
  returning * into v_bet;

  perform private.apply_tx(p_user, 'bet', -p_stake, v_bet.title, v_bet.id);

  -- Referral: when an invited user places their first cover, both sides get $5.
  if v_first and v_profile.referred_by is not null and not v_profile.referral_rewarded then
    update public.profiles set referral_rewarded = true where id = p_user;
    perform private.apply_tx(p_user, 'referral_bonus', 5, 'Invited by a friend');
    perform private.apply_tx(v_profile.referred_by, 'referral_bonus', 5, 'Friend placed their first cover');
  end if;

  return v_bet;
end;
$$;

-- ---------------------------------------------------------------------------
-- Withdrawals (user)
-- ---------------------------------------------------------------------------

create or replace function public.request_withdrawal(p_amount numeric, p_destination text)
returns public.withdrawals
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_balance numeric;
  v_w public.withdrawals;
begin
  if v_user is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  if p_amount is null or p_amount < 5 then
    raise exception 'Minimum withdrawal is $5' using errcode = 'P0001';
  end if;
  if p_amount <> round(p_amount, 2) then
    raise exception 'Use at most two decimal places' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_destination), '') = '' or length(p_destination) > 200 then
    raise exception 'Tell us where to send it' using errcode = 'P0001';
  end if;

  select balance into v_balance from public.profiles where id = v_user for update;
  if v_balance < p_amount then
    raise exception 'Not enough credit: balance is $%', v_balance using errcode = 'P0001';
  end if;

  insert into public.withdrawals (user_id, amount, destination)
  values (v_user, p_amount, trim(p_destination))
  returning * into v_w;

  -- Held immediately so the same credit can't also be bet; refunded if rejected.
  perform private.apply_tx(v_user, 'withdrawal', -p_amount, 'Withdrawal request', null, v_w.id);
  return v_w;
end;
$$;

-- ---------------------------------------------------------------------------
-- Referral stats (user)
-- ---------------------------------------------------------------------------

create or replace function public.my_referral_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'invited', (select count(*) from public.profiles where referred_by = auth.uid()),
    'activated', (select count(*) from public.profiles where referred_by = auth.uid() and referral_rewarded),
    'earned', coalesce((select sum(amount) from public.transactions where user_id = auth.uid() and kind = 'referral_bonus' and memo = 'Friend placed their first cover'), 0)
  );
$$;

-- ---------------------------------------------------------------------------
-- Admin
-- ---------------------------------------------------------------------------

create or replace function private.require_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

create or replace function public.admin_settle_bet(p_bet uuid, p_won boolean, p_recorded_mm numeric default null)
returns public.bets
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := private.require_admin();
  v_bet public.bets;
begin
  select * into v_bet from public.bets where id = p_bet for update;
  if not found then
    raise exception 'Cover not found' using errcode = 'P0002';
  end if;
  if v_bet.status <> 'active' then
    raise exception 'Cover % is already settled', v_bet.code using errcode = 'P0001';
  end if;

  update public.bets
     set status = case when p_won then 'won' else 'lost' end,
         recorded_mm = p_recorded_mm,
         settled_at = now(),
         settled_by = v_admin
   where id = p_bet
  returning * into v_bet;

  if p_won then
    perform private.apply_tx(v_bet.user_id, 'payout', v_bet.payout, 'Rain payout · ' || v_bet.code, v_bet.id, null, v_admin);
  end if;
  return v_bet;
end;
$$;

create or replace function public.admin_grant(p_user uuid, p_amount numeric, p_memo text)
returns numeric
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := private.require_admin();
begin
  if p_amount is null or p_amount = 0 or p_amount <> round(p_amount, 2) then
    raise exception 'Enter a non-zero amount with at most two decimals' using errcode = 'P0001';
  end if;
  return private.apply_tx(p_user, 'admin_grant', p_amount, coalesce(nullif(trim(p_memo), ''), 'Manual adjustment'), null, null, v_admin);
end;
$$;

create or replace function public.admin_process_withdrawal(p_id uuid, p_approve boolean, p_note text default null)
returns public.withdrawals
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := private.require_admin();
  v_w public.withdrawals;
begin
  select * into v_w from public.withdrawals where id = p_id for update;
  if not found then
    raise exception 'Withdrawal not found' using errcode = 'P0002';
  end if;
  if v_w.status <> 'pending' then
    raise exception 'Withdrawal already %', v_w.status using errcode = 'P0001';
  end if;

  update public.withdrawals
     set status = case when p_approve then 'approved' else 'rejected' end,
         admin_note = nullif(trim(coalesce(p_note, '')), ''),
         processed_at = now(),
         processed_by = v_admin
   where id = p_id
  returning * into v_w;

  if not p_approve then
    perform private.apply_tx(v_w.user_id, 'withdrawal_refund', v_w.amount, 'Withdrawal rejected', null, v_w.id, v_admin);
  end if;
  return v_w;
end;
$$;

-- AARRR funnel for the admin dashboard.
create or replace function public.admin_metrics()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  perform private.require_admin();

  with users as (
    select p.id, p.created_at, p.referred_by,
           (select count(*) from public.bets b where b.user_id = p.id) as bets,
           (select count(distinct (b.created_at at time zone 'utc')::date) from public.bets b where b.user_id = p.id) as bet_days
      from public.profiles p
     where not p.is_admin
  ),
  days as (
    select generate_series((now() at time zone 'utc')::date - 13, (now() at time zone 'utc')::date, interval '1 day')::date as d
  )
  select jsonb_build_object(
    'acquisition', jsonb_build_object(
      'signups', (select count(*) from users),
      'signups_7d', (select count(*) from users where created_at > now() - interval '7 days'),
      'daily', (select jsonb_agg(jsonb_build_object('date', d, 'signups', (select count(*) from users u where (u.created_at at time zone 'utc')::date = d), 'bets', (select count(*) from public.bets b where (b.created_at at time zone 'utc')::date = d)) order by d) from days)
    ),
    'activation', jsonb_build_object(
      'activated', (select count(*) from users where bets > 0)
    ),
    'retention', jsonb_build_object(
      'repeat_bettors', (select count(*) from users where bets >= 2),
      'multi_day_bettors', (select count(*) from users where bet_days >= 2)
    ),
    'referral', jsonb_build_object(
      'referred_signups', (select count(*) from users where referred_by is not null),
      'referral_copies', (select count(*) from public.analytics_events where name in ('referral_copy', 'referral_share')),
      'referrers', (select count(distinct referred_by) from users where referred_by is not null)
    ),
    'revenue', jsonb_build_object(
      'deposit_clicks', (select count(*) from public.analytics_events where name = 'deposit_click'),
      'deposit_clickers', (select count(distinct user_id) from public.analytics_events where name = 'deposit_click'),
      'total_staked', coalesce((select sum(stake) from public.bets), 0),
      'total_paid_out', coalesce((select sum(payout) from public.bets where status = 'won'), 0),
      'bets_total', (select count(*) from public.bets),
      'bets_active', (select count(*) from public.bets where status = 'active'),
      'withdrawals_pending', (select count(*) from public.withdrawals where status = 'pending'),
      'withdrawals_pending_amount', coalesce((select sum(amount) from public.withdrawals where status = 'pending'), 0),
      'credit_outstanding', coalesce((select sum(balance) from public.profiles), 0)
    ),
    'interest', coalesce((select jsonb_object_agg(f, n) from (select props ->> 'feature' as f, count(*) as n from public.analytics_events where name = 'feature_interest' group by 1) s where f is not null), '{}'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row-level security: users read their own rows, admins read everything,
-- nobody writes except through the functions above.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.bets enable row level security;
alter table public.withdrawals enable row level security;
alter table public.transactions enable row level security;
alter table public.analytics_events enable row level security;

create policy "profiles: own or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "bets: own or admin" on public.bets for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "withdrawals: own or admin" on public.withdrawals for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "transactions: own or admin" on public.transactions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "events: admin reads" on public.analytics_events for select to authenticated
  using ((select public.is_admin()));
create policy "events: anyone logs own" on public.analytics_events for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

revoke insert, update, delete, truncate on public.profiles, public.bets, public.withdrawals, public.transactions from anon, authenticated;
revoke update, delete, truncate on public.analytics_events from anon, authenticated;
revoke all on public.profiles, public.bets, public.withdrawals, public.transactions from anon;
grant select on public.profiles, public.bets, public.withdrawals, public.transactions to authenticated;
grant insert on public.analytics_events to anon, authenticated;
grant select on public.analytics_events to authenticated;

-- Functions: lock everything down, then open exactly what each role needs.
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.place_bet(uuid, text, text, date, text, text, numeric, numeric, numeric, jsonb) from public, anon, authenticated;
revoke execute on function public.request_withdrawal(numeric, text) from public, anon;
revoke execute on function public.my_referral_stats() from public, anon;
revoke execute on function public.admin_settle_bet(uuid, boolean, numeric) from public, anon;
revoke execute on function public.admin_grant(uuid, numeric, text) from public, anon;
revoke execute on function public.admin_process_withdrawal(uuid, boolean, text) from public, anon;
revoke execute on function public.admin_metrics() from public, anon;

grant usage on schema private to service_role;
grant execute on function public.place_bet(uuid, text, text, date, text, text, numeric, numeric, numeric, jsonb) to service_role;
grant execute on function public.request_withdrawal(numeric, text) to authenticated;
grant execute on function public.my_referral_stats() to authenticated;
grant execute on function public.admin_settle_bet(uuid, boolean, numeric) to authenticated;
grant execute on function public.admin_grant(uuid, numeric, text) to authenticated;
grant execute on function public.admin_process_withdrawal(uuid, boolean, text) to authenticated;
grant execute on function public.admin_metrics() to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
