CREATE OR REPLACE FUNCTION private.phonics_jelly_eligible_v1(p_student uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO ''
AS $$
 SELECT EXISTS (
 SELECT 1 FROM public.profiles p
 WHERE p.id=p_student AND p.role='student' AND p.approved IS TRUE AND NOT coalesce(p.is_ghost,false)
 AND lower(btrim(coalesce(p.class,''))) NOT IN ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 AND (p.username IS NULL OR length(btrim(p.username))>1)
 AND lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
 AND NOT EXISTS (
 SELECT 1 FROM public.class_enrollments ce JOIN public.classes c ON c.id=ce.class_id
 WHERE ce.student_id=p.id AND ce.status='active' AND c.status='active'
 AND (lower(btrim(c.name)) IN ('test','test class','load test','qa','qa test','demo','sandbox','playtest') OR lower(btrim(coalesce(c.display_name,''))) IN ('test','test class','load test','qa','qa test','demo','sandbox','playtest') OR lower(btrim(coalesce(c.legacy_class_name,''))) IN ('test','test class','load test','qa','qa test','demo','sandbox','playtest'))
 )
 );
$$;
REVOKE ALL ON FUNCTION private.phonics_jelly_eligible_v1(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.phonics_jelly_award_v1(p_student uuid,p_realm text,p_run uuid)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path TO ''
AS $$
DECLARE finished timestamptz; previous timestamptz; stage_count int; completed int; awarded int; event_key_text text; prefix text:='phonics-genius:'||p_realm||':';
BEGIN
 IF NOT private.phonics_jelly_eligible_v1(p_student) THEN RETURN 0; END IF;
 -- The stage RPC already serializes a student's runs. Keep the same lock
 -- here too; no second scoring system or client-defined completion.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phonics-v2:'||p_student::text,0));
 SELECT r.finished_at INTO finished FROM private.phonics_stage_runs_v2 r 
 JOIN private.phonics_stage_catalogue_v2 c ON c.realm=r.realm AND c.stage=r.stage
 WHERE r.id=p_run AND r.student_id=p_student AND r.realm=p_realm;
 IF finished IS NULL THEN RETURN 0; END IF;
 SELECT max(e.earned_at) INTO previous FROM public.jelly_energy_events e 
 WHERE e.student_id=p_student AND e.source='phonics_genius' AND left(e.event_key,length(prefix))=prefix;
 IF previous IS NOT NULL AND finished<=previous THEN RETURN 0; END IF;
 SELECT count(*) INTO stage_count FROM private.phonics_stage_catalogue_v2 WHERE realm=p_realm;
 SELECT count(distinct r.stage) INTO completed FROM private.phonics_stage_runs_v2 r 
 JOIN private.phonics_stage_catalogue_v2 c ON c.realm=r.realm AND c.stage=r.stage
 WHERE r.student_id=p_student AND r.realm=p_realm AND r.finished_at IS NOT NULL
 AND r.finished_at<=finished AND (previous IS NULL OR r.finished_at>previous);
 IF stage_count<1 OR completed<>stage_count THEN RETURN 0; END IF;
 awarded:=CASE WHEN previous IS NULL THEN 25 ELSE 5 END;
 event_key_text:=prefix||CASE WHEN previous IS NULL THEN 'first' ELSE 'replay:'||p_run::text END;
 INSERT INTO public.jelly_energy_events(student_id,event_key,source,points,earned_at,verified_gold)
 VALUES(p_student,event_key_text,'phonics_genius',awarded,finished,false)
 ON CONFLICT(student_id,event_key) DO NOTHING;
 IF FOUND THEN RETURN awarded; END IF;
 RETURN 0;
END;
$$;
REVOKE ALL ON FUNCTION private.phonics_jelly_award_v1(uuid,text,uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.phonics_stage_game_v2(p_action text, p_realm text DEFAULT NULL::text, p_stage integer DEFAULT NULL::integer, p_run uuid DEFAULT NULL::uuid, p_events jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); p_role text;p_name text; account jsonb; cfg jsonb; slots jsonb;
 r private.phonics_stage_runs_v2%rowtype; ev jsonb; existing jsonb; k text; answer text; expected text; expected_parts jsonb;
 grade boolean; pts int; gained int:=0; event_seq int; erow int; epart int; kind text; objective text; total int;
 journey jsonb; maxstage int; donecount int; best int; newstars int:=0; currstars int:=0; pct numeric; group_rule jsonb;
 group_n int; actual_n int; is_demo boolean; realm_done boolean; stars_before int:=0; fresh_finish boolean:=false; jelly int:=0;
begin
 select role,name into p_role,p_name from public.profiles where id=u and approved is true and role in ('student','teacher','admin','agents');
 if not found then raise exception 'Approved Willena account required' using errcode='42501';end if;
 account:=jsonb_build_object('id',u,'role',p_role,'name',coalesce(p_name,'Player'),'reward_eligible',p_role='student');
 if p_action='status' then
  return jsonb_build_object('success',true,'account',account,'realms',coalesce((select jsonb_object_agg(realm,jsonb_build_object('best_stars',stars,'stages',stages,'done',done)) from (select a.realm,coalesce(b.stars,0) stars,jsonb_agg(distinct a.stage) stages,count(distinct a.stage)=(select count(*) from private.phonics_stage_catalogue_v2 c where c.realm=a.realm) done from private.phonics_stage_runs_v2 a left join private.phonics_stage_best_v2 b on b.student_id=u and b.realm=a.realm where a.student_id=u and a.finished_at is not null group by a.realm,b.stars) x),'{}'::jsonb));
 end if;
 if p_role<>'student' then raise exception 'Student account required for rewards' using errcode='42501';end if;
 if p_action is distinct from 'sync' or p_run is null or jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events) not between 1 and 100 then raise exception 'Invalid reward batch';end if;
 select rules into cfg from private.phonics_stage_catalogue_v2 where realm=p_realm and stage=p_stage;
 if not found then raise exception 'Unknown adventure stage';end if;
 slots:=cfg->'slots';total:=jsonb_array_length(slots);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phonics-v2:'||u::text,0));
 select * into r from private.phonics_stage_runs_v2 where id=p_run for update;
 if found then
  if r.student_id<>u or r.realm<>p_realm or r.stage<>p_stage then raise exception 'Run belongs to a different account or adventure' using errcode='42501';end if;
 else
  journey:=private.phonics_journey_v1(array[]::text[]);
  -- Preserve old, already-saved navigation. Require the previous realm and stage.
  if exists(select 1 from unnest(array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','tombs','echo-long','whisper','windcliff','alien','echo-review','lost-isles','roaring','dunes','sky']) with ordinality a(realm,ord)
   where a.ord < (select ord from unnest(array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','tombs','echo-long','whisper','windcliff','alien','echo-review','lost-isles','roaring','dunes','sky']) with ordinality q(realm,ord) where q.realm=p_realm)
   and not (journey->'worlds' ? a.realm)) then raise exception 'Earlier adventure not finished' using errcode='42501';end if;
  if p_stage>1 and not (journey->'stages' ? (p_realm||':'||(p_stage-1))) then raise exception 'Earlier stage not finished' using errcode='42501';end if;
  insert into private.phonics_stage_runs_v2(id,student_id,realm,stage) values(p_run,u,p_realm,p_stage) returning * into r;
  insert into public.progress_sessions(session_id,user_id,mode,list_name,list_size,started_at,summary) values(r.id::text,u,'phonics_genius',p_realm,total,r.started_at,jsonb_build_object('completed',false,'source','phonics_genius','realm',p_realm,'stage',p_stage,'server_calculated',true,'session_source','student','stars',0,'points_earned',0));
 end if;
 for ev in select value from jsonb_array_elements(p_events) loop
  if jsonb_typeof(ev) is distinct from 'object' or coalesce(ev->>'seq','') !~ '^[0-9]{1,8}$' then raise exception 'Malformed reward event';end if;
  event_seq:=(ev->>'seq')::int;
  if event_seq<r.next_seq then
   select e.event into existing from private.phonics_stage_events_v2 e where e.run_id=r.id and e.seq=event_seq;
   if not found or existing is distinct from ev then raise exception 'Conflicting duplicate event';end if;
   continue;
  end if;
  if event_seq<>r.next_seq or r.finished_at is not null then raise exception 'Reward sequence is out of order';end if;
  kind:=ev->>'kind';grade:=null;pts:=0;
  if kind='answer' then
   if coalesce(ev->>'row','') !~ '^[0-9]{1,4}$' or coalesce(ev->>'part','') !~ '^[0-9]{1,3}$' or coalesce(ev->>'key','') !~ '^[a-z0-9_]{1,24}$' or coalesce(ev->>'response','') !~ '^[a-z_]{1,24}$' then raise exception 'Malformed answer';end if;
   erow:=(ev->>'row')::int;epart:=(ev->>'part')::int;k:=ev->>'key';answer:=ev->>'response';
   if erow<>r.row_idx or epart<>r.part_idx then raise exception 'Answer is out of order';end if;
   expected_parts:=slots->erow->k;
   if expected_parts is null or (r.task_key is not null and r.task_key<>k) then raise exception 'Unknown or changed learning objective';end if;
   if coalesce((cfg->>'unique')::boolean,false) and exists(select 1 from private.phonics_stage_events_v2 e where e.run_id=r.id and e.ok and e.event->>'key'=k and (e.event->>'row')::int<erow) then raise exception 'Repeated word in this stage';end if;
   expected:=expected_parts->>epart;
   if expected is null then raise exception 'Unknown learning part';end if;
   r.task_key:=k;grade:=answer=expected;is_demo:=coalesce((ev->>'demo')::boolean,false);
   if is_demo and not (p_realm='bridge' and p_stage=1 and erow=0 and epart=0 and grade and event_seq=0) then raise exception 'Invalid tutorial demonstration';end if;
   if grade then
    if not is_demo then
     r.correct_count:=r.correct_count+1;
     objective:=p_stage||':'||erow::text||':'||k||':'||epart;
     -- Random words keep a stable semantic key even if they occur in a different slot.
     if p_realm in ('frozen','tombs','alien','roaring','dunes','lost-isles','sky') or p_realm like 'short-%' and p_stage=4 or p_realm in ('short-e','short-o') and p_stage=5 then objective:=p_stage||':'||k||':'||epart;end if;
     insert into private.phonics_stage_mastery_v2(student_id,realm,objective,first_run) values(u,p_realm,objective,r.id) on conflict do nothing;
     if found then pts:=2;end if;
    end if;
    r.part_idx:=r.part_idx+1;
    if r.part_idx>=jsonb_array_length(expected_parts) then r.row_idx:=r.row_idx+1;r.part_idx:=0;r.task_key:=null;end if;
   else r.wrong_count:=r.wrong_count+1;end if;
   r.points:=r.points+pts;gained:=gained+pts;
   if not is_demo then insert into public.progress_attempts(user_id,session_id,mode,word,is_correct,answer,correct_answer,points,attempt_index,round,extra)
   values(u,r.id::text,'phonics_genius',case when k~'^[0-9]+$' then expected else k end,grade,answer,expected,pts,event_seq,erow+1,jsonb_build_object('source','phonics_genius','realm',p_realm,'stage',p_stage,'part',epart,'server_calculated',true,'session_source','student'));end if;
  elsif kind='finish' then
   if r.row_idx<>total or r.part_idx<>0 then raise exception 'All learning objectives must be answered before finishing';end if;
   if cfg ? 'groups' then
    for group_rule in select value from jsonb_array_elements(cfg->'groups') loop
     select count(distinct (e.event->>'row')) into actual_n from private.phonics_stage_events_v2 e where e.run_id=r.id and e.ok and group_rule ? (e.event->>'key');
     group_n:=coalesce((cfg->>'group_count')::int,(cfg->>'group_count_min')::int);
     if (cfg ? 'group_count' and actual_n<>group_n) or actual_n<group_n then raise exception 'Learning word balance incomplete';end if;
    end loop;
   end if;
   r.finished_at:=clock_timestamp();fresh_finish:=true;
   insert into private.phonics_journey_progress_v1(student_id,realm,stage) values(u,p_realm,p_stage) on conflict do nothing;
  else raise exception 'Unknown reward event';end if;
  insert into private.phonics_stage_events_v2(run_id,seq,event,ok,points) values(r.id,event_seq,ev,grade,pts);
  r.next_seq:=r.next_seq+1;
 end loop;
 update private.phonics_stage_runs_v2 set row_idx=r.row_idx,part_idx=r.part_idx,task_key=r.task_key,next_seq=r.next_seq,correct_count=r.correct_count,wrong_count=r.wrong_count,points=r.points,finished_at=r.finished_at where id=r.id;
 if fresh_finish then
  jelly:=private.phonics_jelly_award_v1(u,p_realm,r.id);
 elsif r.finished_at is not null then
  select coalesce((summary->>'jelly_awarded')::int,0) into jelly from public.progress_sessions where session_id=r.id::text and user_id=u;
  jelly:=coalesce(jelly,0);
 end if;
 select count(*) into maxstage from private.phonics_stage_catalogue_v2 where realm=p_realm;
 select count(distinct stage) into donecount from private.phonics_stage_runs_v2 where student_id=u and realm=p_realm and finished_at is not null;
 realm_done:=donecount=maxstage;
 select coalesce(stars,0) into stars_before from private.phonics_stage_best_v2 where student_id=u and realm=p_realm;
 stars_before:=coalesce(stars_before,0);
 if realm_done and r.finished_at is not null then
  -- Best actually completed stage results; weighted by real answer counts.
  select 100.0*sum(correct_count)/greatest(1,sum(correct_count+wrong_count)) into pct from (select distinct on (stage) stage,correct_count,wrong_count from private.phonics_stage_runs_v2 where student_id=u and realm=p_realm and finished_at is not null order by stage,correct_count::numeric/greatest(1,correct_count+wrong_count) desc,correct_count desc) a;
  currstars:=case when pct=100 then 5 when pct>=90 then 4 when pct>=80 then 3 when pct>=70 then 2 else 1 end;
  newstars:=greatest(0,currstars-stars_before);
  insert into private.phonics_stage_best_v2(student_id,realm,stars) values(u,p_realm,currstars) on conflict(student_id,realm) do update set stars=greatest(private.phonics_stage_best_v2.stars,excluded.stars);
 end if;
 update public.progress_sessions set ended_at=r.finished_at,summary=coalesce(summary,'{}'::jsonb)||jsonb_build_object('completed',r.finished_at is not null,'correct',r.correct_count,'mistakes',r.wrong_count,'accuracy',r.correct_count::numeric/greatest(1,r.correct_count+r.wrong_count),'points_earned',r.points,'rows_completed',r.row_idx,'best_realm_stars',greatest(currstars,stars_before),'jelly_awarded',jelly,'stars',case when r.finished_at is not null and realm_done then greatest(currstars,stars_before) else coalesce((summary->>'stars')::int,0) end)
 where session_id=r.id::text and user_id=u;
 return jsonb_build_object('success',true,'account',account,'run_id',r.id,'realm',p_realm,'stage',p_stage,'status',case when r.finished_at is null then 'active' else 'complete' end,'row',r.row_idx,'part',r.part_idx,'next_seq',r.next_seq,'correct',r.correct_count,'wrong',r.wrong_count,'points',r.points,'new_points',gained,'stars',greatest(currstars,stars_before),'new_stars',newstars,'jelly',jelly,'realm_done',realm_done,'completed_stages',coalesce((select jsonb_agg(distinct stage) from private.phonics_stage_runs_v2 where student_id=u and realm=p_realm and finished_at is not null),'[]'::jsonb),'total',total);
end;
$function$;

-- Backfill exactly one first completion per real eligible learner/realm.
-- Use only complete authoritative catalogue stages, never navigation-only
-- checkpoints, never unfinished sessions, and never synthetic/test accounts.
WITH first_stages AS (
 SELECT r.student_id,r.realm,r.stage,min(r.finished_at) AS first_finish
 FROM private.phonics_stage_runs_v2 r
 JOIN private.phonics_stage_catalogue_v2 c ON c.realm=r.realm AND c.stage=r.stage
 WHERE r.finished_at IS NOT NULL AND private.phonics_jelly_eligible_v1(r.student_id)
 GROUP BY r.student_id,r.realm,r.stage
), first_realms AS (
 SELECT s.student_id,s.realm,max(s.first_finish) AS first_finish
 FROM first_stages s GROUP BY s.student_id,s.realm
 HAVING count(*)=(SELECT count(*) FROM private.phonics_stage_catalogue_v2 c WHERE c.realm=s.realm)
)
INSERT INTO public.jelly_energy_events(student_id,event_key,source,points,earned_at,verified_gold)
SELECT student_id,'phonics-genius:'||realm||':first','phonics_genius',25,first_finish,false
FROM first_realms
ON CONFLICT(student_id,event_key) DO NOTHING;

