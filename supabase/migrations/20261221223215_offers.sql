-- The shared bank of job offers. Every answer is a code from src/data/offerSheet.ts, so companies can be compared.
create table public.offers (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null default auth.uid() references public.accounts (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 80),
  tasks text not null check (char_length(trim(tasks)) between 1 and 400),
  city text not null check (char_length(city) between 1 and 60),
  region_code text not null check (region_code in ('TTA', 'ORI', 'FMK', 'RSK', 'BMK', 'CAS', 'MSF', 'DRT', 'SMS', 'GON', 'LSH', 'DOD')),
  disabilities text[] not null check (
    cardinality(disabilities) between 1 and 6
    and disabilities <@ array['motor', 'visual', 'hearing', 'speech', 'intellectual', 'psychosocial']
  ),
  contract text not null check (contract in ('cdi', 'cdd', 'anapec', 'internship')),
  work_mode text not null check (work_mode in ('onsite', 'hybrid', 'remote')),
  salary integer not null check (salary between 1 and 1000000),
  posts integer not null check (posts between 1 and 10000),
  diploma text not null check (diploma in ('none', 'bac', 'bac2', 'bac3')),
  skills text[] not null check (
    cardinality(skills) between 1 and 16
    and skills <@ array['Excel', 'Comptabilité', 'Gestion administrative', 'Communication écrite', 'Gestion réclamations', 'Organisation', 'Rigueur', 'Base numérique',
      'Design graphique', 'Développement web', 'Accueil', 'Vente', 'Couture', 'Artisanat', 'Cuisine', 'Agriculture']
  ),
  access_ramp text not null check (access_ramp in ('confirmed', 'to_verify', 'unavailable')),
  access_sanitary text not null check (access_sanitary in ('confirmed', 'to_verify', 'unavailable')),
  access_screen text not null check (access_screen in ('confirmed', 'to_verify', 'unavailable')),
  access_written text not null check (access_written in ('confirmed', 'to_verify', 'unavailable')),
  access_remote text not null check (access_remote in ('confirmed', 'to_verify', 'unavailable')),
  access_onboarding text not null check (access_onboarding in ('confirmed', 'to_verify', 'unavailable')),
  created_at timestamptz not null default now(),
  -- A withdrawn offer leaves the site but stays in the bank.
  withdrawn_at timestamptz
);
create index offers_employer on public.offers (employer_id);

alter table public.offers enable row level security;
revoke all on public.offers from anon, authenticated;
grant select on public.offers to authenticated;
grant insert (title, tasks, city, region_code, disabilities, contract, work_mode, salary, posts, diploma, skills,
  access_ramp, access_sanitary, access_screen, access_written, access_remote, access_onboarding) on public.offers to authenticated;
grant update (withdrawn_at) on public.offers to authenticated;

create policy "Read own offers" on public.offers
  for select to authenticated using ((select auth.uid()) = employer_id);

create policy "Approved companies publish" on public.offers
  for insert to authenticated with check (
    (select auth.uid()) = employer_id
    and exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'employer' and a.approved)
  );

create policy "Withdraw own offers" on public.offers
  for update to authenticated
  using ((select auth.uid()) = employer_id)
  with check ((select auth.uid()) = employer_id);

-- Everyone, signed in or not, sees open offers of approved companies, with the checked company name.
create function public.public_offers()
returns table (id uuid, company text, title text, tasks text, city text, region_code text, disabilities text[], contract text, work_mode text,
  salary integer, posts integer, diploma text, skills text[], access_ramp text, access_sanitary text, access_screen text,
  access_written text, access_remote text, access_onboarding text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select o.id, a.org_name, o.title, o.tasks, o.city, o.region_code, o.disabilities, o.contract, o.work_mode,
    o.salary, o.posts, o.diploma, o.skills, o.access_ramp, o.access_sanitary, o.access_screen,
    o.access_written, o.access_remote, o.access_onboarding, o.created_at
  from public.offers o
  join public.accounts a on a.id = o.employer_id and a.role = 'employer' and a.approved
  where o.withdrawn_at is null
  order by o.created_at desc
  limit 200 -- shortcut: newest 200 only, add pages when there are more
$$;

revoke all on function public.public_offers() from public;
grant execute on function public.public_offers() to anon, authenticated;
