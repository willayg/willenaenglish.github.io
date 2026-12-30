-- Add two new word-hunt realms after the existing ordered curriculum.
-- Existing run IDs, scores, stage catalogues and authorisation remain intact.
insert into private.phonics_stage_catalogue_v2(realm,stage,rules) values
('roaring',1,'{"slots":[{"car":["c","a","r"],"star":["s","t","a","r"],"jar":["j","a","r"]},{"farm":["f","a","r","m"],"cart":["c","a","r","t"],"park":["p","a","r","k"]},{"fork":["f","o","r","k"],"corn":["c","o","r","n"],"horn":["h","o","r","n"]},{"horse":["h","o","r","s","e"],"storm":["s","t","o","r","m"],"short":["s","h","o","r","t"]},{"bird":["b","i","r","d"],"girl":["g","i","r","l"],"shirt":["s","h","i","r","t"]},{"hurt":["h","u","r","t"],"turn":["t","u","r","n"],"fern":["f","e","r","n"]},{"hair":["h","a","i","r"],"chair":["c","h","a","i","r"],"fair":["f","a","i","r"],"pair":["p","a","i","r"]},{"near":["n","e","a","r"],"ear":["e","a","r"],"hear":["h","e","a","r"],"deer":["d","e","e","r"],"clear":["c","l","e","a","r"],"cheer":["c","h","e","e","r"]},{"bear":["b","e","a","r"],"pear":["p","e","a","r"]},{"teacher":["t","e","a","c","h","e","r"],"sister":["s","i","s","t","e","r"],"brother":["b","r","o","t","h","e","r"],"farmer":["f","a","r","m","e","r"],"baker":["b","a","k","e","r"],"painter":["p","a","i","n","t","e","r"]}],"unique":true}'::jsonb),
('dunes',1,'{"slots":[{"saw":["s","a","w"],"paw":["p","a","w"],"jaw":["j","a","w"]},{"draw":["d","r","a","w"],"claw":["c","l","a","w"],"straw":["s","t","r","a","w"]},{"cause":["c","a","u","s","e"],"launch":["l","a","u","n","c","h"],"autumn":["a","u","t","u","m","n"]},{"coin":["c","o","i","n"],"boil":["b","o","i","l"],"soil":["s","o","i","l"],"oil":["o","i","l"]},{"boy":["b","o","y"],"toy":["t","o","y"],"joy":["j","o","y"]},{"out":["o","u","t"],"shout":["s","h","o","u","t"],"cloud":["c","l","o","u","d"]},{"cow":["c","o","w"],"owl":["o","w","l"],"town":["t","o","w","n"],"now":["n","o","w"]},{"house":["h","o","u","s","e"],"mouse":["m","o","u","s","e"],"round":["r","o","u","n","d"],"sound":["s","o","u","n","d"]},{"brown":["b","r","o","w","n"],"crown":["c","r","o","w","n"],"flower":["f","l","o","w","e","r"]},{"point":["p","o","i","n","t"],"enjoy":["e","n","j","o","y"]}],"unique":true}'::jsonb)
on conflict (realm,stage) do nothing;

