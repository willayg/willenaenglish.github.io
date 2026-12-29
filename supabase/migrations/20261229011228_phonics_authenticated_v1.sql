-- Phonics Genius: unlisted authenticated integration. Existing Willena
-- ledgers retain their meaning. No class/book eligibility gate.
create table if not exists private.phonics_courses_v1 (
 realm text primary key,
 revision integer not null check(revision>0),
 title text not null,
 slots jsonb not null check(jsonb_typeof(slots)='array')
);
create table if not exists private.phonics_runs_v1 (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.profiles(id) on delete cascade,
 realm text not null references private.phonics_courses_v1(realm),
 revision integer not null,
 title text not null,
 course jsonb not null,
 status text not null default 'active' check(status in ('active','complete','abandoned')),
 row_idx integer not null default 0 check(row_idx>=0),
 part_idx integer not null default 0 check(part_idx>=0),
 next_seq integer not null default 0 check(next_seq>=0),
 correct_count integer not null default 0,
 wrong_count integer not null default 0,
 points integer not null default 0,
 stars integer not null default 0 check(stars between 0 and 5),
 started_at timestamptz not null default now(),
 ended_at timestamptz
);
create unique index if not exists phonics_active_run_v1 on private.phonics_runs_v1(student_id,realm) where status='active';
create index if not exists phonics_run_owner_v1 on private.phonics_runs_v1(student_id,realm,started_at desc);
create table if not exists private.phonics_events_v1 (
 run_id uuid not null references private.phonics_runs_v1(id) on delete cascade,
 seq integer not null check(seq>=0),
 row_idx integer not null,
 part_idx integer not null,
 response text not null,
 correct boolean not null,
 points integer not null check(points in (0,2)),
 created_at timestamptz not null default now(),
 primary key(run_id,seq)
);
create table if not exists private.phonics_mastery_v1 (
 student_id uuid not null references public.profiles(id) on delete cascade,
 realm text not null references private.phonics_courses_v1(realm),
 objective text not null,
 first_run uuid not null references private.phonics_runs_v1(id) on delete cascade,
 learned_at timestamptz not null default now(),
 primary key(student_id,realm,objective)
);
alter table private.phonics_courses_v1 enable row level security;
alter table private.phonics_runs_v1 enable row level security;
alter table private.phonics_events_v1 enable row level security;
alter table private.phonics_mastery_v1 enable row level security;
revoke all on private.phonics_courses_v1,private.phonics_runs_v1,private.phonics_events_v1,private.phonics_mastery_v1 from public,anon,authenticated;

-- Versioned independent catalogue for each objective. New worlds are
-- registered in this catalogue, not a new reward table or RPC.
with family(family,glyph,example,words,pictures,ordinal) as (values
 ('igh','igh','light',array['night','light','right','bright','high','fight'],array['night','light'],0),
 ('ie','ie','pie',array['pie','tie','lie','die'],array['pie','tie'],1),
 ('ue','ue','blue',array['blue','glue','clue','true'],array['blue','glue'],2),
 ('ew','ew','chew',array['new','chew','flew','stew'],array['chew','stew'],3),
 ('ooShort','oo','book',array['book','look','cook','foot','good','wood'],array['book','foot','wood'],4),
 ('ooLong','oo','moon',array['moon','soon','food','room','pool','spoon'],array['moon','pool','spoon'],5)
)
insert into private.phonics_courses_v1(realm,revision,title,slots)
select 'lost-isles',1,'Phonics Genius · Lost Isles',
 jsonb_agg(jsonb_build_object('f',family,'glyph',glyph,'stage',stage,
 'kind',case stage when 0 then case when family like 'oo%' then 'whole' else 'glyph' end when 1 then 'glyph' when 3 then 'segments' else 'whole' end,
 'words',to_jsonb(case stage when 0 then array[example] when 4 then pictures else words end))
 order by stage,ordinal)
 from family cross join generate_series(0,4) stage
on conflict(realm) do nothing;

create or replace function private.phonics_game_v1(
 p_action text,p_realm text default null,p_run uuid default null,p_events jsonb default null,p_restart boolean default false
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); p_role text; p_name text;
 cfg private.phonics_courses_v1%rowtype; r private.phonics_runs_v1%rowtype;
 rec private.phonics_events_v1%rowtype; slot jsonb; task jsonb; ev jsonb; course jsonb:='[]'::jsonb;
 chosen text; glyph text; family text; phase integer; kind text; at_pos integer; parts jsonb; pre text; suf text;
 a text; expected text; objective text; answer_ok boolean; pts integer; gained integer:=0; best integer; pct numeric;
 event_seq integer; e_row integer; e_part integer; stages jsonb; account jsonb; last_id uuid;
