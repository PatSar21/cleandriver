-- ===========================================================
-- CleanDriver — database + security setup for Supabase
-- Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run once on a fresh project.
-- ===========================================================

-- ---------- PROFILES (one row per signed-in person) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  -- membership (€2/month via Stripe); only the billing backend may change these
  subscription_status text not null default 'none',   -- 'none' | 'active' | 'canceled'
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  stripe_customer_id text,
  -- trust & safety
  phone text,                                   -- revealed to the other party only after a paid booking
  rides integer not null default 0,
  thumbs_up integer not null default 0,
  thumbs_down integer not null default 0,
  phone_verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- Auto-create a profile whenever someone signs in with Google
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- LISTINGS (a driver's offer) ----------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  festival text not null,                        -- location: festival name or city
  service_type text not null default 'festival', -- festival | city (extensible)
  event_date date not null,
  price numeric not null check (price >= 0),
  note text,
  created_at timestamptz not null default now()
);
alter table public.listings add column if not exists service_type text not null default 'festival';
create index if not exists listings_festival_idx on public.listings (festival);
create index if not exists listings_service_idx on public.listings (service_type);

-- ---------- REQUESTS (a vehicle owner looking for a driver) ----------
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  rider_id uuid not null references public.profiles(id) on delete cascade,
  festival text not null,                        -- location: festival name or city
  service_type text not null default 'festival', -- festival | city (extensible)
  event_date date not null,
  note text,
  status text not null default 'open',   -- open | matched | closed
  created_at timestamptz not null default now()
);
alter table public.requests add column if not exists service_type text not null default 'festival';
create index if not exists requests_festival_idx on public.requests (festival);
create index if not exists requests_service_idx on public.requests (service_type);

alter table public.requests enable row level security;
drop policy if exists "requests read"   on public.requests;
drop policy if exists "requests insert" on public.requests;
drop policy if exists "requests update" on public.requests;
create policy "requests read"   on public.requests for select to authenticated using (true);
create policy "requests insert" on public.requests for insert to authenticated with check (rider_id = auth.uid());
create policy "requests update" on public.requests for update to authenticated using (rider_id = auth.uid());

-- ---------- CONVERSATIONS ----------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete set null,
  request_id uuid references public.requests(id) on delete set null,
  festival text,
  rider_id uuid not null references public.profiles(id) on delete cascade,
  driver_id uuid not null references public.profiles(id) on delete cascade,
  meeting_place text,
  meeting_time text,
  meeting_phone text,
  ride_status text not null default 'chatting', -- chatting (free) | booked (€2 paid, contact unlocked) | completed | refund_requested | refunded | disputed
  created_at timestamptz not null default now()
);

-- ---------- MESSAGES ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages (conversation_id);

-- ===========================================================
-- ROW LEVEL SECURITY — each person only sees what they should
-- ===========================================================
alter table public.profiles      enable row level security;
alter table public.listings      enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;

-- PROFILES: anyone signed in can see names (needed to show drivers); you can only edit your own
drop policy if exists "profiles read"   on public.profiles;
drop policy if exists "profiles update" on public.profiles;
drop policy if exists "profiles insert" on public.profiles;
create policy "profiles read"   on public.profiles for select to authenticated using (true);
create policy "profiles update" on public.profiles for update to authenticated using (id = auth.uid());
create policy "profiles insert" on public.profiles for insert to authenticated with check (id = auth.uid());

-- A user may edit ONLY their own name/avatar — never their own membership status.
-- The Stripe billing backend uses the service role (bypasses these grants) to set membership.
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

-- Phone number is NOT part of the generally readable columns. It is revealed to the other
-- party ONLY via get_contact() below, and only once the booking is paid (ride_status='booked').
revoke select on public.profiles from authenticated;
grant select (id, full_name, avatar_url, subscription_status, current_period_end, cancel_at_period_end, rides, thumbs_up, thumbs_down, phone_verified, created_at) on public.profiles to authenticated;

