-- Lost Isles moves to the shared platform word hunt; only the focus spelling is grouped.
-- Existing student records are preserved. Confirm no old-school run started
-- while the previous build remained live before switching the immutable catalogue.
lock table private.phonics_runs_v1 in share row exclusive mode;
lock table private.phonics_stage_runs_v2 in share row exclusive mode;
do $guard$ begin
 if exists(select 1 from private.phonics_runs_v1 where realm='lost-isles') or exists(select 1 from private.phonics_stage_runs_v2 where realm in ('lost-isles','roaring','dunes')) then raise exception 'Existing runs need preservation before grouping the new phonics catalogue'; end if;
end $guard$;
insert into private.phonics_stage_catalogue_v2(realm,stage,rules) values
('lost-isles',1,'{"slots":[{"night":["n","igh","t"],"light":["l","igh","t"],"right":["r","igh","t"]},{"bright":["b","r","igh","t"],"high":["h","igh"],"fight":["f","igh","t"]},{"pie":["p","ie"],"tie":["t","ie"]},{"lie":["l","ie"],"die":["d","ie"]},{"blue":["b","l","ue"],"glue":["g","l","ue"]},{"clue":["c","l","ue"],"true":["t","r","ue"]},{"new":["n","ew"],"chew":["c","h","ew"]},{"flew":["f","l","ew"],"stew":["s","t","ew"]},{"book":["b","oo","k"],"look":["l","oo","k"],"cook":["c","oo","k"]},{"foot":["f","oo","t"],"good":["g","oo","d"],"wood":["w","oo","d"]},{"moon":["m","oo","n"],"soon":["s","oo","n"],"food":["f","oo","d"]},{"room":["r","oo","m"],"pool":["p","oo","l"],"spoon":["s","p","oo","n"]}],"unique":true}'::jsonb),
('roaring',1,'{"slots":[{"car":["c","ar"],"star":["s","t","ar"],"jar":["j","ar"]},{"farm":["f","ar","m"],"cart":["c","ar","t"],"park":["p","ar","k"]},{"fork":["f","or","k"],"corn":["c","or","n"],"horn":["h","or","n"]},{"horse":["h","or","s","e"],"storm":["s","t","or","m"],"short":["s","h","or","t"]},{"bird":["b","ir","d"],"girl":["g","ir","l"],"shirt":["s","h","ir","t"]},{"hurt":["h","ur","t"],"turn":["t","ur","n"],"fern":["f","er","n"]},{"hair":["h","air"],"chair":["c","h","air"],"fair":["f","air"],"pair":["p","air"]},{"near":["n","ear"],"ear":["ear"],"hear":["h","ear"],"deer":["d","eer"],"clear":["c","l","ear"],"cheer":["c","h","eer"]},{"bear":["b","ear"],"pear":["p","ear"]},{"teacher":["t","e","a","c","h","er"],"sister":["s","i","s","t","er"],"brother":["b","r","o","t","h","er"],"farmer":["f","a","r","m","er"],"baker":["b","a","k","er"],"painter":["p","a","i","n","t","er"]}],"unique":true}'::jsonb),
('dunes',1,'{"slots":[{"saw":["s","aw"],"paw":["p","aw"],"jaw":["j","aw"]},{"draw":["d","r","aw"],"claw":["c","l","aw"],"straw":["s","t","r","aw"]},{"cause":["c","au","s","e"],"launch":["l","au","n","c","h"],"autumn":["au","t","u","m","n"]},{"coin":["c","oi","n"],"boil":["b","oi","l"],"soil":["s","oi","l"],"oil":["oi","l"]},{"boy":["b","oy"],"toy":["t","oy"],"joy":["j","oy"]},{"out":["ou","t"],"shout":["s","h","ou","t"],"cloud":["c","l","ou","d"]},{"cow":["c","ow"],"owl":["ow","l"],"town":["t","ow","n"],"now":["n","ow"]},{"house":["h","ou","s","e"],"mouse":["m","ou","s","e"],"round":["r","ou","n","d"],"sound":["s","ou","n","d"]},{"brown":["b","r","ow","n"],"crown":["c","r","ow","n"],"flower":["f","l","ow","e","r"]},{"point":["p","oi","n","t"],"enjoy":["e","n","j","oy"]}],"unique":true}'::jsonb)
on conflict (realm,stage) do update set rules=excluded.rules;

CREATE OR REPLACE FUNCTION private.phonics_game_v1(p_action text, p_realm text DEFAULT NULL::text, p_run uuid DEFAULT NULL::uuid, p_events jsonb DEFAULT NULL::jsonb, p_restart boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 -- The platform version now uses the shared stage-v2 grader. Keep status
 -- readable but prevent old cached clients from opening a competing ledger.
 if p_realm='lost-isles' and exists(select 1 from private.phonics_stage_catalogue_v2 where realm=p_realm and stage=1) then raise exception 'Lost Isles has moved to the new adventure. Please reload.' using errcode='42501'; end if;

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
$function$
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
  -- Legacy completed routes remain valid; new Lost Isles clears its one v2 word-hunt stage.
  if r='lost-isles' and exists(select 1 from private.phonics_runs_v1 where student_id=u and realm=r and status='complete') then
   completed:=array_append(completed,r);checkpoints:=array_append(checkpoints,r||':1');continue;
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
     if p_realm in ('frozen','tombs','alien','roaring','dunes','lost-isles') or p_realm like 'short-%' and p_stage=4 or p_realm in ('short-e','short-o') and p_stage=5 then objective:=p_stage||':'||k||':'||epart;end if;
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
  select realm,ord::int,(select count(*)::int from private.phonics_stage_catalogue_v2 c where c.realm=o.realm) total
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
   case when realm='lost-isles' then case when bool_or(finished_at is not null) then 1 else 0 end else count(distinct stage) filter(where finished_at is not null)::int end run_stages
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
