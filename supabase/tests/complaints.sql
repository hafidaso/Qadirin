-- Checks complaints. Always ends with an error that undoes the test data;
-- the message must be "ROLLBACK RESULT: ALL OK".
do $t$
declare
  n int; i int; req uuid; bad text := '';
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); assoc uuid := gen_random_uuid(); dec uuid := gen_random_uuid();
begin
  insert into auth.users(id,email,raw_user_meta_data) values (a,'a@t.invalid','{}'),(b,'b@t.invalid','{}'),
    (assoc,'s@t.invalid','{"role":"association","org_name":"S","region_code":"CAS"}'),(dec,'d@t.invalid','{"role":"decider","org_name":"D"}');
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub',a)::text, true);
  for i in 1..5 loop
    if not public.file_complaint('coaph-1','access','Pas de rampe à l’entrée','0600000000') then bad := bad||' cannot file;'; end if;
  end loop;
  if public.file_complaint('coaph-1','access','Pas de rampe à l’entrée','') then bad := bad||' no daily limit;'; end if;
  select count(*) into n from public.my_complaints(); if n<>5 then bad := bad||' own='||n; end if;
  select id into req from public.my_complaints() limit 1;
  if public.answer_complaint(req,'closed','ok') then bad := bad||' person answers;'; end if;
  begin perform * from public.complaints; bad := bad||' reads table;'; exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claims', json_build_object('sub',b)::text, true);
  select count(*) into n from public.my_complaints(); if n<>0 then bad := bad||' sees others;'; end if;
  begin perform public.file_complaint('coaph-1','bad','Pas de rampe à l’entrée',''); bad := bad||' bad category;'; exception when check_violation then null; end;
  begin perform public.file_complaint('coaph-1','access','court',''); bad := bad||' too short;'; exception when check_violation then null; end;

  perform set_config('request.jwt.claims', json_build_object('sub',dec)::text, true);
  select count(*) into n from public.ministry_complaints(); if n<>0 then bad := bad||' unapproved reads;'; end if;
  execute 'reset role'; update public.accounts set approved=true where id in (assoc,dec); execute 'set local role authenticated';
  select count(*) into n from public.ministry_complaints() where place_id='coaph-1' and phone='0600000000'; if n<5 then bad := bad||' ministry='||n; end if;
  begin perform public.answer_complaint(req,'closed',' '); bad := bad||' closed without reply;'; exception when check_violation then null; end;
  if not public.answer_complaint(req,'closed','Rampe installée') then bad := bad||' cannot answer;'; end if;
  if public.file_complaint('coaph-1','access','Pas de rampe à l’entrée','') then bad := bad||' ministry files;'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub',assoc)::text, true);
  select count(*) into n from public.ministry_complaints(); if n<>0 then bad := bad||' association reads;'; end if;
  if public.answer_complaint(req,'closed','x') then bad := bad||' association answers;'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub',a)::text, true);
  select count(*) into n from public.my_complaints() where status='closed' and reply='Rampe installée'; if n<>1 then bad := bad||' no reply shown;'; end if;
  perform public.delete_my_account();
  execute 'reset role';
  select count(*) into n from public.complaints where person_id=a; if n<>0 then bad := bad||' kept after delete;'; end if;
  execute 'set local role anon';
  begin perform public.file_complaint('coaph-1','access','Pas de rampe à l’entrée',''); bad := bad||' anon files;'; exception when insufficient_privilege then null; end;
  execute 'reset role';
  raise exception 'ROLLBACK RESULT: %', case when bad='' then 'ALL OK' else bad end;
end $t$;
