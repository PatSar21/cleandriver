-- ===========================================================
-- CleanDriver — Datenbank- und Sicherheits-Setup (Supabase)
-- Projekt: "cleandriver" (eu-central-1, Frankfurt)
--
-- Bildet das Modell aus AGB v3 / Feststellungsantrag § 10 PBefG ab:
--   * Der Fahrgast wählt den Fahrer selbst (kein Matching, keine Zuweisung).
--   * Nur der Fahrer bestätigt "zahlungspflichtig" und schuldet die
--     Vermittlungsgebühr von 5,00 € (inkl. USt). Der Fahrgast zahlt der
--     Plattform nichts.
--   * Die Plattform setzt keine Preise (kein Preisfeld) und wickelt keine
--     Kostenbeteiligung ab (max. 0,25 €/km, direkt zwischen den Nutzern).
--   * Zustimmungen (Haftungsbeschränkung, § 356 Abs. 4 BGB) werden mit
--     Zeitstempel gespeichert.
-- Statusübergänge laufen ausschließlich über die RPC-Funktionen unten;
-- Nutzer können ride_status / fee_status nicht direkt ändern.
-- ===========================================================

-- ---------- PROFILE ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,                                   -- wird der Gegenseite erst nach Buchung angezeigt
  birth_date date,
  adult_confirmed_at timestamptz,               -- gesetzt, wenn Geburtsdatum >= 18 Jahre
  license_class_b boolean not null default false,
  license_path text,                            -- Pfad im privaten Storage-Bucket "licenses"
  license_status text not null default 'none'
    check (license_status in ('none','pending','verified','rejected')),
  rides integer not null default 0,
  thumbs_up integer not null default 0,
  thumbs_down integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- ANGEBOTE VON FAHRERN (ohne Preis) ----------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  festival text not null,                        -- Festivalname oder Stadt
  service_type text not null default 'festival' check (service_type in ('festival','city')),
  event_date date not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists listings_festival_idx on public.listings (festival);
create index if not exists listings_service_idx on public.listings (service_type);

-- ---------- FAHRTANFRAGEN VON FAHRGÄSTEN ----------
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  rider_id uuid not null references public.profiles(id) on delete cascade,
  festival text not null,
  service_type text not null default 'festival' check (service_type in ('festival','city')),
  event_date date not null,
  start_place text,
  destination text,
  pickup_time text,
  passenger_name text,                           -- Drittbuchung: benannter Fahrgast
  note text,
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);
create index if not exists requests_festival_idx on public.requests (festival);
create index if not exists requests_service_idx on public.requests (service_type);

-- ---------- GESPRÄCHE / VERMITTLUNGEN ----------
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
  -- chatting -> chosen (Fahrgast wählt) -> booked (Fahrer bestätigt zahlungspflichtig)
  --          -> completed | not_completed ; chosen -> chatting (Auswahl zurückgezogen)
  ride_status text not null default 'chatting'
    check (ride_status in ('chatting','chosen','booked','completed','not_completed')),
  chosen_at timestamptz,
  booked_at timestamptz,
  finished_at timestamptz,
  fee_amount numeric(6,2) not null default 5.00,  -- Endpreis inkl. USt, schuldet nur der Fahrer
  fee_status text not null default 'none'
    check (fee_status in ('none','due','paid','review','waived')),
  withdrawal_waiver_at timestamptz,               -- Zustimmung nach § 356 Abs. 4 BGB (Fahrer)
  created_at timestamptz not null default now(),
  check (rider_id <> driver_id)
);
create index if not exists conversations_rider_idx on public.conversations (rider_id);
create index if not exists conversations_driver_idx on public.conversations (driver_id);

-- ---------- NACHRICHTEN ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages (conversation_id);

-- ---------- ZUSTIMMUNGEN (Nachweis) ----------
create table if not exists public.booking_consents (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('rider','driver')),
  items text[] not null,
  withdrawal_waiver boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists booking_consents_conv_idx on public.booking_consents (conversation_id);

-- ---------- BEWERTUNGEN & MELDUNGEN ----------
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

-- ===========================================================
-- ROW LEVEL SECURITY
-- ===========================================================
alter table public.profiles         enable row level security;
alter table public.listings         enable row level security;
alter table public.requests         enable row level security;
alter table public.conversations    enable row level security;
alter table public.messages         enable row level security;
alter table public.booking_consents enable row level security;
alter table public.ratings          enable row level security;
alter table public.reports          enable row level security;

