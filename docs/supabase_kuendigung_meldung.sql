-- ===========================================================
-- CleanDriver — Kündigungsbutton (§ 312k BGB) und Meldeverfahren (Art. 16 DSA)
-- Ergänzt supabase_setup.sql. Beide Formulare funktionieren ohne Anmeldung.
-- Einträge sind nur über die RPC-Funktionen schreibbar und für Nutzer nicht
-- lesbar; Bearbeitung durch CleanDriver im Supabase-Dashboard.
-- ===========================================================

-- ---------- Kündigungen ----------
create table if not exists public.cancellations (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('ordentlich','ausserordentlich')),
  reason text check (reason is null or length(reason) <= 2000),
  full_name text not null check (length(full_name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200),
  account_email text check (account_email is null or length(account_email) <= 200),
  effective text not null check (effective in ('sofort','zum_datum')),
  effective_date date,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  confirmation_sent_at timestamptz,   -- Eingangsbestätigung per E-Mail versendet
  handled_at timestamptz,             -- Konto deaktiviert / Kündigung bearbeitet
  check (kind = 'ordentlich' or coalesce(length(trim(reason)), 0) > 0),
  check (effective = 'sofort' or effective_date is not null)
);

-- ---------- Meldungen rechtswidriger Inhalte ----------
create table if not exists public.content_notices (
  id uuid primary key default gen_random_uuid(),
  location text not null check (length(location) between 3 and 1000),       -- Fundstelle
  explanation text not null check (length(explanation) between 10 and 5000), -- Begründung
  notifier_name text check (notifier_name is null or length(notifier_name) <= 120),
  notifier_email text check (notifier_email is null or (notifier_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(notifier_email) <= 200)),
  good_faith boolean not null check (good_faith),                             -- Erklärung guten Glaubens
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  receipt_sent_at timestamptz,        -- Eingangsbestätigung versendet (Art. 16 Abs. 4 DSA)
  decision text,                      -- Entscheidung, die der meldenden Person mitgeteilt wird
  decided_at timestamptz
);

alter table public.cancellations enable row level security;
alter table public.content_notices enable row level security;
revoke all on public.cancellations from anon, authenticated;
revoke all on public.content_notices from anon, authenticated;

-- ---------- Einreichen (auch ohne Anmeldung) ----------
create or replace function public.submit_cancellation(
  p_kind text, p_reason text, p_full_name text, p_email text,
  p_account_email text, p_effective text, p_effective_date date)
returns table(id uuid, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  return query
  insert into public.cancellations (kind, reason, full_name, email, account_email, effective, effective_date, user_id)
  values (p_kind, nullif(trim(coalesce(p_reason, '')), ''), trim(p_full_name), lower(trim(p_email)),
          nullif(lower(trim(coalesce(p_account_email, ''))), ''), p_effective,
          case when p_effective = 'zum_datum' then p_effective_date else null end, auth.uid())
  returning cancellations.id, cancellations.created_at;
end; $$;

create or replace function public.submit_content_notice(
  p_location text, p_explanation text, p_notifier_name text, p_notifier_email text, p_good_faith boolean)
returns table(id uuid, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  return query
  insert into public.content_notices (location, explanation, notifier_name, notifier_email, good_faith, user_id)
  values (trim(p_location), trim(p_explanation), nullif(trim(coalesce(p_notifier_name, '')), ''),
          nullif(lower(trim(coalesce(p_notifier_email, ''))), ''), coalesce(p_good_faith, false), auth.uid())
  returning content_notices.id, content_notices.created_at;
end; $$;

revoke all on function public.submit_cancellation(text, text, text, text, text, text, date) from public;
revoke all on function public.submit_content_notice(text, text, text, text, boolean) from public;
grant execute on function public.submit_cancellation(text, text, text, text, text, text, date) to anon, authenticated;
grant execute on function public.submit_content_notice(text, text, text, text, boolean) to anon, authenticated;

-- ===========================================================
-- Automatische E-Mails (Edge Function supabase/functions/notify-mail)
-- ===========================================================
create extension if not exists pg_net;

alter table public.cancellations add column if not exists admin_notified_at timestamptz;
alter table public.cancellations add column if not exists mail_error text;
alter table public.content_notices add column if not exists admin_notified_at timestamptz;
alter table public.content_notices add column if not exists mail_error text;

create or replace function public.notify_mail_hook()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform net.http_post(
    url := 'https://kzghvpermkhlcqsqpyon.supabase.co/functions/v1/notify-mail',
    body := jsonb_build_object('table', tg_table_name, 'id', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json')
  );
  return new;
end; $$;
revoke all on function public.notify_mail_hook() from public, anon, authenticated;

drop trigger if exists cancellations_notify_mail on public.cancellations;
create trigger cancellations_notify_mail after insert on public.cancellations
  for each row execute function public.notify_mail_hook();
drop trigger if exists content_notices_notify_mail on public.content_notices;
create trigger content_notices_notify_mail after insert on public.content_notices
  for each row execute function public.notify_mail_hook();

-- Wiederholung alle 15 Minuten für noch nicht verschickte E-Mails der letzten 7 Tage.
create or replace function public.retry_notify_mail()
returns void language plpgsql security definer set search_path = public as $$
declare r record;
begin
  for r in select 'cancellations' t, id from public.cancellations
             where (confirmation_sent_at is null or admin_notified_at is null) and created_at > now() - interval '7 days'
           union all
           select 'content_notices', id from public.content_notices
             where ((notifier_email is not null and receipt_sent_at is null) or admin_notified_at is null) and created_at > now() - interval '7 days'
  loop
    perform net.http_post(
      url := 'https://kzghvpermkhlcqsqpyon.supabase.co/functions/v1/notify-mail',
      body := jsonb_build_object('table', r.t, 'id', r.id),
      headers := jsonb_build_object('Content-Type', 'application/json'));
  end loop;
end; $$;
revoke all on function public.retry_notify_mail() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('retry-notify-mail', '*/15 * * * *', 'select public.retry_notify_mail()');