CREATE OR REPLACE FUNCTION private.phonics_genius_teacher_stats_v1(p_days integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cutoff timestamptz; payload jsonb;
begin
 if auth.uid() is null or not private.current_user_is_willena_staff() or coalesce(private.willena_staff_level_v1('genius_analytics'),0)<1 then
  raise exception 'Teacher analytics access required' using errcode='42501';
 end if;
 if p_days is null or p_days not in (0,1,7,30) then raise exception 'Invalid period' using errcode='22023'; end if;
 cutoff := case when p_days=0 then '-infinity'::timestamptz else (((now() at time zone 'Asia/Seoul')::date - (p_days-1))::timestamp at time zone 'Asia/Seoul') end;
 with course as (
  select realm,ord::int,case when realm='lost-isles' then 5 else (select count(*)::int from private.phonics_stage_catalogue_v2 c where c.realm=o.realm) end total
  from unnest(array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','lost-isles','tombs','echo-long','whisper','windcliff','alien','echo-review','roaring','dunes']) with ordinality o(realm,ord)
 ), roster as (
  select p.id,coalesce(nullif(btrim(p.english_name),''),nullif(btrim(p.name),''),'Student') name,
         coalesce(e.class_name,nullif(btrim(p.class),''),'Unassigned') class_name
  from public.profiles p
  left join lateral (
   select coalesce(nullif(btrim(c.display_name),''),c.name) class_name
   from public.class_enrollments ce join public.classes c on c.id=ce.class_id
   where ce.student_id=p.id and ce.status='active' and c.status='active'
   order by (lower(btrim(c.name))='family') desc,ce.started_at desc nulls last,ce.id limit 1
  ) e on true
  where p.role='student' and p.approved and not coalesce(p.is_ghost,false)
   and private.can_view_family_class(coalesce(p.class,''))
   and private.can_view_family_class(coalesce(e.class_name,''))
   and lower(btrim(coalesce(e.class_name,p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
   and (p.username is null or length(btrim(p.username))>1)
   and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
 ), runs as (
  select r.student_id,r.realm,r.stage::int stage,0::int legacy_stages,r.started_at,r.finished_at,
   greatest(r.started_at,r.finished_at,e.last_at) last_at,
   r.points all_points,
   coalesce(e.points,0)+case when r.correct_count+r.wrong_count=0 and r.points>0 and r.finished_at>=cutoff then r.points else 0 end period_points,
   coalesce(e.correct,0) correct,coalesce(e.wrong,0) wrong,
   (r.correct_count+r.wrong_count=0 and r.points>0 and r.finished_at is not null) manual_credit
  from private.phonics_stage_runs_v2 r join roster p on p.id=r.student_id join course c on c.realm=r.realm
  left join lateral (
   select max(x.created_at) last_at,
    sum(x.points) filter(where x.created_at>=cutoff)::int points,
    count(*) filter(where x.created_at>=cutoff and x.ok)::int correct,
    count(*) filter(where x.created_at>=cutoff and not x.ok)::int wrong
   from private.phonics_stage_events_v2 x where x.run_id=r.id and (x.event->>'demo') is distinct from 'true'
  ) e on true
  union all
  select r.student_id,r.realm,null::int,(select count(*)::int from generate_series(1,5) s where r.row_idx>=(select count(*) from jsonb_array_elements(r.course) cs where (cs->>'stage')::int<s)),r.started_at,case when r.status='complete' then r.ended_at end,
   greatest(r.started_at,r.ended_at,e.last_at),r.points,coalesce(e.points,0),coalesce(e.correct,0),coalesce(e.wrong,0),false
  from private.phonics_runs_v1 r join roster p on p.id=r.student_id join course c on c.realm=r.realm
  left join lateral (
   select max(x.created_at) last_at,sum(x.points) filter(where x.created_at>=cutoff)::int points,
    count(*) filter(where x.created_at>=cutoff and x.correct)::int correct,
    count(*) filter(where x.created_at>=cutoff and not x.correct)::int wrong
   from private.phonics_events_v1 x where x.run_id=r.id
  ) e on true
  where r.realm='lost-isles'
 ), activity as (
  select student_id,realm,max(last_at) last_at,sum(period_points) points,sum(all_points) all_points,sum(correct) correct,sum(wrong) wrong,
   count(*) filter(where last_at>=cutoff) runs,count(*) filter(where finished_at>=cutoff) clears,bool_or(manual_credit) manual_credit,
   case when realm='lost-isles' then greatest(max(legacy_stages),case when bool_or(finished_at is not null) then 5 else 0 end) else count(distinct stage) filter(where finished_at is not null)::int end run_stages
  from runs group by student_id,realm
 ), checkpoints as (
  select j.student_id,j.realm,count(distinct j.stage)::int stages,max(j.completed_at) last_at from private.phonics_journey_progress_v1 j join roster p on p.id=j.student_id
  join course c on c.realm=j.realm and j.stage between 1 and c.total group by j.student_id,j.realm
 ), best as (
  select b.student_id,b.realm,b.stars::int stars from private.phonics_stage_best_v2 b join roster p on p.id=b.student_id
  union all select student_id,realm,max(stars)::int from private.phonics_runs_v1 where realm='lost-isles' and status='complete' group by student_id,realm
 ), active_students as (
  select student_id from activity group by student_id having max(last_at)>=cutoff
  union select student_id from checkpoints group by student_id having max(last_at)>=cutoff
 ), details as (
  select p.id,p.name,p.class_name,c.realm,c.ord,c.total,least(c.total,greatest(coalesce(j.stages,0),coalesce(a.run_stages,0))) stages,
    coalesce(b.stars,0) stars,coalesce(a.points,0) points,coalesce(a.all_points,0) all_points,coalesce(a.correct,0) correct,coalesce(a.wrong,0) wrong,
    coalesce(a.runs,0) runs,coalesce(a.clears,0) clears,coalesce(a.manual_credit,false) manual_credit,greatest(j.last_at,a.last_at) last_at
  from roster p join active_students s on s.student_id=p.id cross join course c
  left join activity a on a.student_id=p.id and a.realm=c.realm
  left join checkpoints j on j.student_id=p.id and j.realm=c.realm
  left join best b on b.student_id=p.id and b.realm=c.realm
 ), by_student as (
  select id,name,class_name,max(last_at) last_at,
   jsonb_agg(jsonb_build_object('realm',realm,'stages',stages,'total',total,'stars',stars,'points',points,'allPoints',all_points,'correct',correct,'wrong',wrong,'runs',runs,'clears',clears,'manualCredit',manual_credit,'lastAt',last_at) order by ord) units,
   sum(points) points,sum(correct) correct,sum(wrong) wrong,sum(stars) stars,sum(stages) stages,sum(total) total,
   count(*) filter(where stages=total) completed,
   min(ord) filter(where stages<total) next_ord
  from details group by id,name,class_name
 )
 select coalesce(jsonb_agg(jsonb_build_object('name',s.name,'className',s.class_name,'lastAt',s.last_at,'units',s.units,'points',s.points,'correct',s.correct,'wrong',s.wrong,'stars',s.stars,'stages',s.stages,'total',s.total,'completed',s.completed,'nextRealm',c.realm) order by s.last_at desc,s.name,s.id),'[]'::jsonb) into payload
 from by_student s left join course c on c.ord=s.next_ord;
 return payload;
end $function$
;

CREATE OR REPLACE FUNCTION private.phonics_journey_v1(p_stages text[] DEFAULT ARRAY[]::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); p_role text;
 ordered constant text[]:=array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','lost-isles','tombs','echo-long','whisper','windcliff','alien','echo-review','roaring','dunes'];
 five constant text[]:=array['short-a','short-e','short-i','short-o','short-u','long-a','long-i','long-o','long-u','whisper','windcliff'];
 r text; n int; max_stage int; completed text[]:=array[]::text[]; checkpoints text[]:=array[]::text[];
begin
 select role into p_role from public.profiles where id=u and approved is true and role in ('student','teacher','admin','agents');
 if not found then raise exception 'Approved Willena account required' using errcode='42501'; end if;
 if coalesce(cardinality(p_stages),0)>150 then raise exception 'Too many checkpoints' using errcode='22023'; end if;
 if p_role<>'student' then return jsonb_build_object('success',true,'account',jsonb_build_object('id',u),'worlds',completed,'stages',checkpoints); end if;
 perform pg_advisory_xact_lock(hashtextextended('phonics-journey-v1:'||u::text,0));
 -- Accept only a contiguous ordered prefix. Existing completed school runs
 -- determine the Lost Isles checkpoint, which cannot be forged via this RPC.
 <<course>>
 foreach r in array ordered loop
  if r='lost-isles' then
   if exists(select 1 from private.phonics_runs_v1 where student_id=u and realm=r and status='complete') then
    completed:=array_append(completed,r);
    for n in 1..5 loop checkpoints:=array_append(checkpoints,r||':'||n); end loop;
    continue;
   else exit course; end if;
  end if;
  max_stage:=case when r=any(five) then 5 when r in ('echo-long','echo-review') then 4 else 1 end;
  for n in 1..max_stage loop
   if not exists(select 1 from private.phonics_journey_progress_v1 where student_id=u and realm=r and stage=n) then
    -- Legacy checkpoints already stored are preserved. New completions are
    -- inserted only by validated stage rewards or the existing Lost Isles run.
    exit course;
   end if;
   checkpoints:=array_append(checkpoints,r||':'||n);
  end loop;
  completed:=array_append(completed,r);
 end loop course;
 return jsonb_build_object('success',true,'account',jsonb_build_object('id',u),'worlds',completed,'stages',checkpoints);
end;
$function$
;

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
 group_n int; actual_n int; is_demo boolean; realm_done boolean; stars_before int:=0;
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
  if exists(select 1 from unnest(array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','lost-isles','tombs','echo-long','whisper','windcliff','alien','echo-review','roaring','dunes']) with ordinality a(realm,ord)
   where a.ord < (select ord from unnest(array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','lost-isles','tombs','echo-long','whisper','windcliff','alien','echo-review','roaring','dunes']) with ordinality q(realm,ord) where q.realm=p_realm)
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
     if p_realm in ('frozen','tombs','alien','roaring','dunes') or p_realm like 'short-%' and p_stage=4 or p_realm in ('short-e','short-o') and p_stage=5 then objective:=p_stage||':'||k||':'||epart;end if;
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
   r.finished_at:=now();
   insert into private.phonics_journey_progress_v1(student_id,realm,stage) values(u,p_realm,p_stage) on conflict do nothing;
  else raise exception 'Unknown reward event';end if;
  insert into private.phonics_stage_events_v2(run_id,seq,event,ok,points) values(r.id,event_seq,ev,grade,pts);
  r.next_seq:=r.next_seq+1;
 end loop;
 update private.phonics_stage_runs_v2 set row_idx=r.row_idx,part_idx=r.part_idx,task_key=r.task_key,next_seq=r.next_seq,correct_count=r.correct_count,wrong_count=r.wrong_count,points=r.points,finished_at=r.finished_at where id=r.id;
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
 update public.progress_sessions set ended_at=r.finished_at,summary=coalesce(summary,'{}'::jsonb)||jsonb_build_object('completed',r.finished_at is not null,'correct',r.correct_count,'mistakes',r.wrong_count,'accuracy',r.correct_count::numeric/greatest(1,r.correct_count+r.wrong_count),'points_earned',r.points,'rows_completed',r.row_idx,'best_realm_stars',greatest(currstars,stars_before),'stars',case when r.finished_at is not null and realm_done then greatest(currstars,stars_before) else coalesce((summary->>'stars')::int,0) end)
 where session_id=r.id::text and user_id=u;
 return jsonb_build_object('success',true,'account',account,'run_id',r.id,'realm',p_realm,'stage',p_stage,'status',case when r.finished_at is null then 'active' else 'complete' end,'row',r.row_idx,'part',r.part_idx,'next_seq',r.next_seq,'correct',r.correct_count,'wrong',r.wrong_count,'points',r.points,'new_points',gained,'stars',greatest(currstars,stars_before),'new_stars',newstars,'realm_done',realm_done,'completed_stages',coalesce((select jsonb_agg(distinct stage) from private.phonics_stage_runs_v2 where student_id=u and realm=p_realm and finished_at is not null),'[]'::jsonb),'total',total);
end;
$function$
;
