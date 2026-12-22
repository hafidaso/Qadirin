create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.accounts (id) on delete cascade,
  -- Record id of the place in the open data files; the site turns it back into a name.
  place_id text not null check (place_id ~ '^[A-Za-z0-9_-]{1,40}$'),
  category text not null check (category in ('access', 'refusal', 'behaviour', 'service', 'information', 'other')),
  message text not null check (char_length(trim(message)) between 10 and 2000),
  -- Optional: the person decides whether the ministry may call.
  phone text not null default '' check (char_length(phone) <= 20),
  status text not null default 'sent' check (status in ('sent', 'in_progress', 'closed')),
  reply text not null default '' check (char_length(reply) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'closed' or trim(reply) <> '')
);
create index complaints_person on public.complaints (person_id, created_at desc);

-- No direct access: everything goes through the functions below.
alter table public.complaints enable row level security;
revoke all on public.complaints from anon, authenticated;

-- At most 5 complaints a day per person, against floods.
create function public.file_complaint(place text, kind text, note text, contact_phone text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  -- Locks the account row, so requests sent together are counted one after the other.
  perform 1 from public.accounts where id = auth.uid() and role = 'person' for update;
  if not found then return false; end if;
  if (select count(*) from public.complaints where person_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then return false; end if;
  insert into public.complaints (person_id, place_id, category, message, phone)
  values (auth.uid(), place, kind, trim(note), trim(coalesce(contact_phone, '')));
  return true;
end $$;

create function public.my_complaints()
returns table (id uuid, place_id text, category text, message text, phone text, status text, reply text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.place_id, c.category, c.message, c.phone, c.status, c.reply, c.created_at
  from public.complaints c
  where c.person_id = (select auth.uid())
  order by c.created_at desc
$$;

-- Only the ministry reads complaints: never the centres or associations they are about. No name is given.
create function public.ministry_complaints()
returns table (id uuid, place_id text, category text, message text, phone text, status text, reply text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.place_id, c.category, c.message, c.phone, c.status, c.reply, c.created_at
  from public.complaints c
  where private.is_approved('decider')
  order by (c.status = 'closed'), c.created_at
  limit 200 -- shortcut: 200 at a time, open and oldest first; add pages when there are more
$$;

create function public.answer_complaint(complaint uuid, new_status text, answer text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_approved('decider') then return false; end if;
  update public.complaints
  set status = new_status, reply = trim(coalesce(answer, '')), updated_at = now()
  where id = complaint;
  return found;
end $$;

revoke all on function public.file_complaint(text, text, text, text), public.my_complaints(), public.ministry_complaints(), public.answer_complaint(uuid, text, text) from public, anon;
grant execute on function public.file_complaint(text, text, text, text), public.my_complaints(), public.ministry_complaints(), public.answer_complaint(uuid, text, text) to authenticated;