-- Volljährigkeitsprüfung für Policies (liest die geschützte Profilspalte als Definer).
create or replace function public.is_adult_user()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.adult_confirmed_at is not null);
$$;
revoke all on function public.is_adult_user() from public, anon;
grant execute on function public.is_adult_user() to authenticated;

-- Anonyme Besucher sehen nichts.
revoke all on all tables in schema public from anon;

-- PROFILE: öffentliche Spalten für angemeldete Nutzer; Telefon, Geburtsdatum,
-- Führerscheinpfad nur über get_my_profile() / get_contact(). Änderungen nur über RPCs.
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
revoke select, insert, update, delete on public.profiles from authenticated;
grant select (id, full_name, avatar_url, license_status, rides, thumbs_up, thumbs_down, created_at)
  on public.profiles to authenticated;

-- LISTINGS: alle Angemeldeten lesen; nur volljährige Nutzer mit Profil stellen ein.
drop policy if exists "listings read"   on public.listings;
drop policy if exists "listings insert" on public.listings;
drop policy if exists "listings update" on public.listings;
drop policy if exists "listings delete" on public.listings;
create policy "listings read" on public.listings for select to authenticated using (true);
create policy "listings insert" on public.listings for insert to authenticated
  with check (driver_id = auth.uid() and public.is_adult_user());
create policy "listings update" on public.listings for update to authenticated using (driver_id = auth.uid());
create policy "listings delete" on public.listings for delete to authenticated using (driver_id = auth.uid());

-- REQUESTS
drop policy if exists "requests read"   on public.requests;
drop policy if exists "requests insert" on public.requests;
drop policy if exists "requests update" on public.requests;
drop policy if exists "requests delete" on public.requests;
create policy "requests read" on public.requests for select to authenticated using (true);
create policy "requests insert" on public.requests for insert to authenticated
  with check (rider_id = auth.uid() and public.is_adult_user());
create policy "requests update" on public.requests for update to authenticated using (rider_id = auth.uid());
create policy "requests delete" on public.requests for delete to authenticated using (rider_id = auth.uid());

-- CONVERSATIONS: nur die beiden Beteiligten. Anlegen:
--   * Fahrgast schreibt einen Fahrer über dessen Angebot an, oder
--   * Fahrer meldet sich auf die Anfrage eines Fahrgasts.
-- Status- und Gebührenfelder sind beim Anlegen fest und danach nur per RPC änderbar.
drop policy if exists "conversations read"   on public.conversations;
drop policy if exists "conversations insert" on public.conversations;
drop policy if exists "conversations update" on public.conversations;
create policy "conversations read" on public.conversations for select to authenticated
  using (rider_id = auth.uid() or driver_id = auth.uid());
create policy "conversations insert" on public.conversations for insert to authenticated
  with check (
    ride_status = 'chatting' and fee_status = 'none' and fee_amount = 5.00
    and chosen_at is null and booked_at is null and finished_at is null and withdrawal_waiver_at is null
    and (
      (rider_id = auth.uid() and listing_id is not null and exists (
        select 1 from public.listings l where l.id = conversations.listing_id and l.driver_id = conversations.driver_id))
      or
      (driver_id = auth.uid() and request_id is not null and exists (
        select 1 from public.requests r where r.id = conversations.request_id and r.rider_id = conversations.rider_id))
    ));
create policy "conversations update" on public.conversations for update to authenticated
  using (rider_id = auth.uid() or driver_id = auth.uid());
revoke update on public.conversations from authenticated;
grant update (meeting_place, meeting_time, meeting_phone) on public.conversations to authenticated;

-- MESSAGES
drop policy if exists "messages read"   on public.messages;
drop policy if exists "messages insert" on public.messages;
create policy "messages read" on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c
                 where c.id = conversation_id and (c.rider_id = auth.uid() or c.driver_id = auth.uid())));
create policy "messages insert" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and exists (
    select 1 from public.conversations c
    where c.id = conversation_id and (c.rider_id = auth.uid() or c.driver_id = auth.uid())));

-- BOOKING CONSENTS: nur lesen (Beteiligte); geschrieben wird ausschließlich per RPC.
drop policy if exists "consents read" on public.booking_consents;
create policy "consents read" on public.booking_consents for select to authenticated
  using (exists (select 1 from public.conversations c
                 where c.id = conversation_id and (c.rider_id = auth.uid() or c.driver_id = auth.uid())));
revoke insert, update, delete on public.booking_consents from authenticated;

