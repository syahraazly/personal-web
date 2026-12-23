-- Retromatics booth prints. Run in the Supabase SQL editor after drawboard.sql; safe to run again.
-- This adds a new table only; the drawings table and its rows are not touched.
--
-- Visitors never write here directly: /api/hang validates each print and inserts it
-- with the project's secret key. Public prints are approved as they are hung, so they show
-- on the site at once; to take one down, set approved = false in the Table Editor. Private
-- prints (visibility = 'private') are never readable from the site.

create table if not exists public.booth_prints (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 28),
  film text not null check (film in ('lily', 'leaf', 'paper')),
  -- One 72×32 ASCII frame, or null for a drawn frame.
  ascii text check (ascii is null or (char_length(ascii) <= 2400 and ascii !~ E'[^ .,:;i+xtfLCG08@\\n]')),
  doodle jsonb not null default '[]'::jsonb
    check (jsonb_typeof(doodle) = 'array' and jsonb_array_length(doodle) <= 300 and pg_column_size(doodle) < 150000),
  visibility text not null check (visibility in ('private', 'public')),
  approved boolean not null default false,
  ip_hash text not null
);

create index if not exists booth_prints_line on public.booth_prints (created_at desc) where visibility = 'public' and approved;
create index if not exists booth_prints_sender on public.booth_prints (ip_hash, created_at desc);

alter table public.booth_prints enable row level security;

-- The site's publishable key may read approved public prints, and only these columns.
revoke all on public.booth_prints from anon, authenticated;
grant select (id, created_at, name, film, ascii, doodle) on public.booth_prints to anon, authenticated;
-- The secret key bypasses row level security but not grants, and newer projects no longer
-- grant new tables to service_role automatically.
grant select, insert on public.booth_prints to service_role;

drop policy if exists "Approved public prints are visible" on public.booth_prints;
create policy "Approved public prints are visible" on public.booth_prints
  for select using (visibility = 'public' and approved);

-- Frequency limits, enforced even if the API is bypassed with the secret key:
-- 3 prints per sender per 10 minutes, 30 per minute across the site.
create or replace function public.booth_prints_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.booth_prints
      where ip_hash = new.ip_hash and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if (select count(*) from public.booth_prints where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'busy' using errcode = 'P0001';
  end if;
  new.name := btrim(new.name);
  -- Public prints go straight on the line; private ones never do.
  new.approved := new.visibility = 'public';
  return new;
end $$;

drop trigger if exists booth_prints_limit on public.booth_prints;
create trigger booth_prints_limit before insert on public.booth_prints
  for each row execute function public.booth_prints_limit();
