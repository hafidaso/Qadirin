-- Checks who can see what. Run in the SQL editor: it always ends with an error that undoes the test data,
-- and the message must be "ROLLBACK RESULT: ALL OK".
do $t$
declare
  n int; bad text := ''; i int; ids uuid[] := array(select gen_random_uuid() from generate_series(1,6));
  emp uuid := gen_random_uuid(); assoc uuid := gen_random_uuid(); assoc2 uuid := gen_random_uuid(); dec uuid := gen_random_uuid();
  p jsonb := '{"candidateDisplayName":"Test","city":"Casa","skills":["Couture"],"needs":["mobility_ramp"],"profile":{"phone":"0600000000","regionCode":"CAS","ageRange":"25-34","showToCompanies":true,"wantsAssociationHelp":true,"allowStatistics":true}}';
begin
  for i in 1..6 loop
    insert into auth.users(id, email, raw_user_meta_data) values (ids[i], i||'@t.invalid', '{"role":"person","approved":true}');
  end loop;
  insert into auth.users(id,email,raw_user_meta_data) values
    (emp,'e@t.invalid','{"role":"employer","org_name":"E","approved":true}'),
    (assoc,'a@t.invalid','{"role":"association","org_name":"A","region_code":"CAS"}'),
    (assoc2,'b@t.invalid','{"role":"association","org_name":"B","region_code":"DRT"}'),
    (dec,'d@t.invalid','{"role":"decider","org_name":"D"}');
  if exists(select 1 from public.accounts where approved) then bad := bad||' self-approved;'; end if;
  begin insert into auth.users(id,email,raw_user_meta_data) values (gen_random_uuid(),'x@t.invalid','{"role":"admin"}'); bad := bad||' bad role;'; exception when check_violation then null; end;

  execute 'set local role authenticated';
  for i in 1..6 loop
    perform set_config('request.jwt.claims', json_build_object('sub',ids[i],'role','authenticated')::text, true);
    insert into public.profiles(data) values (case when i=6 then jsonb_set(jsonb_set(p,'{profile,ageRange}','"u18"'),'{profile,allowStatistics}','false') when i=5 then jsonb_set(jsonb_set(p,'{profile,showToCompanies}','false'),'{profile,wantsAssociationHelp}','false') else p end);
  end loop;
  select count(*) into n from public.profiles; if n<>1 then bad := bad||' reads others;'; end if;
  select count(*) into n from public.accounts; if n<>1 then bad := bad||' reads accounts;'; end if;
  update public.profiles set data = p where user_id = ids[1]; get diagnostics n = row_count; if n<>0 then bad := bad||' edits others;'; end if;
  begin insert into public.profiles(user_id,data) values (emp,p); bad := bad||' inserts for others;'; exception when insufficient_privilege then null; end;
  begin update public.accounts set approved = true; bad := bad||' can approve;'; exception when insufficient_privilege then null; end;
  begin update public.profiles set data = '{"skills":1}'; bad := bad||' bad shape;'; exception when check_violation then null; end;
  select count(*) into n from public.company_candidates(); if n<>0 then bad := bad||' person sees candidates;'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub',emp)::text, true);
  select count(*) into n from public.company_candidates(); if n<>0 then bad := bad||' unapproved sees;'; end if;
  execute 'reset role'; update public.accounts set approved=true where id in (emp,assoc,assoc2,dec); execute 'set local role authenticated';
  select count(*) into n from public.company_candidates(); if n<>4 then bad := bad||' employer='||n; end if;
  select count(*) into n from public.company_candidates() c where c::text like '%0600000000%' or c::text like '%Test%'; if n<>0 then bad := bad||' leaks;'; end if;
  select count(*) into n from public.association_people(); if n<>0 then bad := bad||' employer sees assoc;'; end if;
  select count(*) into n from public.profiles; if n<>0 then bad := bad||' employer reads table;'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',assoc)::text, true);
  select count(*) into n from public.association_people(); if n<>5 then bad := bad||' assoc='||n; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',assoc2)::text, true);
  select count(*) into n from public.association_people(); if n<>0 then bad := bad||' other region='||n; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',dec)::text, true);
  select count(*) into n from public.ministry_stats() where total=5; if n<>3 then bad := bad||' stats='||n; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',ids[1])::text, true);
  perform public.delete_my_account();
  perform set_config('request.jwt.claims', json_build_object('sub',dec)::text, true);
  select count(*) into n from public.ministry_stats(); if n<>0 then bad := bad||' small group='||n; end if;
  execute 'reset role';
  select count(*) into n from public.profiles where user_id=ids[1]; if n<>0 then bad := bad||' delete failed;'; end if;
  execute 'set local role anon';
  begin perform * from public.profiles; bad := bad||' anon table;'; exception when insufficient_privilege then null; end;
  begin perform * from public.association_people(); bad := bad||' anon fn;'; exception when insufficient_privilege then null; end;
  execute 'reset role';
  raise exception 'ROLLBACK RESULT: %', case when bad='' then 'ALL OK' else bad end;
end $t$;
