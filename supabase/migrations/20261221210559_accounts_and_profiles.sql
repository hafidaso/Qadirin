create schema if not exists private;

create table public.accounts (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('person', 'employer', 'association', 'decider')),
  org_name text not null default '' check (char_length(org_name) <= 120),
  region_code text not null default '' check (char_length(region_code) <= 10),
  -- Organisations see nothing until the project owner sets this to true in the Supabase dashboard.
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  check (role = 'person' or org_name <> '')
);

create table public.profiles (
  user_id uuid primary key default auth.uid() references public.accounts (id) on delete cascade,
  data jsonb not null check (
    jsonb_typeof(data) = 'object'
    and pg_column_size(data) < 32768
    and coalesce(jsonb_typeof(data -> 'skills'), '') = 'array'
    and coalesce(jsonb_typeof(data -> 'needs'), '') = 'array'
    and coalesce(jsonb_typeof(data -> 'profile'), '') = 'object'
  ),
  updated_at timestamptz not null default now()
);

alter table public.accounts enable row level security;
alter table public.profiles enable row level security;

revoke all on public.accounts, public.profiles from anon, authenticated;
grant select on public.accounts to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

create policy "Read own account" on public.accounts
  for select to authenticated using ((select auth.uid()) = id);

create policy "Manage own profile" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The sign-up form can ask for a role, never for approval.
create function private.create_account() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.accounts (id, role, org_name, region_code)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'role', 'person'),
    left(trim(coalesce(new.raw_user_meta_data ->> 'org_name', '')), 120),
    left(coalesce(new.raw_user_meta_data ->> 'region_code', ''), 10)
  );
  return new;
end $$;

create trigger create_account after insert on auth.users
  for each row execute function private.create_account();

create function private.is_approved(wanted text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.accounts where id = (select auth.uid()) and role = wanted and approved
  )
$$;

-- Companies: no name, phone, town or free-text story, and never minors.
create function public.company_candidates()
returns table (ref text, region_code text, education text, target_job text, work_mode text, skills jsonb, languages jsonb, needs jsonb)
language sql stable security definer set search_path = '' as $$
  select substr(md5(p.user_id::text), 1, 8),
    p.data -> 'profile' ->> 'regionCode',
    p.data -> 'profile' ->> 'educationLevel',
    left(p.data -> 'profile' ->> 'targetJob', 80),
    p.data -> 'profile' ->> 'workMode',
    p.data -> 'skills',
    p.data -> 'profile' -> 'languages',
    p.data -> 'needs'
  from public.profiles p
  where private.is_approved('employer')
    and p.data -> 'profile' ->> 'showToCompanies' = 'true'
    and coalesce(p.data -> 'profile' ->> 'ageRange', '') not in ('', 'u18')
  order by p.updated_at desc
  limit 200
$$;

-- Associations: people of their own region who asked for help.
create function public.association_people()
returns table (name text, phone text, city text, target_job text, needs jsonb)
language sql stable security definer set search_path = '' as $$
  select left(p.data ->> 'candidateDisplayName', 60),
    left(p.data -> 'profile' ->> 'phone', 20),
    left(p.data ->> 'city', 60),
    left(p.data -> 'profile' ->> 'targetJob', 80),
    p.data -> 'needs'
  from public.profiles p
  join public.accounts a on a.id = (select auth.uid())
  where private.is_approved('association')
    and a.region_code <> ''
    and p.data -> 'profile' ->> 'regionCode' = a.region_code
    and p.data -> 'profile' ->> 'wantsAssociationHelp' = 'true'
  order by p.updated_at desc
  limit 200
$$;

-- Ministry: totals only; groups under 5 people are hidden so nobody can be recognised.
create function public.ministry_stats()
returns table (dimension text, key text, total bigint)
language sql stable security definer set search_path = '' as $$
  with consenting as (
    select user_id, data from public.profiles
    where private.is_approved('decider') and data -> 'profile' ->> 'allowStatistics' = 'true'
  ), facts as (
    select user_id, 'region' as dimension, data -> 'profile' ->> 'regionCode' as key from consenting
    union all select user_id, 'education', data -> 'profile' ->> 'educationLevel' from consenting
    union all select user_id, 'skill', jsonb_array_elements_text(data -> 'skills') from consenting
    union all select user_id, 'need', jsonb_array_elements_text(data -> 'needs') from consenting
  )
  select f.dimension, f.key, count(distinct f.user_id)
  from facts f where f.key <> ''
  group by f.dimension, f.key having count(distinct f.user_id) >= 5
  order by 1, 3 desc
$$;

create function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid())
$$;

revoke all on function private.create_account(), private.is_approved(text) from public, anon, authenticated;
revoke all on function public.company_candidates(), public.association_people(), public.ministry_stats(), public.delete_my_account() from public, anon;
grant execute on function public.company_candidates(), public.association_people(), public.ministry_stats(), public.delete_my_account() to authenticated;
