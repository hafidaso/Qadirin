create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.accounts (id) on delete cascade,
  person_id uuid not null references public.accounts (id) on delete cascade,
  message text not null check (char_length(message) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  -- One request per person: a refusal is final, a company cannot insist.
  unique (employer_id, person_id)
);
create index contact_requests_person on public.contact_requests (person_id);

-- No direct access: everything goes through the functions below.
alter table public.contact_requests enable row level security;
revoke all on public.contact_requests from anon, authenticated;

create function private.visible_to_companies(data jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(data -> 'profile' ->> 'showToCompanies' = 'true', false)
    and coalesce(data -> 'profile' ->> 'ageRange', '') not in ('', 'u18')
$$;

create function private.candidate_ref(person uuid) returns text
language sql immutable set search_path = '' as $$
  select substr(md5(person::text), 1, 16)
$$;

drop function public.company_candidates();

-- Companies: no name or phone until the person accepts the request, and never minors.
create function public.company_candidates()
returns table (ref text, region_code text, education text, target_job text, work_mode text, skills jsonb, languages jsonb, needs jsonb, request_status text, name text, phone text)
language sql stable security definer set search_path = '' as $$
  select private.candidate_ref(p.user_id),
    p.data -> 'profile' ->> 'regionCode',
    p.data -> 'profile' ->> 'educationLevel',
    left(p.data -> 'profile' ->> 'targetJob', 80),
    p.data -> 'profile' ->> 'workMode',
    p.data -> 'skills',
    p.data -> 'profile' -> 'languages',
    p.data -> 'needs',
    r.status,
    case when r.status = 'accepted' then left(p.data ->> 'candidateDisplayName', 60) end,
    case when r.status = 'accepted' then left(p.data -> 'profile' ->> 'phone', 20) end
  from public.profiles p
  left join public.contact_requests r on r.person_id = p.user_id and r.employer_id = (select auth.uid())
  where private.is_approved('employer') and private.visible_to_companies(p.data)
  order by (r.status is not distinct from 'accepted') desc, p.updated_at desc
  limit 200
$$;

create function public.request_contact(candidate text, note text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_approved('employer') then return false; end if;
  insert into public.contact_requests (employer_id, person_id, message)
  select auth.uid(), p.user_id, trim(note)
  from public.profiles p
  where private.candidate_ref(p.user_id) = candidate and private.visible_to_companies(p.data)
  on conflict (employer_id, person_id) do nothing;
  return found;
end $$;

-- Hidden while the person is not visible to companies, because nothing is shared then.
create function public.my_contact_requests()
returns table (id uuid, company text, message text, status text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, a.org_name, r.message, r.status, r.created_at
  from public.contact_requests r
  join public.accounts a on a.id = r.employer_id and a.approved
  join public.profiles p on p.user_id = r.person_id
  where r.person_id = (select auth.uid()) and private.visible_to_companies(p.data)
  order by (r.status = 'pending') desc, r.created_at desc
$$;

-- An accepted request can be declined later: the company stops seeing the name and phone.
create function public.answer_contact_request(request uuid, accept boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.contact_requests
  set status = case when accept then 'accepted' else 'declined' end, answered_at = now()
  where id = request and person_id = auth.uid();
  return found;
end $$;

revoke all on function private.visible_to_companies(jsonb), private.candidate_ref(uuid) from public, anon, authenticated;
revoke all on function public.company_candidates(), public.request_contact(text, text), public.my_contact_requests(), public.answer_contact_request(uuid, boolean) from public, anon;
grant execute on function public.company_candidates(), public.request_contact(text, text), public.my_contact_requests(), public.answer_contact_request(uuid, boolean) to authenticated;
