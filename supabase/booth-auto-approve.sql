-- Public booth prints show on the site as soon as they are hung.
-- Run once in the Supabase SQL editor. It only replaces the trigger function from
-- booth.sql; the table, its rows and the rate limits are unchanged.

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

-- Optional: also put up public prints that were waiting for approval before this change.
-- update public.booth_prints set approved = true where visibility = 'public' and not approved;
