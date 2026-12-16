-- Private, structured Free Talking Genius activities for the existing A/B pilot.
-- Existing Free Talking activity/session rows and rewards are not modified.
alter table public.free_talking_sessions
  add column pilot_homework_activity_id uuid references homework_pilot.activities(id);
create unique index ft_structured_pilot_session_uq
  on public.free_talking_sessions(pilot_homework_activity_id,student_id)
  where pilot_homework_activity_id is not null;

create function homework_pilot.talking_active(p_activity uuid,p_student uuid,p_grace bool default false)
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (
    select 1 from homework_pilot.activities a
    join homework_pilot.packages p on p.id=a.package_id
    join homework_pilot.recipients r on r.package_id=p.id and r.student_id=p_student and r.excused_at is null
    join homework_pilot.access x on x.user_id=r.student_id and x.kind='student'
    join public.profiles u on u.id=r.student_id and u.role='student' and u.approved
    where a.id=p_activity and a.app='talking' and a.start_mode='fresh'
      and a.required_modes=array['structured']::text[] and p.state='published'
      and (case when p_grace then classwork_pilot.practice_write_open(p.id) else classwork_pilot.practice_open(p.id) end)
      and (not exists(select 1 from classwork_pilot.sessions s where s.homework_package_id=p.id)
        or exists(select 1 from classwork_pilot.sessions s where s.homework_package_id=p.id and
          exists(select 1 from jsonb_array_elements(s.activities) z where z->>'id'=a.id::text)))
  );
$$;
revoke all on function homework_pilot.talking_active(uuid,uuid,bool) from public,anon,authenticated;

create function public.homework_pilot_talking_bound_v1(p_session uuid)
returns boolean language sql stable security definer set search_path to '' as $$
 select exists(select 1 from public.free_talking_sessions s where s.id=p_session and s.pilot_homework_activity_id is not null)
$$;
revoke all on function public.homework_pilot_talking_bound_v1(uuid) from public,anon,authenticated;
grant execute on function public.homework_pilot_talking_bound_v1(uuid) to authenticated;

-- This existing app has student-written legacy scores. Do not let that write path
-- issue completion for a bound pilot session: only the trusted grader may do so.
create policy ft_pilot_sessions_server_insert on public.free_talking_sessions as restrictive
  for insert to authenticated with check (pilot_homework_activity_id is null);
create policy ft_pilot_attempts_server_insert on public.free_talking_attempts as restrictive
  for insert to authenticated with check (not public.homework_pilot_talking_bound_v1(session_id));

create function homework_pilot.talking_progress(p_activity uuid,p_student uuid)
returns jsonb language sql stable security definer set search_path to '' as $$
 select jsonb_build_object('available',true,'total',8,'done',n,'percent',round(n*100.0/8)::int)
 from (
   select least(8,count(distinct a.question_id))::int n from public.free_talking_sessions s
   join public.free_talking_attempts a on a.session_id=s.id and a.student_id=s.student_id
   where s.pilot_homework_activity_id=p_activity and s.student_id=p_student and s.mode='speaking'
     and a.grade_source in ('ai','rehearsal') and a.score_total_v2>=8 and a.rubric_v2->'passed'='true'::jsonb
 ) t;
$$;
revoke all on function homework_pilot.talking_progress(uuid,uuid) from public,anon,authenticated;

