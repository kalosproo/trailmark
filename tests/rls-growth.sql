-- Existing policy integration test. All test writes roll back; no owner UID is stored.
begin;
set local statement_timeout='15s';
do $$ begin
 perform set_config('request.jwt.claim.sub',(select user_id::text from public.app_owner),true);
end $$;
set local role authenticated;
insert into public.skills(id,name,area,level,target_level) values ('f0040000-0000-4000-8000-000000000001','phase4-rls-fixture','Discovery',3,5);
insert into public.case_studies(id,slug,title,kind) values ('f0040000-0000-4000-8000-000000000002','phase4-rls-fixture','Phase 4 private fixture','case_study');
insert into public.skill_evidence(skill_id,case_id,note) values ('f0040000-0000-4000-8000-000000000001','f0040000-0000-4000-8000-000000000002','Private evidence');
insert into public.milestones(id,title,skill_id) values ('f0040000-0000-4000-8000-000000000003','Private milestone','f0040000-0000-4000-8000-000000000001');
insert into public.activity_logs(id,kind) values ('f0040000-0000-4000-8000-000000000004','learn');
update public.skills set level=4 where id='f0040000-0000-4000-8000-000000000001';
update public.milestones set done_at=now() where id='f0040000-0000-4000-8000-000000000003';
do $$ begin
 if not exists(select 1 from public.skills where id='f0040000-0000-4000-8000-000000000001' and level=4) then raise exception 'Owner write failed'; end if;
 if not exists(select 1 from public.activity_logs where id='f0040000-0000-4000-8000-000000000004' and happened_on=(now() at time zone 'Asia/Kolkata')::date) then raise exception 'IST date default failed'; end if;
end $$;
reset role;
set local role anon;
do $$ declare t text; begin
 foreach t in array array['skills','skill_evidence','milestones','activity_logs'] loop
  begin
   execute format('select 1 from public.%I limit 1',t);
   raise exception 'Anonymous read allowed on %',t;
  exception when insufficient_privilege then null;
  end;
 end loop;
end $$;
reset role;
do $$ begin perform set_config('request.jwt.claim.sub','f0040000-0000-4000-8000-999999999999',true); end $$;
set local role authenticated;
do $$ begin
 if exists(select 1 from public.skills) or exists(select 1 from public.skill_evidence) or exists(select 1 from public.milestones) or exists(select 1 from public.activity_logs) then raise exception 'Non-owner read allowed'; end if;
 begin
  insert into public.activity_logs(kind) values('learn');
  raise exception 'Non-owner write allowed';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
rollback;
select 'PASS: owner growth writes, IST default, anonymous and non-owner isolation; rolled back' as result;
