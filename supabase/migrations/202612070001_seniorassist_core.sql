-- Run in the Supabase SQL editor or with the Supabase CLI before using the new UI.
begin;
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text;

create or replace function public.create_user_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute function public.create_user_profile();

insert into public.profiles (id, full_name, email)
select id, raw_user_meta_data ->> 'full_name', email from auth.users
on conflict (id) do update set email = excluded.email;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_user_role(target_user_id uuid, new_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if new_role not in ('user', 'admin') then
    raise exception 'Invalid role';
  end if;
  if target_user_id = (select auth.uid()) then
    raise exception 'You cannot change your own role';
  end if;
  update public.profiles set role = new_role where id = target_user_id;
  if not found then
    raise exception 'User not found';
  end if;
end;
$$;
revoke all on function public.set_user_role(uuid, text) from public;
grant execute on function public.set_user_role(uuid, text) to authenticated;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null default '',
  details text[] not null default '{}',
  requirements text[] not null default '{}',
  office text not null default '',
  icon text not null default '📋',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.services
  add column if not exists details text[] not null default '{}',
  add column if not exists requirements text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now();

-- The earlier service table has is_active. Keep new inserts compatible with it.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'services' and column_name = 'is_active') then
    alter table public.services alter column is_active set default true;
  end if;
end;
$$;

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Copy the earlier content/is_published fields only when adding the new fields.
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'announcements' and column_name = 'body') then
    alter table public.announcements add column body text not null default '';
    if exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'announcements' and column_name = 'content') then
      execute 'update public.announcements set body = content where content is not null';
    end if;
  end if;
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'announcements' and column_name = 'published') then
    alter table public.announcements add column published boolean not null default false;
    if exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'announcements' and column_name = 'is_published') then
      execute 'update public.announcements set published = is_published where is_published is not null';
    end if;
  end if;
end;
$$;

alter table public.announcements
  add column if not exists updated_at timestamptz not null default now();

-- Defaults keep legacy not-null fields satisfied when administrators add rows.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'announcements' and column_name = 'content') then
    alter table public.announcements alter column content set default '';
  end if;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'announcements' and column_name = 'is_published') then
    alter table public.announcements alter column is_published set default false;
  end if;
end;
$$;

-- Preserve records already inserted by the prototype's assistance_requests form.
create table if not exists public.assistance_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  contact_number text,
  service_type text not null,
  message text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.assistance_requests
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists status text not null default 'pending',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.assistance_requests
  drop constraint if exists assistance_requests_status_check;
alter table public.assistance_requests
  add constraint assistance_requests_status_check
  check (status in ('pending', 'in_review', 'approved', 'completed', 'declined'));

create index if not exists assistance_requests_user_created_idx
  on public.assistance_requests (user_id, created_at desc);
create index if not exists assistance_requests_status_idx
  on public.assistance_requests (status);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists services_updated_at on public.services;
create trigger services_updated_at before update on public.services
for each row execute function public.set_updated_at();
drop trigger if exists announcements_updated_at on public.announcements;
create trigger announcements_updated_at before update on public.announcements
for each row execute function public.set_updated_at();
drop trigger if exists requests_updated_at on public.assistance_requests;
create trigger requests_updated_at before update on public.assistance_requests
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.announcements enable row level security;
alter table public.assistance_requests enable row level security;

-- Replace any prototype policies, including permissive anonymous request policies.
do $$
declare old_policy record;
begin
  for old_policy in
    select tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'services', 'announcements', 'assistance_requests')
  loop
    execute format('drop policy %I on public.%I', old_policy.policyname, old_policy.tablename);
  end loop;
end;
$$;

drop policy if exists "read own profile or admin" on public.profiles;
create policy "read own profile or admin" on public.profiles
for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "read services" on public.services;
create policy "read services" on public.services for select to anon, authenticated using (true);
drop policy if exists "admin insert services" on public.services;
create policy "admin insert services" on public.services for insert to authenticated
with check ((select public.is_admin()));
drop policy if exists "admin update services" on public.services;
create policy "admin update services" on public.services for update to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete services" on public.services;
create policy "admin delete services" on public.services for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "read published announcements" on public.announcements;
create policy "read published announcements" on public.announcements for select to anon, authenticated
using (published or (select public.is_admin()));
drop policy if exists "admin insert announcements" on public.announcements;
create policy "admin insert announcements" on public.announcements for insert to authenticated
with check ((select public.is_admin()));
drop policy if exists "admin update announcements" on public.announcements;
create policy "admin update announcements" on public.announcements for update to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete announcements" on public.announcements;
create policy "admin delete announcements" on public.announcements for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "read own requests or admin" on public.assistance_requests;
create policy "read own requests or admin" on public.assistance_requests for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "submit own request" on public.assistance_requests;
create policy "submit own request" on public.assistance_requests for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'pending');
drop policy if exists "admin update requests" on public.assistance_requests;
create policy "admin update requests" on public.assistance_requests for update to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.profiles to authenticated;
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
grant select, insert, update on public.assistance_requests to authenticated;

insert into public.services (title, category, description, details, requirements, office, icon)
select seed.title, seed.category, seed.description, seed.details, seed.requirements, seed.office, seed.icon
from (values
  ('Social Pension', 'Financial', 'Explore information about social pension assistance.', array['Ask your local office about eligibility and application periods.','Confirm benefit details before applying.'], array['Ask the local office for its current checklist.','Prepare identification if requested.'], 'Local OSCA or social welfare office', '💰'),
  ('Health Services', 'Health', 'Find information about healthcare and medical assistance.', array['Ask about available health programs.','Check local health center schedules.'], array['Ask the provider which documents are needed.'], 'Local health center or government health office', '🏥'),
  ('Senior Citizen ID', 'Documents', 'Learn how to ask about senior citizen ID applications.', array['Ask where applications are accepted.','Request the current form and checklist.'], array['Proof of age and identity, as required.','Proof of residence, if required.'], 'Local Office for Senior Citizens Affairs (OSCA)', '🪪'),
  ('Community Programs', 'Community', 'Explore community activities and local assistance.', array['Ask about association activities and wellness programs.'], array['Check whether registration or identification is needed.'], 'Local OSCA, barangay office, or senior citizen association', '🤝'),
  ('Medicine Assistance', 'Health', 'Learn where to ask about medicine assistance programs.', array['Confirm local availability, coverage, and eligibility.'], array['A prescription or supporting documents may be required.'], 'Local social welfare office or healthcare provider', '💊'),
  ('Requirements Guide', 'Documents', 'Get started with common questions about documents.', array['Identify the responsible office.','Request its latest official checklist.'], array['Requirements vary by service and office.'], 'The office responsible for the service', '📋')
) as seed(title, category, description, details, requirements, office, icon)
where not exists (select 1 from public.services);

commit;
