-- Clear relationships between the app's own tables:
--   profiles 1 ── * assistance_requests   (who sent the request)
--   services 1 ── * assistance_requests   (which service it is for)
--   profiles * ── * services               (saved services, through saved_services)
-- Run once in the Supabase SQL editor, after the earlier files. Safe to run again.
begin;

-- Earlier prototype databases may already have foreign keys on these columns under other names.
-- Drop every foreign key on assistance_requests.user_id and .service_id, so each column ends up with exactly one.
do $$
declare fk record;
begin
  for fk in
    select c.conname
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.conrelid = 'public.assistance_requests'::regclass
      and c.contype = 'f'
      and a.attname in ('user_id', 'service_id')
  loop
    execute format('alter table public.assistance_requests drop constraint %I', fk.conname);
  end loop;
end;
$$;

-- 1. A request belongs to a profile (not only to the hidden auth.users table).
--    Profiles are created for every account by on_auth_user_created, so no row is left without one.
update public.assistance_requests r
set user_id = null
where user_id is not null
  and not exists (select 1 from public.profiles p where p.id = r.user_id);

alter table public.assistance_requests
  add constraint assistance_requests_user_id_fkey
  foreign key (user_id) references public.profiles(id) on delete set null;

-- 2. A request points at the service it is for.
--    service_type stays as the name the senior saw when sending it, so old requests still read
--    correctly if a service is renamed or removed. service_id is empty for "Not sure" requests.
alter table public.assistance_requests
  add column if not exists service_id uuid;
-- "Not sure" requests have no service, and removing a service empties the link instead of deleting requests.
alter table public.assistance_requests
  alter column service_id drop not null;
update public.assistance_requests r
set service_id = null
where service_id is not null
  and not exists (select 1 from public.services s where s.id = r.service_id);

alter table public.assistance_requests
  add constraint assistance_requests_service_id_fkey
  foreign key (service_id) references public.services(id) on delete set null;

create index if not exists assistance_requests_service_idx
  on public.assistance_requests (service_id);

-- Link requests sent before this column existed, by the service's name.
update public.assistance_requests r
set service_id = s.id
from public.services s
where r.service_id is null
  and lower(trim(s.title)) = lower(trim(r.service_type));

-- 3. Saved services, kept per account instead of on one device.
create table if not exists public.saved_services (
  user_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, service_id)
);

create index if not exists saved_services_service_idx on public.saved_services (service_id);

alter table public.saved_services enable row level security;

drop policy if exists "read own saved services" on public.saved_services;
create policy "read own saved services" on public.saved_services
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "save own services" on public.saved_services;
create policy "save own services" on public.saved_services
for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "remove own saved services" on public.saved_services;
create policy "remove own saved services" on public.saved_services
for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.saved_services from anon;
grant select, insert, delete on public.saved_services to authenticated;

commit;