create function public.homework_pilot_talking_v1(p_activity uuid)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); task homework_pilot.activities%rowtype; rec public.free_talking_sessions%rowtype; unit_no integer;
begin
 if uid is null or not homework_pilot.talking_active(p_activity,uid,false) then
  return jsonb_build_object('allowed',false,'reason','not_assigned');
 end if;
 select * into task from homework_pilot.activities where id=p_activity;
 select min(q.unit_number) into unit_no from public.free_talking_question_registry q
  where q.book_id=task.book_id and q.unit_id=task.unit_id
  having count(distinct q.question_id)=8 and min(q.unit_number)=max(q.unit_number);
 if not found then return jsonb_build_object('allowed',false,'reason','questions_not_ready');end if;
 select s.* into rec from public.free_talking_sessions s where s.pilot_homework_activity_id=p_activity and s.student_id=uid;
 if not found then
  insert into public.free_talking_sessions(student_id,book_id,unit_id,unit_number,mode,status,pilot_homework_activity_id)
   values(uid,task.book_id,task.unit_id,unit_no,'speaking','in_progress',p_activity)
   on conflict(pilot_homework_activity_id,student_id) where pilot_homework_activity_id is not null do nothing;
  select s.* into rec from public.free_talking_sessions s where s.pilot_homework_activity_id=p_activity and s.student_id=uid;
 end if;
 return jsonb_build_object('allowed',true,'activity_id',p_activity,'mode','structured','title',task.title,'session',to_jsonb(rec));
end $$;
revoke all on function public.homework_pilot_talking_v1(uuid) from public,anon,authenticated;
grant execute on function public.homework_pilot_talking_v1(uuid) to authenticated;

create function public.homework_pilot_talking_grade_state_v1(p_session uuid)
returns boolean language sql stable security definer set search_path to '' as $$
 select exists(select 1 from public.free_talking_sessions s where s.id=p_session and s.student_id=auth.uid()
  and s.status='in_progress' and s.pilot_homework_activity_id is not null
  and homework_pilot.talking_active(s.pilot_homework_activity_id,s.student_id,false))
$$;
revoke all on function public.homework_pilot_talking_grade_state_v1(uuid) from public,anon,authenticated;
grant execute on function public.homework_pilot_talking_grade_state_v1(uuid) to authenticated;