create or replace function public.get_contact(p_conversation uuid)
returns table(name text, phone text)
language plpgsql security definer set search_path = public as $$
declare v_other uuid; v_status text;
begin
  select (case when c.rider_id = auth.uid() then c.driver_id else c.rider_id end), c.ride_status
    into v_other, v_status
  from public.conversations c
  where c.id = p_conversation and (c.rider_id = auth.uid() or c.driver_id = auth.uid());
  if v_other is null then return; end if;
  return query
    select p.full_name, case when v_status = 'booked' then p.phone else null end
    from public.profiles p where p.id = v_other;
end; $$;

-- LISTINGS: everyone signed in can browse; only the driver can create/edit/remove their own
drop policy if exists "listings read"   on public.listings;
drop policy if exists "listings insert" on public.listings;
drop policy if exists "listings update" on public.listings;
drop policy if exists "listings delete" on public.listings;
create policy "listings read"   on public.listings for select to authenticated using (true);
create policy "listings insert" on public.listings for insert to authenticated with check (driver_id = auth.uid());
create policy "listings update" on public.listings for update to authenticated using (driver_id = auth.uid());
create policy "listings delete" on public.listings for delete to authenticated using (driver_id = auth.uid());

-- CONVERSATIONS: only the two people in it can see it; the rider starts it
drop policy if exists "conversations read"   on public.conversations;
drop policy if exists "conversations insert" on public.conversations;
drop policy if exists "conversations update" on public.conversations;
create policy "conversations read"   on public.conversations for select to authenticated
  using (rider_id = auth.uid() or driver_id = auth.uid());
create policy "conversations insert" on public.conversations for insert to authenticated
  with check (rider_id = auth.uid());
-- either participant may set/update the shared meeting point
create policy "conversations update" on public.conversations for update to authenticated
  using (rider_id = auth.uid() or driver_id = auth.uid());

-- MESSAGES: only people in the conversation can read; you can only send as yourself
drop policy if exists "messages read"   on public.messages;
drop policy if exists "messages insert" on public.messages;
create policy "messages read" on public.messages for select to authenticated
  using (exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (c.rider_id = auth.uid() or c.driver_id = auth.uid())
  ));
create policy "messages insert" on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and (c.rider_id = auth.uid() or c.driver_id = auth.uid())
    )
  );

-- ===========================================================
-- TRUST & SAFETY — ratings, reports, and driver stats
-- ===========================================================
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  rater_id uuid not null references public.profiles(id) on delete cascade,
  ratee_id uuid not null references public.profiles(id) on delete cascade,
  thumbs_up boolean not null,
  created_at timestamptz not null default now(),
  unique (conversation_id, rater_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid references public.profiles(id) on delete set null,
  reason text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- keep the driver's stats on their profile in sync with each new rating
create or replace function public.apply_rating()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set
    rides = rides + 1,
    thumbs_up = thumbs_up + (case when new.thumbs_up then 1 else 0 end),
    thumbs_down = thumbs_down + (case when new.thumbs_up then 0 else 1 end)
  where id = new.ratee_id;
  return new;
end; $$;
drop trigger if exists on_rating_created on public.ratings;
create trigger on_rating_created after insert on public.ratings
  for each row execute function public.apply_rating();

alter table public.ratings enable row level security;
alter table public.reports enable row level security;

drop policy if exists "ratings insert" on public.ratings;
drop policy if exists "ratings read"   on public.ratings;
-- you may rate only as yourself, only for a conversation you're in
create policy "ratings insert" on public.ratings for insert to authenticated
  with check (rater_id = auth.uid() and exists (
    select 1 from public.conversations c where c.id = conversation_id and (c.rider_id = auth.uid() or c.driver_id = auth.uid())
  ));
create policy "ratings read" on public.ratings for select to authenticated using (rater_id = auth.uid() or ratee_id = auth.uid());

drop policy if exists "reports insert" on public.reports;
create policy "reports insert" on public.reports for insert to authenticated with check (reporter_id = auth.uid());

-- ---------- Live chat updates ----------
alter publication supabase_realtime add table public.messages;
