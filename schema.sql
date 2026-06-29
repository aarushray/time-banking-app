-- ============================================================
-- TimeCredit Help Exchange — Supabase Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor → New query
-- ============================================================


-- ── 1. PROFILES ──────────────────────────────────────────────
-- One row per auth user. Created automatically by the trigger below.

create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  name             text        not null default '',
  credits          numeric(8,1) not null default 5.0,
  avatar_color     text        not null default 'bg-indigo-500 text-white',
  initials         text        not null default '??',
  rating           numeric(3,1) not null default 5.0,
  completed_helps  integer     not null default 0,
  bio              text        not null default '',
  location         text        not null default '',
  created_at       timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Anyone can view profiles"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);


-- ── 2. HELP REQUESTS ─────────────────────────────────────────

create table public.help_requests (
  id                  uuid        primary key default gen_random_uuid(),
  title               text        not null,
  description         text        not null,
  category            text        not null,
  location            text        not null,
  duration            numeric(4,1) not null,
  credit_cost         numeric(4,1) not null,
  asker_id            uuid        not null references public.profiles(id) on delete cascade,
  asker_name          text        not null,
  asker_avatar_color  text        not null,
  asker_initials      text        not null,
  helper_id           uuid        references public.profiles(id) on delete set null,
  helper_name         text,
  status              text        not null default 'open'
                        check (status in ('open','accepted','completed','cancelled')),
  created_at          timestamptz not null default now(),
  accepted_at         timestamptz,
  completed_at        timestamptz
);

alter table public.help_requests enable row level security;

-- Indexes for common query patterns
create index on public.help_requests (status);
create index on public.help_requests (asker_id);
create index on public.help_requests (helper_id);
create index on public.help_requests (created_at desc);

create policy "Anyone can view help requests"
  on public.help_requests for select using (true);

create policy "Authenticated users can post requests"
  on public.help_requests for insert
  with check (auth.uid() = asker_id);

-- Covers: asker managing their own request, helper cancelling their offer,
-- and any authenticated non-asker accepting an open request.
create policy "Participants can update help requests"
  on public.help_requests for update using (
    auth.uid() = asker_id
    or auth.uid() = helper_id
    or (status = 'open' and helper_id is null and auth.uid() != asker_id)
  );


-- ── 3. AUTO-CREATE PROFILE ON SIGNUP ─────────────────────────
-- Fires after a new row is inserted into auth.users.
-- Works for both email/password and Google OAuth.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_name     text;
  v_initials text;
  v_colors   text[] := array[
    'bg-emerald-500 text-white',
    'bg-blue-500 text-white',
    'bg-purple-500 text-white',
    'bg-amber-600 text-white',
    'bg-rose-500 text-white',
    'bg-teal-500 text-white',
    'bg-indigo-500 text-white'
  ];
begin
  -- Prefer full_name from metadata (set on signup), fall back to Google's name, then email prefix
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    split_part(new.email, '@', 1)
  );

  -- Build initials: first letter of first word + first letter of second word (if exists)
  v_initials := upper(
    left(split_part(v_name, ' ', 1), 1) ||
    case when split_part(v_name, ' ', 2) != ''
      then left(split_part(v_name, ' ', 2), 1)
      else right(split_part(v_name, ' ', 1), 1)
    end
  );

  insert into public.profiles (id, name, initials, avatar_color)
  values (
    new.id,
    v_name,
    v_initials,
    v_colors[1 + floor(random() * array_length(v_colors, 1))::int % array_length(v_colors, 1)]
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ── 4. ATOMIC CREDIT TRANSFER ────────────────────────────────
-- Called via supabase.rpc('transfer_credits', { p_request_id: '...' })
-- Runs as security definer so it bypasses RLS and executes atomically.

create or replace function public.transfer_credits(p_request_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_req public.help_requests%rowtype;
begin
  -- Lock the row to prevent concurrent double-confirmations
  select * into v_req
  from public.help_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Request not found';
  end if;

  if v_req.status != 'accepted' then
    raise exception 'Request is not in accepted state (current: %)', v_req.status;
  end if;

  if v_req.helper_id is null then
    raise exception 'No helper assigned to this request';
  end if;

  -- Only the asker can confirm completion
  if auth.uid() != v_req.asker_id then
    raise exception 'Only the asker can confirm completion';
  end if;

  -- Deduct credits from asker (floor at 0)
  update public.profiles
  set credits = greatest(0, credits - v_req.credit_cost),
      completed_helps = completed_helps + 1
  where id = v_req.asker_id;

  -- Add credits to helper
  update public.profiles
  set credits = credits + v_req.credit_cost,
      completed_helps = completed_helps + 1
  where id = v_req.helper_id;

  -- Mark request completed
  update public.help_requests
  set status = 'completed',
      completed_at = now()
  where id = p_request_id;
end;
$$;