begin
 if u is null then raise exception 'Sign in first' using errcode='42501'; end if;
 select role,name into p_role,p_name from public.profiles where id=u and approved is true
   and role in ('student','teacher','admin','agents');
 if not found then raise exception 'Approved Willena account required' using errcode='42501'; end if;
 account:=jsonb_build_object('id',u,'role',p_role,'name',coalesce(p_name,'Player'),'reward_eligible',p_role='student');

 if p_action='status' then
  return jsonb_build_object('success',true,'account',account,'realms',coalesce((
   select jsonb_object_agg(k.realm,jsonb_build_object('row',k.best_row,'done',k.done,'stars',k.best_stars,'total',k.total,'stages',k.stages))
   from (select x.realm,max(x.row_idx) best_row,bool_or(x.status='complete') done,
     max(x.stars) best_stars,max(jsonb_array_length(x.course)) total,
     (select coalesce(jsonb_agg(s order by s),'[]'::jsonb) from generate_series(1,5) s
       where exists(select 1 from private.phonics_runs_v1 a where a.student_id=u and a.realm=x.realm
        and a.row_idx>= (select count(*) from jsonb_array_elements(a.course) cs where (cs->>'stage')::int<s))) stages
    from private.phonics_runs_v1 x where x.student_id=u group by x.realm) k
  ),'{}'::jsonb));
 end if;

 if p_role<>'student' then raise exception 'Student account required for rewards' using errcode='42501'; end if;
 if p_action not in ('start','sync') or p_action is null then raise exception 'Invalid action'; end if;
 select * into cfg from private.phonics_courses_v1 where realm=p_realm;
 if not found then raise exception 'Unknown phonics adventure'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phonics:'||u::text||':'||p_realm,0));

 if p_action='start' then
  select * into r from private.phonics_runs_v1 where student_id=u and realm=p_realm order by (status='active') desc,started_at desc,id desc limit 1;
  if found then
   last_id:=r.id;
   if coalesce(p_restart,false) and p_run=r.id then
    if r.status='active' then
      update private.phonics_runs_v1 set status='abandoned',ended_at=now() where id=r.id;
      update public.progress_sessions set ended_at=now(),summary=coalesce(summary,'{}'::jsonb)||jsonb_build_object('completed',false,'abandoned',true) where session_id=r.id::text and user_id=u;
    end if;
    r.id:=null;
   end if;
  end if;
  if r.id is null then
   for slot in select value from jsonb_array_elements(cfg.slots) loop
    family:=slot->>'f';glyph:=slot->>'glyph';phase:=(slot->>'stage')::int;kind:=slot->>'kind';
    select t.word into chosen from jsonb_array_elements_text(slot->'words') t(word)
     order by (exists(select 1 from jsonb_array_elements(course) p where p->>'f'=family and p->>'word'=t.word)),random() limit 1;
    if chosen is null then raise exception 'Empty phonics catalogue slot'; end if;
    if kind='whole' then parts:=jsonb_build_array(chosen);
    elsif kind='glyph' then parts:=jsonb_build_array(glyph);
    elsif kind='segments' then
     at_pos:=strpos(chosen,glyph);if at_pos=0 then raise exception 'Invalid grapheme in catalogue';end if;
     pre:=substr(chosen,1,at_pos-1);suf:=substr(chosen,at_pos+length(glyph));
     parts:= (case when pre='' then '[]'::jsonb else jsonb_build_array(pre) end)||jsonb_build_array(glyph)||(case when suf='' then '[]'::jsonb else jsonb_build_array(suf) end);
    else raise exception 'Unknown phonics question kind';end if;
    course:=course||jsonb_build_array(jsonb_build_object('f',family,'word',chosen,'stage',phase,'expected',parts));
   end loop;
   insert into private.phonics_runs_v1(student_id,realm,revision,title,course) values(u,cfg.realm,cfg.revision,cfg.title,course) returning * into r;
   insert into public.progress_sessions(session_id,user_id,mode,list_name,list_size,started_at,summary)
    values(r.id::text,u,'phonics_genius',r.title,jsonb_array_length(r.course),r.started_at,
      jsonb_build_object('completed',false,'source','phonics_genius','realm',r.realm,'revision',r.revision,'session_source','student','server_calculated',true,'stars',0,'points_earned',0));
  end if;
 else
  if p_run is null or jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events)>100 then raise exception 'Invalid phonics answer batch'; end if;
  select * into r from private.phonics_runs_v1 where id=p_run and student_id=u and realm=p_realm for update;
  if not found then raise exception 'Run does not belong to this account' using errcode='42501'; end if;
  for ev in select value from jsonb_array_elements(p_events) loop
   if jsonb_typeof(ev) is distinct from 'object' or coalesce(ev->>'seq','') !~ '^[0-9]{1,8}$' or coalesce(ev->>'row','') !~ '^[0-9]{1,5}$' or coalesce(ev->>'part','') !~ '^[0-9]{1,3}$' or coalesce(ev->>'value','') !~ '^[a-z]{1,16}$' then raise exception 'Bad phonics answer'; end if;
   event_seq:=(ev->>'seq')::int;e_row:=(ev->>'row')::int;e_part:=(ev->>'part')::int;a:=ev->>'value';
   if event_seq<r.next_seq then
    select * into rec from private.phonics_events_v1 where run_id=r.id and phonics_events_v1.seq=event_seq;
    if not found or rec.row_idx<>e_row or rec.part_idx<>e_part or rec.response<>a then raise exception 'Conflicting phonics answer sequence'; end if;
    continue;
   end if;
   if r.status<>'active' or event_seq<>r.next_seq or e_row<>r.row_idx or e_part<>r.part_idx then raise exception 'Phonics progress is out of order'; end if;
   task:=r.course->r.row_idx;expected:=task->'expected'->>r.part_idx;
   if expected is null then raise exception 'Phonics question unavailable'; end if;
   answer_ok:=a=expected;pts:=0;
   if answer_ok then
    r.correct_count:=r.correct_count+1;
    -- Award this real learning objective only once. New randomly selected
    -- words remain rewardable; a refresh or repeated task cannot farm points.
    objective:=(task->>'stage')||':'||(task->>'f')||':'||(task->>'word')||':'||r.part_idx;
    insert into private.phonics_mastery_v1(student_id,realm,objective,first_run) values(u,r.realm,objective,r.id) on conflict do nothing;
    if found then pts:=2;end if;
    r.points:=r.points+pts;gained:=gained+pts;
    r.part_idx:=r.part_idx+1;
    if r.part_idx>=jsonb_array_length(task->'expected') then r.row_idx:=r.row_idx+1;r.part_idx:=0;end if;
   else r.wrong_count:=r.wrong_count+1;
   end if;
   insert into private.phonics_events_v1(run_id,seq,row_idx,part_idx,response,correct,points) values(r.id,event_seq,e_row,e_part,a,answer_ok,pts);
   insert into public.progress_attempts(user_id,session_id,mode,word,is_correct,answer,correct_answer,points,attempt_index,round,extra)
    values(u,r.id::text,'phonics_genius',task->>'word',answer_ok,a,expected,pts,event_seq,e_row+1,
      jsonb_build_object('source','phonics_genius','realm',r.realm,'stage',(task->>'stage')::int+1,'family',task->>'f','part',e_part,'run_id',r.id,'server_calculated',true,'session_source','student'));
   r.next_seq:=r.next_seq+1;
   if r.row_idx=jsonb_array_length(r.course) then
    r.status:='complete';r.ended_at:=now();
    pct:=100.0*r.correct_count/greatest(1,r.correct_count+r.wrong_count);
    r.stars:=case when pct=100 then 5 when pct>=90 then 4 when pct>=80 then 3 when pct>=70 then 2 else 1 end;
   end if;
  end loop;
  update private.phonics_runs_v1 set status=r.status,row_idx=r.row_idx,part_idx=r.part_idx,next_seq=r.next_seq,correct_count=r.correct_count,wrong_count=r.wrong_count,points=r.points,stars=r.stars,ended_at=r.ended_at where id=r.id;
  update public.progress_sessions set ended_at=r.ended_at,
   summary=jsonb_build_object('completed',r.status='complete','source','phonics_genius','realm',r.realm,'revision',r.revision,
     'stars',r.stars,'accuracy',r.correct_count::numeric/greatest(1,r.correct_count+r.wrong_count),'correct',r.correct_count,'mistakes',r.wrong_count,'rows_completed',r.row_idx,
     'points_earned',r.points,'session_source','student','server_calculated',true)
   where session_id=r.id::text and user_id=u;
 end if;
 select coalesce(max(x.stars),0) into best from private.phonics_runs_v1 x where x.student_id=u and x.realm=p_realm and x.status='complete';
 select coalesce(jsonb_agg(s order by s),'[]'::jsonb) into stages from generate_series(1,5) s
  where r.row_idx>=(select count(*) from jsonb_array_elements(r.course) cs where (cs->>'stage')::int<s);
 return jsonb_build_object('success',true,'account',account,'run_id',r.id,'realm',r.realm,'revision',r.revision,'status',r.status,
  'course',(select jsonb_agg(value-'expected' order by ord) from jsonb_array_elements(r.course) with ordinality q(value,ord)),
  'row',r.row_idx,'part',r.part_idx,'next_seq',r.next_seq,'correct',r.correct_count,'wrong',r.wrong_count,
  'points',r.points,'new_points',gained,'stars',r.stars,'best_stars',best,'completed_stages',stages,'total',jsonb_array_length(r.course));
end;
$$;
revoke all on function private.phonics_game_v1(text,text,uuid,jsonb,boolean) from public,anon,authenticated;
grant execute on function private.phonics_game_v1(text,text,uuid,jsonb,boolean) to authenticated;
create or replace function public.phonics_game_v1(
 p_action text,p_realm text default null,p_run uuid default null,p_events jsonb default null,p_restart boolean default false
) returns jsonb language sql security invoker set search_path='' as $$
 select private.phonics_game_v1(p_action,p_realm,p_run,p_events,p_restart)
$$;
revoke all on function public.phonics_game_v1(text,text,uuid,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.phonics_game_v1(text,text,uuid,jsonb,boolean) to authenticated;
