CREATE OR REPLACE FUNCTION classwork_pilot.session_action_writing_v1(p_action text, p_session uuid, p_activities jsonb, p_end_minutes integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  uid uuid := auth.uid();
  subject_hash text;
  allowed_role text;
  active_session classwork_pilot.sessions%rowtype;
  ts timestamptz;
  activity jsonb;
  built jsonb := '[]'::jsonb;
  chosen_app text;
  chosen_unit integer;
  activity_id text;
  app_route text;
  app_title text;
  unit_id text;
  unit_title text;
  content_book constant text := '1a591740-46d2-4375-a22e-fb4b5ec6737d';
  empty_state constant jsonb := '{"eligible":false,"role":null,"active":false,"session":null}'::jsonb;
begin
  if uid is null then
    return empty_state;
  end if;

  -- SHA-256 of the three verified auth subjects. Never consult the wider homework pilot.
  subject_hash := encode(sha256(convert_to(uid::text, 'UTF8')), 'hex');
  if subject_hash = '6433e736a9f9169ee0225f16e322b6baeaf61f5ed55e8225fb1225b13d3cb305'
     and exists(select 1 from public.profiles as p where p.id = uid and p.approved and p.is_owner and p.role in ('admin','teacher')) then
    allowed_role := 'teacher';
  elsif subject_hash in (
    '52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7',
    '1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767'
  ) and exists(select 1 from public.profiles as p where p.id = uid and p.approved and p.role = 'student' and lower(p.class) = 'test') then
    allowed_role := 'student';
  else
    return empty_state;
  end if;

  if p_action is null or p_action not in ('state','start','end') then
    raise exception using errcode='22023', message='Invalid Classwork action';
  end if;
  if p_action <> 'state' and allowed_role <> 'teacher' then
    raise exception using errcode='42501', message='Classwork teacher action not allowed';
  end if;
  if p_action <> 'state' and p_session is null then
    raise exception using errcode='22023', message='Classwork session ID is required';
  end if;
  if p_action <> 'state' then
    -- Per-pilot lock held only for infrequent writes, never for student state reads.
    perform pg_advisory_xact_lock(hashtextextended('willena:classwork-pilot:session',0));
  end if;
  ts := clock_timestamp();

  if p_action = 'end' then
    update classwork_pilot.sessions as s set ended_at=ts
    where s.id=p_session and s.owner_id=uid and s.ended_at is null and s.ends_at>ts;
  elsif p_action = 'start'
    and not exists(select 1 from classwork_pilot.sessions as s where s.id=p_session)
    and not exists(select 1 from classwork_pilot.sessions as s where s.owner_id=uid and s.ended_at is null and s.ends_at>ts) then

    if jsonb_typeof(p_activities) is distinct from 'array' then
      raise exception using errcode='22023', message='Choose one to nine Classwork activities';
    end if;
    if jsonb_array_length(p_activities) not between 1 and 9 then
      raise exception using errcode='22023', message='Choose one to nine Classwork activities';
    end if;

    for activity in select value from jsonb_array_elements(p_activities) loop
      if jsonb_typeof(activity) is distinct from 'object' then
        raise exception using errcode='22023', message='Invalid Classwork activity';
      end if;
      if activity->>'app'='writing' then
        if activity - 'app' - 'kind' - 'title' - 'prompt' <> '{}'::jsonb
          or coalesce(activity->>'kind','') not in ('diary','topic')
          or jsonb_typeof(activity->'title') is distinct from 'string'
          or jsonb_typeof(activity->'prompt') is distinct from 'string'
          or char_length(btrim(activity->>'title')) not between 1 and 120
          or char_length(btrim(activity->>'prompt')) not between 1 and 1500 then
          raise exception using errcode='22023',message='Choose Diary or Topic Writing and give it a title and prompt';
        end if;
        activity_id:='writing-'||(activity->>'kind');
        if exists(select 1 from jsonb_array_elements(built) as a where a->>'id'=activity_id) then
          raise exception using errcode='22023',message='Writing activities cannot repeat';
        end if;
        built:=built||jsonb_build_array(jsonb_build_object('id',activity_id,'app','writing','title','Writing Genius','detail',btrim(activity->>'title')));
        continue;
      end if;
      if activity - 'app' - 'unit' <> '{}'::jsonb
        or coalesce(activity->>'app','') not in ('word','sentence','grammar')
        or jsonb_typeof(activity->'unit') is distinct from 'number'
        or coalesce(activity->>'unit','') !~ '^[123]$' then
        raise exception using errcode='22023', message='Choose a supported Classwork app and unit';
      end if;

      chosen_app := activity->>'app';
      chosen_unit := (activity->>'unit')::integer;
      activity_id := chosen_app || '-buzz4-u' || chosen_unit;
      if exists(select 1 from jsonb_array_elements(built) as a where a->>'id'=activity_id) then
        raise exception using errcode='22023', message='Classwork activities cannot repeat';
      end if;

      app_route := case chosen_app when 'word' then 'vocab-study' when 'sentence' then 'sentence-genius' else 'grammar-books' end;
      app_title := case chosen_app when 'word' then 'Word Genius' when 'sentence' then 'Sentence Genius' else 'Grammar Genius' end;
      unit_title := case chosen_unit when 1 then 'Healthy Living' when 2 then 'In the Kitchen' else 'Family Life' end;
      unit_id := case
        when chosen_app = 'grammar' then chosen_unit::text
        when chosen_unit = 1 then '299aae24-2332-4ceb-9925-dad232120117'
        when chosen_unit = 2 then 'ee9c152d-9d30-495e-be7f-e3428b95c8eb'
        else '7a18ad6e-79fb-4b35-a484-e708bcf6dffc'
      end;
      built := built || jsonb_build_array(jsonb_build_object(
        'id',activity_id,
        'app',chosen_app,
        'title',app_title,
        'detail','Oxford Buzz 4 · Unit ' || chosen_unit || ' · ' || unit_title,
        'href','/students/' || app_route || '/?book=' || content_book || '&unit=' || unit_id
      ));
    end loop;

    insert into classwork_pilot.sessions(id,owner_id,started_at,ends_at,activities)
    values(p_session,uid,ts,'infinity'::timestamptz,built);
  end if;

  -- Every pilot session is for the two fixed, verified Test students, not for a roster.
  -- There is one teacher and one active session maximum; ended and expired sessions never read out.
  select s.* into active_session from classwork_pilot.sessions as s
  where s.ended_at is null and s.ends_at>ts and (allowed_role='student' or s.owner_id=uid)
  order by s.ends_at desc limit 1;

  return jsonb_build_object(
    'eligible',true,'role',allowed_role,'active',active_session.id is not null,
    'session',case when active_session.id is null then null::jsonb else jsonb_build_object(
      'id',active_session.id,'started_at',active_session.started_at,
      'ends_at',case when isfinite(active_session.ends_at) then active_session.ends_at else null end,
      'manual_end',not isfinite(active_session.ends_at),'activities',active_session.activities
    ) end
  );
end
$function$;
revoke all on function classwork_pilot.session_action_writing_v1(text,uuid,jsonb,integer) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION classwork_pilot.assignment_action(p_action text, p_session uuid, p_activities jsonb, p_end_minutes integer, p_targets jsonb, p_due_at timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 uid uuid:=auth.uid(); result jsonb; prior classwork_pilot.sessions%rowtype; active_id uuid; pkg uuid; recipients jsonb;
 src jsonb; targets jsonb; activities jsonb:='[]'; rec homework_pilot.activities%rowtype; done jsonb:='[]';
 content_book constant uuid:='1a591740-46d2-4375-a22e-fb4b5ec6737d';
 record_attempt public.study_attempts%rowtype;
 u integer; app text; route text; unit_id uuid; mode_set text[]; current_date_kst date:=(now() at time zone 'Asia/Seoul')::date;
begin
 if p_action not in ('state','start','end','transfer') or p_action is null then raise exception 'Invalid Classwork action'; end if;
 result:=classwork_pilot.session_action('state',null,null,50);
 if not coalesce((result->>'eligible')::boolean,false) then return result;end if;
 if p_action<>'state' and result->>'role'<>'teacher' then raise exception using errcode='42501',message='Classwork teacher action not allowed';end if;
 if p_action='start' then
  if jsonb_typeof(p_activities)='array' and jsonb_path_exists(p_activities,'$[*] ? (@.app == "writing")') then
  result:=classwork_pilot.session_action_writing_v1('start',p_session,case when jsonb_typeof(p_activities)='array' then (select coalesce(jsonb_agg(e.item-'modes' order by e.ord),'[]'::jsonb) from jsonb_array_elements(p_activities) with ordinality as e(item,ord)) else p_activities end,p_end_minutes);
  else
  result:=classwork_pilot.session_action('start',p_session,case when jsonb_typeof(p_activities)='array' then (select coalesce(jsonb_agg(e.item-'modes' order by e.ord),'[]'::jsonb) from jsonb_array_elements(p_activities) with ordinality as e(item,ord)) else p_activities end,p_end_minutes);
  end if;
  active_id:=(result->'session'->>'id')::uuid;
  if active_id is distinct from p_session then raise exception 'End the current Classwork session first';end if;
  select * into prior from classwork_pilot.sessions where id=active_id and owner_id=uid for update;
  if not found then raise exception 'Classwork session unavailable';end if;
  if prior.homework_package_id is null then
   select jsonb_agg(p.id order by p.id) into recipients from public.profiles p join homework_pilot.access a on a.user_id=p.id
   where a.kind='student' and p.approved and p.role='student' and lower(p.class)='test' and
    encode(sha256(convert_to(p.id::text,'UTF8')),'hex') in (
     '52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7','1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767'
    );
   if coalesce(jsonb_array_length(recipients),0)<>2 then raise exception 'Both A/B accounts must be enabled';end if;
   for src in select value from jsonb_array_elements(p_activities) loop
    app:=src->>'app';
    if app='writing' then
      activities:=activities||jsonb_build_array(jsonb_build_object('app','writing','title',btrim(src->>'title'),'required_modes',jsonb_build_array(src->>'kind'),'targets',jsonb_build_array(jsonb_build_object('prompt',btrim(src->>'prompt'))),'start_mode','fresh'));
      continue;
    end if;
    u:=(src->>'unit')::integer;
    unit_id:=case u when 1 then '299aae24-2332-4ceb-9925-dad232120117' when 2 then 'ee9c152d-9d30-495e-be7f-e3428b95c8eb' else '7a18ad6e-79fb-4b35-a484-e708bcf6dffc' end;
    case app
     when 'word' then
      if not (src ? 'modes') then mode_set:=array['quiz'];
      elsif jsonb_typeof(src->'modes') is distinct from 'array' then raise exception 'Word Genius modes must be an array';
      else
       select array_agg(distinct mode order by mode) into mode_set from jsonb_array_elements_text(src->'modes') as m(mode);
       if mode_set is null or array_position(mode_set,null) is not null or not (mode_set <@ array['quiz','spelling_test','spelling_coach','speaking']) then
        raise exception 'Choose a supported Word Genius mode';end if;
       if mode_set @> array['spelling_test','spelling_coach'] then
        raise exception 'Choose Spelling or Spelling coach, not both';end if;
      end if;
      targets:=p_targets->(app||'-'||u);
     when 'sentence' then
      if not (src ? 'modes') then mode_set:=array['unscramble'];
      elsif jsonb_typeof(src->'modes') is distinct from 'array' then raise exception 'Sentence Genius modes must be an array';
      else
       select array_agg(distinct mode order by mode) into mode_set from jsonb_array_elements_text(src->'modes') as m(mode);
       if mode_set is null or array_position(mode_set,null) is not null or not (mode_set <@ array['coach','unscramble','speaking']) then
        raise exception 'Choose a supported Sentence Genius mode';end if;
      end if;
      targets:=p_targets->(app||'-'||u);
     when 'grammar' then mode_set:=array['choose']; targets:=jsonb_build_array(jsonb_build_object('chapter',u));
    end case;
    activities:=activities||jsonb_build_array(jsonb_build_object('app',app,'title','Oxford Buzz 4 · Unit '||u,'book_id',content_book,'unit_id',unit_id,'required_modes',mode_set,'targets',targets,'start_mode','fresh'));
   end loop;
   pkg:=(public.homework_pilot_v1('create',jsonb_build_object('title','Test · Homework · Classwork follow-up','lesson_date',current_date_kst,'due_at',now()+interval '2 days','recipients',recipients,'activities',activities,'publish_now',true,'request_id',p_session))->>'id')::uuid;
   if pkg is null then raise exception 'Classwork activities could not be prepared';end if;
   for rec in select * from homework_pilot.activities where package_id=pkg order by position loop
    route:=case rec.app when 'word' then '/students/vocab-study/?open=wordtest&pilot_homework='||rec.id
                         when 'sentence' then '/students/sentence-genius/?homework='||rec.id||'&pilot_homework='||rec.id
                         when 'writing' then '/students/writing-genius/?pilot_homework='||rec.id
                         else '/students/grammar-books/?book='||rec.book_id||'&homework='||rec.id||'&pilot_homework='||rec.id end;
    done:=done||jsonb_build_array(jsonb_build_object('id',rec.id,'app',rec.app,'title',case rec.app when 'word' then 'Word Genius' when 'sentence' then 'Sentence Genius' when 'writing' then 'Writing Genius' else 'Grammar Genius' end,
                   'detail',case when rec.app='writing' then (case rec.required_modes[1] when 'diary' then 'Diary' else 'Topic Writing' end)||case when rec.title in ('Diary','Topic Writing') then '' else ' · '||rec.title end else rec.title end,'href',route,'required_modes',rec.required_modes));
   end loop;
   update classwork_pilot.sessions set homework_package_id=pkg,activities=done where id=p_session;
  end if;
 elsif p_action='end' then
  perform classwork_pilot.session_action('end',p_session,null,50);
 elsif p_action='transfer' then
  perform pg_advisory_xact_lock(hashtextextended('willena:classwork-pilot:session',0));
  select * into prior from classwork_pilot.sessions where id=p_session and owner_id=uid and homework_package_id is not null for update;
  if not found then raise exception 'No transferable Classwork session';end if;
  if prior.homework_transferred_at is null then
   if p_due_at is null or p_due_at<=now() or p_due_at>now()+interval '30 days' then raise exception 'Choose a homework deadline in the next 30 days';end if;
   update homework_pilot.packages set due_at=p_due_at where id=prior.homework_package_id and state='published';
   if not found then raise exception 'Classwork activities are unavailable';end if;
   update classwork_pilot.sessions set homework_transferred_at=now(),ended_at=coalesce(ended_at,now()) where id=prior.id;
   -- Recover persisted attempts that arrived during the close/transfer gap.
   -- Match the exact tagged activity plus its original recipient, never ordinary practice.
   for record_attempt in
    select st.* from homework_pilot.activities ac
      join homework_pilot.recipients r on r.package_id=ac.package_id and r.excused_at is null
      join public.study_attempts st on st.student_id=r.student_id and st.book_id=ac.book_id and st.unit_id=ac.unit_id
          and st.metadata->>'homework_pilot_activity_id'=ac.id::text
    where ac.package_id=prior.homework_package_id and ac.app in ('word','sentence') and st.is_correct
      and st.created_at>=prior.started_at
      and st.created_at<=least(coalesce(prior.ended_at,prior.ends_at),prior.ends_at)+interval '5 minutes'
      and not exists(select from homework_pilot.word_passes w where w.activity_id=ac.id and w.attempt_id=st.id)
      and not exists(select from homework_pilot.sentence_passes s where s.activity_id=ac.id and s.attempt_id=st.id)
    order by st.created_at,st.id
   loop
    if record_attempt.metadata->>'vocab_study'='true' then perform homework_pilot.ingest_word_attempt(record_attempt);
    elsif record_attempt.metadata->>'sentence_genius'='true' then perform homework_pilot.ingest_sentence_attempt(record_attempt);
    end if;
   end loop;
  end if;
 end if;
 result:=classwork_pilot.session_action('state',null,null,50);
 if result->>'role'='teacher' then
  select * into prior from classwork_pilot.sessions where owner_id=uid and homework_package_id is not null order by started_at desc limit 1;
  return result||jsonb_build_object('last',case when prior.id is not null then jsonb_build_object('id',prior.id,'transferred',prior.homework_transferred_at is not null,'started_at',prior.started_at) else null end);
 end if;
 if result->'session'->>'id' is not null and exists(select 1 from classwork_pilot.sessions where id=(result->'session'->>'id')::uuid and homework_package_id is not null) then
  for src in select value from jsonb_array_elements(result->'session'->'activities') loop
   done:=done||jsonb_build_array(src||jsonb_build_object('progress',classwork_pilot.activity_progress((src->>'id')::uuid,uid,src->>'app'),'lesson',classwork_pilot.lesson_progress((src->>'id')::uuid,uid)));
  end loop;
  return jsonb_set(result,'{session}',(result->'session')||jsonb_build_object('activities',done,
   'teacher_name',(select nullif(btrim(p.name),'') from classwork_pilot.sessions s join public.profiles p on p.id=s.owner_id
                    where s.id=(result->'session'->>'id')::uuid)));
 end if;
 return result;
end
$function$;
CREATE OR REPLACE FUNCTION classwork_pilot.activity_progress(p_activity uuid, p_student uuid, p_app text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select case p_app when 'word' then homework_pilot.word_progress(p_activity,p_student)
  when 'sentence' then homework_pilot.sentence_progress(p_activity,p_student)
  when 'grammar' then homework_pilot.grammar_progress(p_activity,p_student)
  when 'writing' then homework_pilot.writing_progress(p_activity,p_student) end
$function$;
CREATE OR REPLACE FUNCTION public.homework_pilot_writing_v1(p_activity uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); task homework_pilot.activities%rowtype; essay public.writing_genius_entries%rowtype;
begin
 if not exists(select 1 from homework_pilot.access x join public.profiles u on u.id=x.user_id where x.user_id=uid and x.kind='student' and u.role='student' and u.approved) then
  return jsonb_build_object('allowed',false,'reason','access');
 end if;
 select a.* into task from homework_pilot.activities a join homework_pilot.packages p on p.id=a.package_id
 join homework_pilot.recipients r on r.package_id=p.id and r.student_id=uid and r.excused_at is null
 where a.id=p_activity and a.app='writing' and a.start_mode='fresh' and p.state='published' and classwork_pilot.practice_open(p.id)
 for share of p,r;
 if not found then return jsonb_build_object('allowed',false,'reason','not_assigned');end if;
 if not coalesce((public.writing_genius_access_v1()->>'allowed')::boolean,false) then return jsonb_build_object('allowed',false,'reason','level');end if;
 perform pg_advisory_xact_lock(hashtextextended('writing-homework:'||uid::text||':'||p_activity::text,0));
 select e.* into essay from public.writing_genius_entries e where e.pilot_homework_activity_id=p_activity and e.student_id=uid;
 if not found then
  insert into public.writing_genius_entries(student_id,kind,title,prompt_key,prompt_text,pilot_homework_activity_id)
  values(uid,task.required_modes[1],task.title,'homework-pilot-'||p_activity::text,task.targets->0->>'prompt',p_activity) returning * into essay;
 end if;
 return jsonb_build_object('allowed',true,'entry',to_jsonb(essay));
end
$function$;
CREATE OR REPLACE FUNCTION homework_pilot.capture_writing_submission()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare pkg uuid;
begin
 if new.pilot_homework_activity_id is null or new.status<>'submitted' or old.status='submitted' or new.submitted_at is null then return new;end if;
 select p.id into pkg from homework_pilot.activities a join homework_pilot.packages p on p.id=a.package_id
 where a.id=new.pilot_homework_activity_id and a.app='writing' and a.required_modes[1]=new.kind and p.state='published' and classwork_pilot.practice_write_open(p.id)
 for share of p;
 if not found then return new;end if;
 perform 1 from homework_pilot.recipients r where r.package_id=pkg and r.student_id=new.student_id and r.excused_at is null for update;
 if not found then return new;end if;
 insert into homework_pilot.activity_completion(activity_id,student_id,completed_at)
 values(new.pilot_homework_activity_id,new.student_id,new.submitted_at) on conflict do nothing;
 update homework_pilot.recipients r set completed_at=new.submitted_at
 where r.package_id=pkg and r.student_id=new.student_id and r.completed_at is null and not exists(
  select 1 from homework_pilot.activities a where a.package_id=pkg and case when a.start_mode='fresh' then
   not exists(select 1 from homework_pilot.activity_completion c where c.activity_id=a.id and c.student_id=new.student_id)
  else (select coalesce((g->>'total')::int,0)=0 or coalesce((g->>'done')::int,0)<coalesce((g->>'total')::int,0) from homework_pilot.native_progress(a.native_assignment_id,new.student_id)g) end
 );
 return new;
end
$function$;
