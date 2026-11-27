-- Transaction-only integration assertions. No fixture is ever committed.
begin;
set local statement_timeout = '15s';
insert into public.case_studies (id,slug,title,kind,status)
values
 ('f0030000-0000-4000-8000-000000000001','phase3-rls-fixture-draft','RLS draft fixture','case_study','draft'),
 ('f0030000-0000-4000-8000-000000000002','phase3-rls-fixture-published','RLS published fixture','case_study','published');
insert into public.case_notes(case_id,body)
values ('f0030000-0000-4000-8000-000000000002','Private RLS fixture');
insert into public.case_assets(id,case_id,storage_path,file_name,mime_type,size_bytes,is_public)
values
 ('f0030000-0000-4000-8000-000000000003','f0030000-0000-4000-8000-000000000002','phase3-rls-fixture/private.pdf','private.pdf','application/pdf',1,false),
 ('f0030000-0000-4000-8000-000000000004','f0030000-0000-4000-8000-000000000002','phase3-rls-fixture/public.pdf','public.pdf','application/pdf',1,true),
 ('f0030000-0000-4000-8000-000000000005','f0030000-0000-4000-8000-000000000001','phase3-rls-fixture/draft.pdf','draft.pdf','application/pdf',1,true);
set local role anon;
do $$
begin
 if exists(select 1 from public.case_studies where id='f0030000-0000-4000-8000-000000000001') then raise exception 'Draft leaked'; end if;
 if not exists(select 1 from public.case_studies where id='f0030000-0000-4000-8000-000000000002') then raise exception 'Published case hidden'; end if;
 if exists(select 1 from public.case_assets where id in ('f0030000-0000-4000-8000-000000000003','f0030000-0000-4000-8000-000000000005')) then raise exception 'Private or draft asset leaked'; end if;
 if not exists(select 1 from public.case_assets where id='f0030000-0000-4000-8000-000000000004') then raise exception 'Public asset hidden'; end if;
 begin
  perform body from public.case_notes where case_id='f0030000-0000-4000-8000-000000000002';
  raise exception 'Private notes readable';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
update public.case_studies set status='draft' where id='f0030000-0000-4000-8000-000000000002';
set local role anon;
do $$
begin
 if exists(select 1 from public.case_studies where id='f0030000-0000-4000-8000-000000000002') then raise exception 'Unpublished case leaked'; end if;
 if exists(select 1 from public.case_assets where id='f0030000-0000-4000-8000-000000000004') then raise exception 'Unpublished asset leaked'; end if;
end $$;
reset role;
rollback;
select 'PASS: draft, private notes, private files and unpublished case/files denied to anon; published case/public file visible; fixtures rolled back' as result;
