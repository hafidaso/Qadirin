-- Checks contact requests. Always ends with an error that undoes the test data;
-- the message must be "ROLLBACK RESULT: ALL OK".
do $t$
declare
  n int; ok boolean; c record; req uuid; bad text := '';
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); hidden uuid := gen_random_uuid(); minor uuid := gen_random_uuid(); e1 uuid := gen_random_uuid(); e2 uuid := gen_random_uuid();
  p jsonb := '{"candidateDisplayName":"Test","skills":[],"needs":[],"profile":{"phone":"0600000000","ageRange":"25-34","showToCompanies":true}}';
begin
  insert into auth.users(id,email,raw_user_meta_data) values
    (a,'a@t.invalid','{}'),(b,'b@t.invalid','{}'),(hidden,'h@t.invalid','{}'),(minor,'m@t.invalid','{}'),
    (e1,'e1@t.invalid','{"role":"employer","org_name":"E1"}'),(e2,'e2@t.invalid','{"role":"employer","org_name":"E2"}');
  insert into public.profiles(user_id,data) values (a,p),(b,p),
    (hidden,jsonb_set(p,'{profile,showToCompanies}','false')),(minor,jsonb_set(p,'{profile,ageRange}','"u18"'));

  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub',e1)::text, true);
  if public.request_contact(substr(md5(a::text),1,16),'x') then bad := bad||' unapproved asks;'; end if;
  execute 'reset role'; update public.accounts set approved=true where id in (e1,e2); execute 'set local role authenticated';
  if not public.request_contact(substr(md5(a::text),1,16),'Bonjour') then bad := bad||' cannot ask;'; end if;
  if public.request_contact(substr(md5(a::text),1,16),'encore') then bad := bad||' asks twice;'; end if;
  if public.request_contact(substr(md5(hidden::text),1,16),'x') then bad := bad||' asks hidden;'; end if;
  if public.request_contact(substr(md5(minor::text),1,16),'x') then bad := bad||' asks minor;'; end if;
  select count(*) into n from public.company_candidates() where name is not null or phone is not null; if n<>0 then bad := bad||' name before consent;'; end if;
  begin perform * from public.contact_requests; bad := bad||' reads table;'; exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claims', json_build_object('sub',a)::text, true);
  select id into req from public.my_contact_requests() where company='E1' and status='pending'; if req is null then bad := bad||' person sees nothing;'; end if;
  if public.request_contact(substr(md5(b::text),1,16),'x') then bad := bad||' person asks;'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',b)::text, true);
  select count(*) into n from public.my_contact_requests(); if n<>0 then bad := bad||' sees others requests;'; end if;
  if public.answer_contact_request(req,true) then bad := bad||' answers for others;'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',e1)::text, true);
  if public.answer_contact_request(req,true) then bad := bad||' company accepts itself;'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',a)::text, true);
  if not public.answer_contact_request(req,true) then bad := bad||' cannot accept;'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub',e1)::text, true);
  select count(*) into n from public.company_candidates() where name='Test' and phone='0600000000'; if n<>1 then bad := bad||' e1 names='||n; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',e2)::text, true);
  select count(*) into n from public.company_candidates() where name is not null or request_status is not null; if n<>0 then bad := bad||' other company sees;'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',a)::text, true);
  perform public.answer_contact_request(req,false);
  perform set_config('request.jwt.claims', json_build_object('sub',e1)::text, true);
  select count(*) into n from public.company_candidates() where name is not null; if n<>0 then bad := bad||' still sees after withdrawal;'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',a)::text, true);
  perform public.delete_my_account();
  execute 'reset role';
  select count(*) into n from public.contact_requests where person_id=a; if n<>0 then bad := bad||' kept after delete;'; end if;
  execute 'set local role anon';
  begin perform public.request_contact('x','x'); bad := bad||' anon asks;'; exception when insufficient_privilege then null; end;
  execute 'reset role';
  raise exception 'ROLLBACK RESULT: %', case when bad='' then 'ALL OK' else bad end;
end $t$;
