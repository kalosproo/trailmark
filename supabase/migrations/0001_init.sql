-- Trailmark: Supabase schema. Run ONCE on a new project (SQL Editor or a migration).
-- Single-owner app. After creating your auth user, run:
--   insert into public.app_owner (user_id) values ('YOUR-AUTH-USER-UUID');

create table public.app_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users(id) on delete cascade
);
alter table public.app_owner enable row level security;
revoke all on public.app_owner from anon, authenticated;

create function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_owner where user_id = (select auth.uid()));
$$;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- PUBLIC: one profile row. Every column here is visible to anyone.
create table public.profile (
  singleton boolean primary key default true check (singleton),
  display_name text not null default 'Rahul',
  headline text not null default '',
  bio text not null default '',
  links jsonb not null default '[]'
);

-- Every column is public once status = 'published'. Keep private notes elsewhere.
create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  kind text not null check (kind in ('teardown','prd','case_study')),
  summary text not null default '',
  -- {problem, users, evidence, options, decision, metrics, risks, learnings}
  sections jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.case_notes (
  case_id uuid primary key references public.case_studies(id) on delete cascade,
  body text not null default ''
);

create table public.case_assets (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.case_studies(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  area text not null,
  level smallint not null default 0 check (level between 0 and 5),
  target_level smallint not null default 3 check (target_level between 0 and 5),
  updated_at timestamptz not null default now()
);

create table public.skill_evidence (
  skill_id uuid not null references public.skills(id) on delete cascade,
  case_id uuid not null references public.case_studies(id) on delete cascade,
  note text not null default '',
  primary key (skill_id, case_id)
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  skill_id uuid references public.skills(id) on delete set null,
  due_on date,
  done_at timestamptz,
  position int not null default 0
);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  happened_on date not null default ((now() at time zone 'Asia/Kolkata')::date),
  kind text not null check (kind in ('learn','build','teardown','apply','interview')),
  note text not null default '',
  minutes int check (minutes between 1 and 1440),
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null,
  url text,
  stage text not null default 'saved'
    check (stage in ('saved','applied','assessment','interview','offer','rejected','withdrawn')),
  applied_on date,
  next_action text not null default '',
  next_action_on date,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

create table public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references public.applications(id) on delete set null,
  category text not null
    check (category in ('product_sense','execution','strategy','behavioral','technical')),
  question text not null,
  answer text not null default '',
  confidence smallint not null default 1 check (confidence between 1 and 5),
  last_practised_on date
);

create table public.ai_reviews (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.case_studies(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','done','failed')),
  model text,
  result jsonb,
  created_at timestamptz not null default now()
);

create trigger t_case before update on public.case_studies
  for each row execute function public.touch_updated_at();
create trigger t_skill before update on public.skills
  for each row execute function public.touch_updated_at();
create trigger t_app before update on public.applications
  for each row execute function public.touch_updated_at();

create index on public.case_studies (status, published_at desc);
create index on public.case_assets (case_id);
create index on public.activity_logs (happened_on desc);
create index on public.applications (stage, next_action_on);
create index on public.ai_reviews (created_at desc);

-- Row Level Security and explicit grants
do $$
declare t text;
begin
  foreach t in array array['profile','case_studies','case_notes','case_assets','skills',
    'skill_evidence','milestones','activity_logs','applications',
    'interview_questions','ai_reviews']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy owner_all on public.%I for all to authenticated
      using ((select public.is_owner())) with check ((select public.is_owner()))', t);
  end loop;
end $$;

grant select on public.profile, public.case_studies, public.case_assets to anon;

create policy public_profile on public.profile for select to anon using (true);
create policy public_cases on public.case_studies for select to anon
  using (status = 'published');
create policy public_assets on public.case_assets for select to anon
  using (is_public and exists (select 1 from public.case_studies c
    where c.id = case_assets.case_id and c.status = 'published'));

-- AI usage cap: reserve a slot atomically BEFORE calling the model.
-- Clients cannot delete or edit ai_reviews to reset the cap.
revoke insert, update, delete on public.ai_reviews from authenticated;

create function public.reserve_ai_review(p_case uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_count int;
begin
  if not public.is_owner() then raise exception 'not allowed'; end if;
  perform pg_advisory_xact_lock(hashtext('ai_review_cap'));
  select count(*) into v_count from public.ai_reviews
    where (created_at at time zone 'Asia/Kolkata')::date
        = (now() at time zone 'Asia/Kolkata')::date;
  if v_count >= 10 then raise exception 'daily AI limit reached'; end if;
  insert into public.ai_reviews (case_id) values (p_case) returning id into v_id;
  return v_id;
end $$;

create function public.finish_ai_review(p_id uuid, p_status text, p_model text, p_result jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() then raise exception 'not allowed'; end if;
  update public.ai_reviews set status = p_status, model = p_model, result = p_result
    where id = p_id and status = 'pending';
end $$;

revoke execute on function public.reserve_ai_review(uuid) from public, anon;
revoke execute on function public.finish_ai_review(uuid,text,text,jsonb) from public, anon;
grant execute on function public.reserve_ai_review(uuid) to authenticated;
grant execute on function public.finish_ai_review(uuid,text,text,jsonb) to authenticated;
grant execute on function public.is_owner() to authenticated;

-- Storage: private bucket, 10 MB per file
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('case-files', 'case-files', false, 10485760,
  array['image/png','image/jpeg','image/webp','application/pdf']);

create policy owner_files on storage.objects for all to authenticated
  using (bucket_id = 'case-files' and (select public.is_owner()))
  with check (bucket_id = 'case-files' and (select public.is_owner()));

create policy public_files on storage.objects for select to anon
  using (bucket_id = 'case-files' and exists (
    select 1 from public.case_assets a
    join public.case_studies c on c.id = a.case_id
    where a.storage_path = storage.objects.name
      and a.is_public and c.status = 'published'));

insert into public.profile default values;

insert into public.skills (name, area) values
 ('User research','Discovery'), ('Problem framing','Discovery'),
 ('Prioritisation','Execution'), ('PRD writing','Execution'),
 ('Product metrics','Analytics'), ('SQL','Analytics'),
 ('Product strategy','Strategy'), ('UX judgement','Design'),
 ('Technical fluency','Technology'), ('Stakeholder communication','Communication');