create function public.homework_pilot_talking_save_grade_v1(p_student uuid,p_attempt jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare s public.free_talking_sessions%rowtype; g public.free_talking_attempts%rowtype; saved public.free_talking_attempts%rowtype;
begin
 g:=jsonb_populate_record(null::public.free_talking_attempts,p_attempt);
 select * into s from public.free_talking_sessions where id=g.session_id and student_id=p_student and
   pilot_homework_activity_id is not null for update;
 if not found or g.student_id is distinct from p_student or s.status<>'in_progress'
   or not homework_pilot.talking_active(s.pilot_homework_activity_id,p_student,true) then raise exception 'Classwork or homework has closed';end if;
 if g.grade_source not in ('ai','rehearsal') or g.score_total_v2 is null or g.score_total_v2 not between 0 and 10
   or coalesce(g.attempt_no,0) not between 1 and 20
   or not exists(select 1 from public.free_talking_question_registry q where q.book_id=s.book_id
    and q.unit_id=s.unit_id and q.unit_number=s.unit_number and q.question_id=g.question_id and q.question_number=g.question_number)
 then raise exception 'Invalid pilot speaking grade';end if;
 select a.* into saved from public.free_talking_attempts a where a.session_id=s.id and a.question_id=g.question_id and a.attempt_no=g.attempt_no;
 if found then
   if saved.answer_text is distinct from g.answer_text or saved.grade_source is distinct from g.grade_source then raise exception 'A different answer was already saved';end if;
   return jsonb_build_array(to_jsonb(saved));
 end if;
 insert into public.free_talking_attempts(session_id,student_id,question_id,question_number,attempt_no,
   answer_text,grammar_points,quality_points,feedback_ko,correction,grade_source,grammar_feedback_ko,
   quality_feedback_ko,rubric_v2,score_total_v2,raw_total_v2,hint_deduction_v2)
 values(s.id,p_student,g.question_id,g.question_number,g.attempt_no,g.answer_text,g.grammar_points,g.quality_points,
   g.feedback_ko,g.correction,g.grade_source,g.grammar_feedback_ko,g.quality_feedback_ko,g.rubric_v2,
   g.score_total_v2,g.raw_total_v2,g.hint_deduction_v2) returning * into saved;
 if (homework_pilot.talking_progress(s.pilot_homework_activity_id,p_student)->>'done')::int=8 then
  perform homework_pilot.finish_app_activity(s.pilot_homework_activity_id,p_student,saved.created_at);
  update public.free_talking_sessions set status='completed',completed_at=saved.created_at,updated_at=saved.created_at,
   reward_points=0,reward_stars=0,reward_synced=true,first_try_percent=100 where id=s.id;
 end if;
 return jsonb_build_array(to_jsonb(saved));
end $$;
revoke all on function public.homework_pilot_talking_save_grade_v1(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.homework_pilot_talking_save_grade_v1(uuid,jsonb) to service_role;

create function public.homework_pilot_talking_grade_ready_v1()
returns boolean language sql stable set search_path to '' as $$ select true $$;
revoke all on function public.homework_pilot_talking_grade_ready_v1() from public,anon,authenticated;
grant execute on function public.homework_pilot_talking_grade_ready_v1() to service_role;
CREATE OR REPLACE FUNCTION public.free_talking_finish_v1(p_session_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s record;v_passed integer:=0;v_answered integer:=0;v_previous boolean:=false;v_stars integer:=0;
begin
 if (select auth.uid()) is null then raise exception 'Authentication required';end if;
 select * into s from public.free_talking_sessions
 where id=p_session_id and student_id=(select auth.uid()) for update;
 if not found then raise exception 'Session unavailable';end if;
 if s.pilot_homework_activity_id is not null then raise exception 'Pilot talking is completed by its verified grade saves';end if;
 if s.status='completed' then
  return jsonb_build_object('success',true,'completed',true,'percent',s.first_try_percent,
   'stars',s.reward_stars,'points',s.reward_points,'reward_synced',s.reward_synced,
   'reward_session_id',s.id,'mode',s.mode,'book_id',s.book_id,'unit_id',s.unit_id,'unit_number',s.unit_number);
 end if;
 with per_question as (
  select a.question_id,
   bool_or(
    coalesce(a.score_total_v2,round((a.grammar_points+a.quality_points)*2.5)::integer)>=8
    and case
      when a.rubric_v2->>'pass_score'='8' then coalesce((a.rubric_v2->>'passed')::boolean,false)
      when a.rubric_v2 ? 'passed' then coalesce((a.rubric_v2->>'passed')::boolean,false)
      else true
    end
   ) as passed
  from public.free_talking_attempts a
  join public.free_talking_sessions history on history.id=a.session_id
  where a.student_id=(select auth.uid()) and history.student_id=s.student_id and history.pilot_homework_activity_id is null
   and history.book_id=s.book_id and history.unit_id=s.unit_id and history.mode=s.mode
  group by a.question_id
 )
 select count(*) filter(where passed),count(*) into v_passed,v_answered from per_question;
 if v_passed<>8 then
  return jsonb_build_object('success',true,'completed',false,'mastered',v_passed,'answered',v_answered,
   'required',8,'percent',round(v_passed*100.0/8));
 end if;
 select exists(select 1 from public.free_talking_sessions other
  where other.student_id=s.student_id and other.book_id=s.book_id
   and other.unit_id=s.unit_id and other.mode=s.mode
   and other.status='completed' and other.id<>s.id and other.pilot_homework_activity_id is null) into v_previous;
 v_stars:=case when v_previous then 0 else 5 end;
 update public.free_talking_sessions set status='completed',completed_at=now(),
  reward_points=0,reward_stars=v_stars,first_try_percent=100,updated_at=now()
 where id=p_session_id;
 return jsonb_build_object('success',true,'completed',true,'mastered',8,'answered',8,'required',8,
  'percent',100,'stars',v_stars,'points',0,'reward_synced',false,
  'reward_session_id',p_session_id,'mode',s.mode,'book_id',s.book_id,
  'unit_id',s.unit_id,'unit_number',s.unit_number);
end;
$function$;
-- Enable only the verified structured speaking mode in the private pilot.
alter table homework_pilot.activities drop constraint activities_app_check;
alter table homework_pilot.activities add constraint activities_app_check check(app in ('word','sentence','grammar','writing','talking'));

CREATE OR REPLACE FUNCTION public.homework_pilot_v1(p_action text DEFAULT 'summary'::text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); scope_uid uuid:=uid; k text; pkg uuid; student uuid; recs uuid[]; v_activity jsonb; pos int:=0; deadline timestamptz; mode text; app text; ttl text; result jsonb; state_value text; ldate date; bulk_class text; bulk_prefix text; bulk_checked integer; bulk_ids uuid[]; bulk_found uuid[]; bulk_archived uuid[]; bulk_pkg uuid;
begin
 select x.kind into k from homework_pilot.access x join public.profiles p on p.id=x.user_id
 where x.user_id=uid and p.approved and ((x.kind='owner' and p.role='admin' and p.is_owner) or (x.kind='student' and p.role='student'));
 if k is null and uid='30240ad2-a402-4158-a8a9-aece75b10fca'::uuid and exists(select 1 from public.profiles pr where pr.id=uid and pr.approved and pr.role='admin') then
  select a.user_id into scope_uid from homework_pilot.access a join public.profiles pr on pr.id=a.user_id where a.user_id='abdf7489-55ff-4acd-9a15-1919076064ba'::uuid and a.kind='owner' and pr.approved and pr.role='admin' and pr.is_owner;
  if scope_uid is not null then k:='viewer';end if;
 end if;
 if k is null then return jsonb_build_object('allowed',false);end if;
 if k='viewer' and p_action not in ('summary','badge') then raise exception 'Read-only homework pilot access';end if;
 if p_action='badge' then
  return (with entries as (
    select p.id,p.state,p.due_at,r.student_id,r.reviewed_at,
      (r.completed_at is not null or not exists(select 1 from homework_pilot.activities ac where ac.package_id=p.id and (case when ac.start_mode='fresh' then not exists(select 1 from homework_pilot.activity_completion cc where cc.activity_id=ac.id and cc.student_id=r.student_id) else (select coalesce((g->>'total')::int,0)=0 or coalesce((g->>'done')::int,0)<coalesce((g->>'total')::int,0) from homework_pilot.native_progress(ac.native_assignment_id,r.student_id) g) end))) complete
    from homework_pilot.packages p join homework_pilot.recipients r on r.package_id=p.id where p.state in ('published','preview') and classwork_pilot.is_homework(p.id) and r.excused_at is null and ((k in ('owner','viewer') and p.created_by=scope_uid) or (k='student' and r.student_id=uid))
  ) select jsonb_build_object('allowed',true,'kind',k,'active',count(distinct id) filter(where state='published' and not complete),'overdue',count(distinct id) filter(where state='published' and due_at<now() and not complete),'previews',count(distinct id) filter(where state='preview'),'needs_review',count(*) filter(where state='published' and (complete or due_at<=now()) and reviewed_at is null)) from entries);
 end if;
 if p_action='create' then
  if k<>'owner' then raise exception 'Not authorized';end if;
  perform pg_advisory_xact_lock(hashtextextended('homework_pilot:'||uid::text,0));
  if nullif(p_payload->>'request_id','') is not null then
   select p.id,p.state into pkg,state_value from homework_pilot.packages p where p.created_by=uid and p.request_id=(p_payload->>'request_id')::uuid;
   if found then return jsonb_build_object('allowed',true,'id',pkg,'state',state_value,'duplicate',true);end if;
  end if;
  ttl:=btrim(p_payload->>'title');deadline:=(p_payload->>'due_at')::timestamptz;ldate:=coalesce((p_payload->>'lesson_date')::date,(now() at time zone 'Asia/Seoul')::date);
  if ttl is null or length(ttl) not between 1 and 150 or deadline is null or deadline<=now() then raise exception 'Enter a title and future deadline';end if;
  select array_agg(distinct v::uuid) into recs from jsonb_array_elements_text(p_payload->'recipients') v;
  if coalesce(cardinality(recs),0) not between 1 and 2 or exists(select 1 from unnest(recs) r where not exists(select 1 from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.user_id=r and x.kind='student' and p.approved and p.role='student')) then raise exception 'Only the two approved pilot students may be assigned';end if;
  if jsonb_typeof(p_payload->'activities') is distinct from 'array' or jsonb_array_length(p_payload->'activities') not between 1 and 10 then raise exception 'Choose 1–10 activities';end if;
  insert into homework_pilot.packages(created_by,title,lesson_date,due_at,request_id) values(uid,ttl,ldate,deadline,nullif(p_payload->>'request_id','')::uuid) returning id into pkg;
  insert into homework_pilot.recipients(package_id,student_id) select pkg,unnest(recs);
  for v_activity in select value from jsonb_array_elements(p_payload->'activities') loop
   pos:=pos+1;mode:=coalesce(v_activity->>'start_mode','fresh');app:=v_activity->>'app';ttl:=btrim(v_activity->>'title');
   if mode='continue' then
    raise exception 'Old missions cannot be added to new Online Homework. Use Continue as Homework in the Classwork drawer.';
   elsif mode='fresh' then
    insert into homework_pilot.activities(package_id,position,app,title,start_mode,book_id,unit_id,required_modes,targets) values(pkg,pos,app,ttl,mode,nullif(v_activity->>'book_id','')::uuid,nullif(v_activity->>'unit_id','')::uuid,coalesce(array(select jsonb_array_elements_text(coalesce(v_activity->'required_modes','[]'::jsonb))),'{}'::text[]),coalesce(v_activity->'targets','[]'::jsonb));
   else raise exception 'Invalid starting mode';end if;
  end loop;
  if coalesce((p_payload->>'publish_now')::boolean,false) then
   perform public.homework_pilot_v1('publish',jsonb_build_object('id',pkg));
   return jsonb_build_object('allowed',true,'id',pkg,'state','published');
  end if;
  return jsonb_build_object('allowed',true,'id',pkg,'state','draft');
 elsif p_action='archive_selected' then
  if k<>'owner' then raise exception 'Not authorized';end if;
  select c.name into bulk_class from public.classes c where c.name=btrim(p_payload->>'class_name') and c.status='active';
  if not found then raise exception 'Select a current Lesson Log class';end if;
  if jsonb_typeof(p_payload->'ids') is distinct from 'array' then raise exception 'Select homework cards to archive';end if;
  if jsonb_array_length(p_payload->'ids') not between 1 and 1000 then raise exception 'Select 1–1000 homework cards';end if;
  select array_agg(distinct x::uuid order by x::uuid) into bulk_ids from jsonb_array_elements_text(p_payload->'ids') x;
  if cardinality(bulk_ids)<>jsonb_array_length(p_payload->'ids') or array_position(bulk_ids,null) is not null then
   raise exception 'Invalid homework card selection';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('homework_pilot:'||uid::text,0));
  bulk_prefix:=bulk_class||' · Homework · ';
  select coalesce(array_agg(p.id order by p.id),'{}'::uuid[]),
         coalesce(array_agg(p.id order by p.id) filter(where p.state<>'archived'),'{}'::uuid[])
    into bulk_found,bulk_archived
  from homework_pilot.packages p
  where p.id=any(bulk_ids) and p.created_by=uid and classwork_pilot.is_homework(p.id)
    and (starts_with(p.title,bulk_prefix) or (
      lower(btrim(bulk_class))='test' and strpos(p.title,' · Homework · ')=0
      and exists(select 1 from homework_pilot.recipients r where r.package_id=p.id)
      and not exists(select 1 from homework_pilot.recipients r where r.package_id=p.id
        and encode(sha256(convert_to(r.student_id::text,'UTF8')),'hex') not in
          ('52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7','1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767'))
    ));
  if bulk_found<>bulk_ids then raise exception 'Only homework cards for the selected class can be archived';end if;
  foreach bulk_pkg in array bulk_archived loop
   perform public.homework_pilot_v1('archive',jsonb_build_object('id',bulk_pkg));
  end loop;
  return jsonb_build_object('allowed',true,'success',true,'class_name',bulk_class,'archived',cardinality(bulk_archived));
 elsif p_action='review_class' then
  if k<>'owner' then raise exception 'Not authorized';end if;
  select c.name into bulk_class from public.classes c where c.name=btrim(p_payload->>'class_name') and c.status='active';
  if not found then raise exception 'Select a current Lesson Log class';end if;
  perform pg_advisory_xact_lock(hashtextextended('homework_pilot:'||uid::text,0));
  bulk_prefix:=bulk_class||' · Homework · ';
  update homework_pilot.recipients r set reviewed_at=now(),reviewed_by=uid
  from homework_pilot.packages p
  where p.id=r.package_id and p.created_by=uid and p.state='published' and classwork_pilot.is_homework(p.id)
    and r.reviewed_at is null and r.excused_at is null
    and (starts_with(p.title,bulk_prefix) or (
      lower(btrim(bulk_class))='test' and strpos(p.title,' · Homework · ')=0
      and not exists(select 1 from homework_pilot.recipients lr where lr.package_id=p.id
        and encode(sha256(convert_to(lr.student_id::text,'UTF8')),'hex') not in
          ('52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7','1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767'))
    ))
    and (p.due_at<=now() or r.completed_at is not null or (
      exists(select 1 from homework_pilot.activities a where a.package_id=p.id)
      and not exists(select 1 from homework_pilot.activities a where a.package_id=p.id and (case when a.start_mode='fresh'
        then not exists(select 1 from homework_pilot.activity_completion c where c.activity_id=a.id and c.student_id=r.student_id)
        else (select coalesce((g->>'total')::int,0)=0 or coalesce((g->>'done')::int,0)<coalesce((g->>'total')::int,0)
              from homework_pilot.native_progress(a.native_assignment_id,r.student_id) g)
        end))
    ));
  get diagnostics bulk_checked=row_count;
  return jsonb_build_object('allowed',true,'success',true,'class_name',bulk_class,'checked',bulk_checked);
 elsif p_action in ('publish','preview','archive','review','excuse') then
  if k<>'owner' then raise exception 'Not authorized';end if;
  perform pg_advisory_xact_lock(hashtextextended('homework_pilot:'||uid::text,0));
  pkg:=(p_payload->>'id')::uuid;
  select state into state_value from homework_pilot.packages where id=pkg and created_by=uid and classwork_pilot.is_homework(pkg) for update;
  if not found then raise exception 'Package not found';end if;
  if p_action='publish' then
   if state_value='published' then return jsonb_build_object('allowed',true,'success',true,'duplicate',true);end if;
   if state_value<>'draft' and state_value<>'preview' then raise exception 'Package cannot be published';end if;
   if exists(select 1 from homework_pilot.packages p where p.id=pkg and p.due_at<=now()) then raise exception 'Deadline has passed';end if;
   if exists(select 1 from homework_pilot.activities a where a.package_id=pkg and a.start_mode='fresh' and (case when a.app='talking' then a.book_id is null or a.unit_id is null or a.required_modes<>ARRAY['structured'] or a.targets<>'[]'::jsonb or (select count(distinct q.question_id) from public.free_talking_question_registry q where q.book_id=a.book_id and q.unit_id=a.unit_id)<>8 when a.app='writing' and a.required_modes=ARRAY['sentence_writing'] then a.book_id is null or a.unit_id is null or a.targets<>'[]'::jsonb or length(a.title)>120 when a.app='writing' then a.book_id is not null or a.unit_id is not null or length(a.title)>120 or not coalesce(homework_pilot.valid_writing(a.targets,a.required_modes),false) else a.book_id is null or a.unit_id is null or case a.app when 'word' then not homework_pilot.valid_word_targets(a.targets,a.required_modes) when 'sentence' then not homework_pilot.valid_sentence_targets(a.targets,a.required_modes) when 'grammar' then not homework_pilot.valid_grammar(a.book_id,a.targets,a.required_modes) else true end end)) then raise exception 'Choose a supported unit or writing prompt and valid practice modes';end if;
   if exists(select 1 from homework_pilot.activities a join homework_pilot.recipients r on r.package_id=a.package_id where a.package_id=pkg and a.app='writing' and a.required_modes<>ARRAY['sentence_writing'] and not exists(
     select 1 from public.class_enrollments ce join public.class_book_assignments ba on ba.class_id=ce.class_id where ce.student_id=r.student_id and ce.status='active' and ba.status='active' and ba.catalog_level ~ '^[0-9]+$' and ba.catalog_level::int>=4
   )) then raise exception 'Diary and Topic Writing require Writing Genius level 4 access for every selected student';end if;
   if exists(select 1 from homework_pilot.activities a join homework_pilot.recipients r on r.package_id=a.package_id join homework_pilot.packages p on p.id=a.package_id join public.homework_assignments h on h.id=a.native_assignment_id where a.package_id=pkg and (not coalesce((homework_pilot.native_progress(h.id,r.student_id)->>'available')::boolean,false) or (h.source_type='sentence_genius' and h.due_at<p.due_at))) then raise exception 'Native mission is unavailable or expires before the package deadline';end if;
   if exists(select 1 from homework_pilot.activities a join homework_pilot.recipients r on r.package_id=a.package_id where a.package_id=pkg and a.start_mode='continue' and (a.native_assignment_id is null or not exists(select 1 from public.homework_assignments h where h.id=a.native_assignment_id))) then raise exception 'Native mission no longer exists';end if;
   if exists(select 1 from homework_pilot.activities a join homework_pilot.recipients r on r.package_id=a.package_id join homework_pilot.activities other on other.native_assignment_id=a.native_assignment_id and other.package_id<>pkg join homework_pilot.packages op on op.id=other.package_id and op.state='published' join homework_pilot.recipients rr on rr.package_id=other.package_id and rr.student_id=r.student_id where a.package_id=pkg and rr.excused_at is null) then raise exception 'This mission is already in another active homework package';end if;
   update homework_pilot.packages set state='published',published_at=now() where id=pkg;
  elsif p_action='preview' then
   if state_value<>'draft' then raise exception 'Only drafts can be previewed';end if;
   update homework_pilot.packages set state='preview' where id=pkg;
  elsif p_action='archive' then
   if state_value='published' then
    insert into homework_pilot.archived_progress(activity_id,student_id,progress)
    select a.id,r.student_id,case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) when 'writing' then homework_pilot.writing_progress(a.id,r.student_id) when 'talking' then homework_pilot.talking_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end
    from homework_pilot.activities a join homework_pilot.recipients r on r.package_id=a.package_id where a.package_id=pkg
    on conflict(activity_id,student_id) do nothing;
   end if;
   update homework_pilot.packages set state='archived' where id=pkg;
  else
   student:=(p_payload->>'student_id')::uuid;
   if p_action='review' then update homework_pilot.recipients set reviewed_at=now(),reviewed_by=uid where package_id=pkg and student_id=student;
   else update homework_pilot.recipients set excused_at=now() where package_id=pkg and student_id=student;end if;
   if not found then raise exception 'Recipient not found';end if;
  end if;
  return jsonb_build_object('allowed',true,'success',true);
 elsif p_action<>'summary' then raise exception 'Unknown action';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'teacher_name',(select nullif(btrim(pr.name),'') from public.profiles pr where pr.id=p.created_by),'lesson_date',p.lesson_date,'due_at',p.due_at,'state',p.state,'recipients',(
   select coalesce(jsonb_agg(jsonb_build_object('id',r.student_id,'name',pr.name,'reviewed_at',r.reviewed_at,'excused_at',r.excused_at,'completed_at',r.completed_at,'activities',(
    select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'app',a.app,'title',a.title,'start_mode',a.start_mode,'native_assignment_id',a.native_assignment_id,'book_id',a.book_id,'unit_id',a.unit_id,'required_modes',a.required_modes,'lesson_progress',case when a.start_mode='fresh' and k='student' then classwork_pilot.lesson_progress(a.id,r.student_id) end,'progress',case when p.state='published' then case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) when 'writing' then homework_pilot.writing_progress(a.id,r.student_id) when 'talking' then homework_pilot.talking_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end when p.state='archived' then coalesce((select ap.progress from homework_pilot.archived_progress ap where ap.activity_id=a.id and ap.student_id=r.student_id),jsonb_build_object('available',false,'done',0,'total',0,'percent',0)) else jsonb_build_object('available',false,'done',0,'total',0,'percent',0) end) order by a.position),'[]'::jsonb)
    from homework_pilot.activities a where a.package_id=p.id
   )) order by pr.name),'[]'::jsonb) from homework_pilot.recipients r join public.profiles pr on pr.id=r.student_id where r.package_id=p.id and (k in ('owner','viewer') or r.student_id=uid)
 )) order by p.created_at desc),'[]'::jsonb) into result
 from homework_pilot.packages p where classwork_pilot.is_homework(p.id) and ((k in ('owner','viewer') and p.created_by=scope_uid) or (k='student' and p.state in ('published','preview') and exists(select 1 from homework_pilot.recipients r where r.package_id=p.id and r.student_id=uid)));
 return jsonb_build_object('allowed',true,'kind',k,'packages',result,'students',case when k in ('owner','viewer') then (select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'class',p.class) order by p.name) from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.kind='student' and p.approved) else '[]'::jsonb end,
 'missions',case when k in ('owner','viewer') then (select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'title',h.title,'class',h.class,'app',case h.source_type when 'vocab_study' then 'word' else 'sentence' end,'due_at',h.due_at,'target_student_ids',h.list_meta->'target_student_ids') order by h.created_at desc),'[]'::jsonb) from public.homework_assignments h where lower(h.class)='test' and h.source_type in ('vocab_study','sentence_genius') and h.active and h.status='active' and h.ended_at is null and h.start_at<=now() and (h.source_type<>'sentence_genius' or h.due_at is null or h.due_at>=now())) else '[]'::jsonb end);