-- RATINGS: nur der Fahrgast bewertet den Fahrer, nur nach durchgeführter Fahrt.
drop policy if exists "ratings insert" on public.ratings;
drop policy if exists "ratings read"   on public.ratings;
create policy "ratings insert" on public.ratings for insert to authenticated
  with check (rater_id = auth.uid() and exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.rider_id = auth.uid() and c.driver_id = ratee_id
      and c.ride_status = 'completed'));
create policy "ratings read" on public.ratings for select to authenticated
  using (rater_id = auth.uid() or ratee_id = auth.uid());

-- REPORTS
drop policy if exists "reports insert" on public.reports;
create policy "reports insert" on public.reports for insert to authenticated with check (reporter_id = auth.uid());

-- ===========================================================
-- RPC-FUNKTIONEN
-- ===========================================================

-- Eigenes Profil vollständig lesen (inkl. Telefon, Geburtsdatum).
create or replace function public.get_my_profile()
returns table(id uuid, full_name text, phone text, birth_date date, adult_confirmed_at timestamptz,
              license_class_b boolean, license_status text, has_license_file boolean)
language sql security definer set search_path = public stable as $$
  select p.id, p.full_name, p.phone, p.birth_date, p.adult_confirmed_at,
         p.license_class_b, p.license_status, p.license_path is not null
  from public.profiles p where p.id = auth.uid();
$$;

-- Profil speichern; Volljährigkeit wird hier geprüft.
create or replace function public.save_profile(p_full_name text, p_phone text, p_birth_date date, p_license_class_b boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if coalesce(trim(p_full_name), '') = '' then raise exception 'name_required'; end if;
  if p_birth_date is null or p_birth_date > (current_date - interval '18 years')::date then
    raise exception 'not_adult';
  end if;
  update public.profiles set
    full_name = trim(p_full_name),
    phone = nullif(trim(coalesce(p_phone, '')), ''),
    birth_date = p_birth_date,
    adult_confirmed_at = coalesce(adult_confirmed_at, now()),
    license_class_b = coalesce(p_license_class_b, false)
  where id = auth.uid();
end; $$;

-- Nach dem Upload des Führerscheins: Pfad merken, Status "in Prüfung".
create or replace function public.set_license_uploaded(p_path text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_path is null or split_part(p_path, '/', 1) <> auth.uid()::text then raise exception 'invalid_path'; end if;
  update public.profiles set license_path = p_path,
    license_status = case when license_status = 'verified' then 'verified' else 'pending' end
  where id = auth.uid();
end; $$;

-- Kontakt der Gegenseite; Telefonnummer erst nach Buchung.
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
    select p.full_name, case when v_status in ('booked','completed','not_completed') then p.phone else null end
    from public.profiles p where p.id = v_other;
end; $$;

-- 1) Fahrgast wählt den Fahrer (Angebot auf Abschluss des Fahrdienstvertrags, § 5 Abs. 2 AGB).
create or replace function public.choose_driver(p_conversation uuid, p_items text[])
returns void language plpgsql security definer set search_path = public as $$
declare c public.conversations;
begin
  select * into c from public.conversations where id = p_conversation for update;
  if c.id is null or c.rider_id <> auth.uid() then raise exception 'not_rider'; end if;
  if c.ride_status <> 'chatting' then raise exception 'invalid_status'; end if;
  if p_items is null or array_length(p_items, 1) is null then raise exception 'consent_required'; end if;
  if exists (select 1 from public.conversations o
             where o.rider_id = c.rider_id and o.id <> c.id and o.ride_status = 'chosen'
               and coalesce(o.request_id::text, o.listing_id::text) = coalesce(c.request_id::text, c.listing_id::text)) then
    raise exception 'already_chosen_other';
  end if;
  insert into public.booking_consents (conversation_id, user_id, role, items)
    values (c.id, auth.uid(), 'rider', p_items);
  update public.conversations set ride_status = 'chosen', chosen_at = now() where id = c.id;
end; $$;

-- Fahrgast zieht seine Auswahl zurück, solange der Fahrer noch nicht bestätigt hat.
create or replace function public.withdraw_choice(p_conversation uuid)
returns void language plpgsql security definer set search_path = public as $$
declare c public.conversations;
begin
  select * into c from public.conversations where id = p_conversation for update;
  if c.id is null or c.rider_id <> auth.uid() then raise exception 'not_rider'; end if;
  if c.ride_status <> 'chosen' then raise exception 'invalid_status'; end if;
  update public.conversations set ride_status = 'chatting', chosen_at = null where id = c.id;
end; $$;

-- 2) Fahrer bestätigt zahlungspflichtig (§ 5 Abs. 3 AGB). Gebühr 5,00 € wird beim Fahrer fällig.
create or replace function public.confirm_booking(p_conversation uuid, p_items text[], p_withdrawal_waiver boolean)
returns void language plpgsql security definer set search_path = public as $$
declare c public.conversations; d public.profiles;
begin
  select * into c from public.conversations where id = p_conversation for update;
  if c.id is null or c.driver_id <> auth.uid() then raise exception 'not_driver'; end if;
  if c.ride_status <> 'chosen' then raise exception 'invalid_status'; end if;
  if p_items is null or array_length(p_items, 1) is null then raise exception 'consent_required'; end if;
  if not coalesce(p_withdrawal_waiver, false) then raise exception 'waiver_required'; end if;
  select * into d from public.profiles where id = auth.uid();
  if d.adult_confirmed_at is null then raise exception 'profile_incomplete'; end if;
  if not d.license_class_b or d.license_status <> 'verified' then raise exception 'license_not_verified'; end if;
  insert into public.booking_consents (conversation_id, user_id, role, items, withdrawal_waiver)
    values (c.id, auth.uid(), 'driver', p_items, true);
  update public.conversations set
    ride_status = 'booked', booked_at = now(), fee_status = 'due', withdrawal_waiver_at = now()
  where id = c.id;
