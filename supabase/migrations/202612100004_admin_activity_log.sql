-- Management activity for the admin dashboard: who changed what, and when.
-- The database records it itself (triggers), so every admin change is caught, whichever page made it,
-- and nobody can add, edit or delete entries from the website. Only administrators can read it.
-- Records administrator actions only: request status changes, services and news added, edited or removed,
-- news published or unpublished, and role changes. Seniors sending requests are not logged here
-- (they already appear in the requests list).
-- Run once in the Supabase SQL editor, after the earlier files. Safe to run again.

create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text not null default '',
  action text not null,
  item_type text not null check (item_type in ('request', 'service', 'announcement', 'user')),
  item_id text not null,
  item_label text not null default '',
  detail text not null default ''
);

create index if not exists activity_log_created_at_idx on public.activity_log (created_at desc);

alter table public.activity_log enable row level security;

drop policy if exists "admins read activity" on public.activity_log;
create policy "admins read activity" on public.activity_log
for select to authenticated using ((select public.is_admin()));
-- No insert, update or delete policies: only the triggers below (security definer) can write.

revoke all on public.activity_log from anon;
grant select on public.activity_log to authenticated;

-- The name shown for the person making the change.
create or replace function public.activity_actor_name()
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(trim(full_name), ''), email, 'An administrator')
  from public.profiles where id = (select auth.uid());
$$;
revoke all on function public.activity_actor_name() from public;

create or replace function public.log_admin_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_action text;
  v_type text;
  v_id text;
  v_label text;
  v_detail text := '';
  status_words jsonb := '{"pending":"Pending","in_review":"In review","approved":"Approved","completed":"Completed","declined":"Declined"}';
begin
  -- Only administrators' actions are management activity.
  if not public.is_admin() then
    return coalesce(new, old);
  end if;

  if tg_table_name = 'assistance_requests' then
    if tg_op <> 'UPDATE' or new.status is not distinct from old.status then
      return new;
    end if;
    v_type := 'request';
    v_id := new.id::text;
    v_label := new.service_type || ' for ' || new.full_name;
    v_action := 'changed a request to ' || coalesce(status_words ->> new.status, new.status);
    v_detail := 'was ' || coalesce(status_words ->> old.status, old.status);

  elsif tg_table_name = 'services' then
    v_type := 'service';
    v_id := coalesce(new.id, old.id)::text;
    v_label := coalesce(new.title, old.title);
    v_action := case tg_op when 'INSERT' then 'added a service' when 'UPDATE' then 'edited a service' else 'removed a service' end;

  elsif tg_table_name = 'announcements' then
    v_type := 'announcement';
    v_id := coalesce(new.id, old.id)::text;
    v_label := coalesce(new.title, old.title);
    if tg_op = 'INSERT' then
      v_action := case when new.published then 'published news' else 'drafted news' end;
    elsif tg_op = 'DELETE' then
      v_action := 'removed news';
    elsif new.published and not old.published then
      v_action := 'published news';
    elsif old.published and not new.published then
      v_action := 'unpublished news';
    else
      v_action := 'edited news';
    end if;

  elsif tg_table_name = 'profiles' then
    if tg_op <> 'UPDATE' or new.role is not distinct from old.role then
      return new;
    end if;
    v_type := 'user';
    v_id := new.id::text;
    v_label := coalesce(nullif(trim(new.full_name), ''), new.email, 'a user');
    v_action := case when new.role = 'admin' then 'made an administrator' else 'made a normal user' end;
  else
    return coalesce(new, old);
  end if;

  insert into public.activity_log (actor_id, actor_name, action, item_type, item_id, item_label, detail)
  values ((select auth.uid()), coalesce(public.activity_actor_name(), 'An administrator'), v_action, v_type, v_id, coalesce(v_label, ''), v_detail);

  return coalesce(new, old);
end;
$$;
revoke all on function public.log_admin_activity() from public;

drop trigger if exists log_activity_requests on public.assistance_requests;
create trigger log_activity_requests after update on public.assistance_requests
for each row execute function public.log_admin_activity();

drop trigger if exists log_activity_services on public.services;
create trigger log_activity_services after insert or update or delete on public.services
for each row execute function public.log_admin_activity();

drop trigger if exists log_activity_announcements on public.announcements;
create trigger log_activity_announcements after insert or update or delete on public.announcements
for each row execute function public.log_admin_activity();

drop trigger if exists log_activity_profiles on public.profiles;
create trigger log_activity_profiles after update on public.profiles
for each row execute function public.log_admin_activity();