end$function$;
CREATE OR REPLACE FUNCTION classwork_pilot.activity_progress(p_activity uuid, p_student uuid, p_app text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select case p_app when 'word' then homework_pilot.word_progress(p_activity,p_student)
  when 'sentence' then homework_pilot.sentence_progress(p_activity,p_student)
  when 'grammar' then homework_pilot.grammar_progress(p_activity,p_student)
  when 'writing' then homework_pilot.writing_progress(p_activity,p_student)
  when 'talking' then homework_pilot.talking_progress(p_activity,p_student) end
$function$;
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
      if activity->>'app'='talking' then
        if activity - 'app' - 'mode' - 'unit' <> '{}'::jsonb or coalesce(activity->>'mode','')<>'structured' or jsonb_typeof(activity->'unit') is distinct from 'number'
          or coalesce(activity->>'unit','') !~ '^[123]$' then raise exception 'Choose a Structured Speaking unit';end if;
        chosen_unit:=(activity->>'unit')::integer;
        activity_id:='talking-structured-u'||chosen_unit;
        if exists(select 1 from jsonb_array_elements(built) a where a->>'id'=activity_id) then raise exception 'Classwork activities cannot repeat';end if;
        built:=built||jsonb_build_array(jsonb_build_object('id',activity_id,'app','talking','title','Free Talking Genius','detail','Structured Speaking · Oxford Buzz 4 · Unit '||chosen_unit));
        continue;
      end if;
      if activity->>'app'='writing' and activity->>'kind'='sentence_writing' then
        if activity - 'app' - 'kind' - 'unit' <> '{}'::jsonb or jsonb_typeof(activity->'unit') is distinct from 'number'
          or coalesce(activity->>'unit','') !~ '^[123]$' then raise exception 'Choose a Sentence Writing unit';end if;
        chosen_unit:=(activity->>'unit')::integer;
        activity_id:='writing-sentence-u'||chosen_unit;
        if exists(select 1 from jsonb_array_elements(built) a where a->>'id'=activity_id) then raise exception 'Classwork activities cannot repeat';end if;
        built:=built||jsonb_build_array(jsonb_build_object('id',activity_id,'app','writing','title','Writing Genius','detail','Sentence Writing · Oxford Buzz 4 · Unit '||chosen_unit));
        continue;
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
$function$;
