-- Drawboard storage. Run once in the Supabase SQL editor (Dashboard → SQL → New query).
-- Visitors post through the publishable/anon key, so everything they can do is limited here.

create table if not exists public.drawings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text check (name is null or char_length(name) <= 28),
  paper smallint not null default 0 check (paper between 0 and 2),
  strokes jsonb not null check (jsonb_typeof(strokes) = 'array' and jsonb_array_length(strokes) between 1 and 2000),
  report_count integer not null default 0,
  hidden boolean not null default false
);

create index if not exists drawings_feed on public.drawings (created_at desc) where not hidden;

alter table public.drawings enable row level security;

-- Visitors may read and write only these columns; report_count and hidden stay server-side.
revoke all on public.drawings from anon, authenticated;
grant select (id, created_at, name, paper, strokes) on public.drawings to anon, authenticated;
grant insert (name, paper, strokes) on public.drawings to anon, authenticated;

drop policy if exists "Visible drawings are public" on public.drawings;
create policy "Visible drawings are public" on public.drawings
  for select using (not hidden);

drop policy if exists "Anyone can post a drawing" on public.drawings;
create policy "Anyone can post a drawing" on public.drawings
  for insert with check (not hidden and report_count = 0 and pg_column_size(strokes) < 1000000);

-- Blunt flood protection: at most 10 new drawings per minute across the whole site.
create or replace function public.drawings_flood_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.drawings where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'The board is busy right now. Try posting again in a minute.' using errcode = 'P0001';
  end if;
  new.name := nullif(btrim(new.name), '');
  return new;
end $$;

drop trigger if exists drawings_flood_guard on public.drawings;
create trigger drawings_flood_guard before insert on public.drawings
  for each row execute function public.drawings_flood_guard();

-- Three reports hide a drawing. To restore one, set hidden = false and report_count = 0
-- in the Table Editor.
create or replace function public.report_drawing(drawing_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.drawings
  set report_count = report_count + 1, hidden = hidden or report_count + 1 >= 3
  where id = drawing_id;
$$;

revoke all on function public.report_drawing(uuid) from public;
grant execute on function public.report_drawing(uuid) to anon, authenticated;