end; $$;

-- 3) Nach der Fahrt: durchgeführt oder nicht zustande gekommen.
--    "Nicht zustande" setzt die Gebühr auf Prüfung (§ 4 Abs. 3 AGB: entfällt, wenn der Fahrer es nicht zu vertreten hat).
create or replace function public.finish_ride(p_conversation uuid, p_outcome text)
returns void language plpgsql security definer set search_path = public as $$
declare c public.conversations;
begin
  select * into c from public.conversations where id = p_conversation for update;
  if c.id is null or (c.rider_id <> auth.uid() and c.driver_id <> auth.uid()) then raise exception 'not_participant'; end if;
  if c.ride_status <> 'booked' then raise exception 'invalid_status'; end if;
  if p_outcome = 'completed' then
    update public.conversations set ride_status = 'completed', finished_at = now() where id = c.id;
  elsif p_outcome = 'not_completed' then
    update public.conversations set ride_status = 'not_completed', finished_at = now(),
      fee_status = case when fee_status = 'due' then 'review' else fee_status end
    where id = c.id;
  else
    raise exception 'invalid_outcome';
  end if;
end; $$;

revoke all on function public.get_my_profile() from public, anon;
revoke all on function public.save_profile(text, text, date, boolean) from public, anon;
revoke all on function public.set_license_uploaded(text) from public, anon;
revoke all on function public.get_contact(uuid) from public, anon;
revoke all on function public.choose_driver(uuid, text[]) from public, anon;
revoke all on function public.withdraw_choice(uuid) from public, anon;
revoke all on function public.confirm_booking(uuid, text[], boolean) from public, anon;
revoke all on function public.finish_ride(uuid, text) from public, anon;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.apply_rating() from public, anon, authenticated;
grant execute on function public.get_my_profile() to authenticated;
grant execute on function public.save_profile(text, text, date, boolean) to authenticated;
grant execute on function public.set_license_uploaded(text) to authenticated;
grant execute on function public.get_contact(uuid) to authenticated;
grant execute on function public.choose_driver(uuid, text[]) to authenticated;
grant execute on function public.withdraw_choice(uuid) to authenticated;
grant execute on function public.confirm_booking(uuid, text[], boolean) to authenticated;
grant execute on function public.finish_ride(uuid, text) to authenticated;

-- ===========================================================
-- STORAGE: privater Bucket für Führerscheinfotos (nur eigener Ordner)
-- Prüfung erfolgt manuell im Supabase-Dashboard; danach license_status = 'verified'.
-- ===========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('licenses', 'licenses', false, 5242880, array['image/jpeg','image/png','image/webp','image/heic','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "licenses own insert" on storage.objects;
drop policy if exists "licenses own select" on storage.objects;
drop policy if exists "licenses own update" on storage.objects;
create policy "licenses own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'licenses' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "licenses own select" on storage.objects for select to authenticated
  using (bucket_id = 'licenses' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "licenses own update" on storage.objects for update to authenticated
  using (bucket_id = 'licenses' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- Live-Chat ----------
alter publication supabase_realtime add table public.messages;
