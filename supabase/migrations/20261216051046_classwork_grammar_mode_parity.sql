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
  if jsonb_typeof(p_activities)='array' and jsonb_path_exists(p_activities,'$[*] ? (@.app == "writing" || @.app == "talking")') then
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
    if app='talking' then
      u:=(src->>'unit')::integer;
      unit_id:=case u when 1 then '299aae24-2332-4ceb-9925-dad232120117' when 2 then 'ee9c152d-9d30-495e-be7f-e3428b95c8eb' else '7a18ad6e-79fb-4b35-a484-e708bcf6dffc' end;
      activities:=activities||jsonb_build_array(jsonb_build_object('app','talking','title','Oxford Buzz 4 · Unit '||u,'book_id',content_book,'unit_id',unit_id,'required_modes',ARRAY['structured'],'targets','[]'::jsonb,'start_mode','fresh'));
      continue;
    end if;
    if app='writing' AND src->>'kind'='sentence_writing' then
      u:=(src->>'unit')::integer;
      unit_id:=case u when 1 then '299aae24-2332-4ceb-9925-dad232120117' when 2 then 'ee9c152d-9d30-495e-be7f-e3428b95c8eb' else '7a18ad6e-79fb-4b35-a484-e708bcf6dffc' end;
      activities:=activities||jsonb_build_array(jsonb_build_object('app','writing','title','Oxford Buzz 4 · Unit '||u,'book_id',content_book,'unit_id',unit_id,'required_modes',ARRAY['sentence_writing'],'targets','[]'::jsonb,'start_mode','fresh'));
      continue;
    end if;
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
     when 'grammar' then
      if not (src ? 'modes') then mode_set:=array['choose'];
      elsif jsonb_typeof(src->'modes') is distinct from 'array' then raise exception 'Grammar Genius modes must be an array';
      else
       select array_agg(distinct mode order by mode) into mode_set from jsonb_array_elements_text(src->'modes') as m(mode);
       if mode_set is null or array_position(mode_set,null) is not null or not (mode_set <@ array['choose','check','hunt']) then
        raise exception 'Choose a supported Grammar Genius mode';end if;
      end if;
      targets:=jsonb_build_array(jsonb_build_object('chapter',u));
    end case;
    activities:=activities||jsonb_build_array(jsonb_build_object('app',app,'title','Oxford Buzz 4 · Unit '||u,'book_id',content_book,'unit_id',unit_id,'required_modes',mode_set,'targets',targets,'start_mode','fresh'));
   end loop;
   pkg:=(public.homework_pilot_v1('create',jsonb_build_object('title','Test · Homework · Classwork follow-up','lesson_date',current_date_kst,'due_at',now()+interval '2 days','recipients',recipients,'activities',activities,'publish_now',true,'request_id',p_session))->>'id')::uuid;
   if pkg is null then raise exception 'Classwork activities could not be prepared';end if;
   for rec in select * from homework_pilot.activities where package_id=pkg order by position loop
    route:=case rec.app when 'word' then '/students/vocab-study/?open=wordtest&pilot_homework='||rec.id
                         when 'sentence' then '/students/sentence-genius/?homework='||rec.id||'&pilot_homework='||rec.id
                         when 'writing' then '/students/writing-genius/?pilot_homework='||rec.id
                         when 'talking' then '/students/free-talking-genius/?pilot_homework='||rec.id
                         else '/students/grammar-books/?book='||rec.book_id||'&homework='||rec.id||'&pilot_homework='||rec.id end;
    done:=done||jsonb_build_array(jsonb_build_object('id',rec.id,'app',rec.app,'title',case rec.app when 'word' then 'Word Genius' when 'sentence' then 'Sentence Genius' when 'writing' then 'Writing Genius' when 'talking' then 'Free Talking Genius' else 'Grammar Genius' end,
                   'detail',case when rec.app='writing' then (case rec.required_modes[1] when 'diary' then 'Diary' when 'sentence_writing' then 'Sentence Writing' else 'Topic Writing' end)||case when rec.title in ('Diary','Topic Writing') then '' else ' · '||rec.title end when rec.app='talking' then 'Structured Speaking · '||rec.title else rec.title end,'href',route,'required_modes',rec.required_modes));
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
$function$
;
