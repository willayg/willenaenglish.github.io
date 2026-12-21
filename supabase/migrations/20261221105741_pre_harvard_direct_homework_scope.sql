-- Keep already-published work: to pause, set enabled=false for Pre-Harvard in homework_pilot.class_rollout; retain student access and recipient rows.
DO $baseline$ BEGIN IF pg_get_functiondef('public.homework_pilot_v1(text,jsonb)'::regprocedure) IS DISTINCT FROM $previous$CREATE OR REPLACE FUNCTION public.homework_pilot_v1(p_action text DEFAULT 'summary'::text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare reminder_login_at timestamptz; reminder_sid text; uid uuid:=auth.uid(); scope_uid uuid:=uid; k text; pkg uuid; student uuid; recs uuid[]; v_activity jsonb; pos int:=0; deadline timestamptz; mode text; app text; ttl text; result jsonb; state_value text; ldate date; bulk_class text; bulk_prefix text; bulk_checked integer; bulk_ids uuid[]; bulk_found uuid[]; bulk_archived uuid[]; bulk_pkg uuid;
begin
 select x.kind into k from homework_pilot.access x join public.profiles p on p.id=x.user_id
 where x.user_id=uid and p.approved and ((x.kind='owner' and p.role='admin' and p.is_owner) or (x.kind='student' and p.role='student'));
 if k is null and (uid='30240ad2-a402-4158-a8a9-aece75b10fca'::uuid or (uid='3a84b9ed-fdf2-4f40-b7e9-d37665023792'::uuid and exists(select 1 from public.profiles owner_p where owner_p.id=uid and owner_p.is_owner))) and exists(select 1 from public.profiles pr where pr.id=uid and pr.approved and pr.role='admin') then
  select a.user_id into scope_uid from homework_pilot.access a join public.profiles pr on pr.id=a.user_id where a.user_id='abdf7489-55ff-4acd-9a15-1919076064ba'::uuid and a.kind='owner' and pr.approved and pr.role='admin' and pr.is_owner;
  if scope_uid is not null then k:='viewer';end if;
 end if;
 if k is null then return jsonb_build_object('allowed',false);end if;
 if k='viewer' and p_action not in ('summary','badge','legacy_class') then raise exception 'Read-only homework pilot access';end if;
 if p_action='legacy_class' then
  if k not in ('owner','viewer') then raise exception 'Not authorized' using errcode='42501';end if;
  select c.name into bulk_class from public.classes c where c.name=btrim(p_payload->>'class_name') and c.status='active';
  if not found then raise exception 'Select a current Lesson Log class';end if;
  return (with roster as materialized (
   select distinct pr.id from public.class_enrollments ce join public.classes c on c.id=ce.class_id
   join public.profiles pr on pr.id=ce.student_id join homework_pilot.access x on x.user_id=pr.id and x.kind='student'
   where c.name=bulk_class and c.status='active' and ce.status='active' and pr.role='student' and pr.approved and not coalesce(pr.is_ghost,false)
  ), candidates as materialized(
   select h.id,h.class,h.source_type,h.title,h.created_at,h.due_at,h.list_meta,h.list_key
   from public.homework_assignments h
   where h.class=bulk_class and h.status='active' and h.active is distinct from false and h.ended_at is null and h.start_at<=now()
     and h.created_at>=now()-interval '180 days' and h.created_at<=now()
     and h.source_type in('vocab_study','sentence_genius','grammar_books','writing_genius','puzzles','free_talking_genius','wordlist','english_arcade','arcade','saved_game','grammar','phonics')
   order by h.created_at desc,h.id limit 101
  ), pairs as materialized (
   select h.*,r.id as student_id from (select * from candidates order by created_at desc,id limit 100) h cross join roster r
   where public.homework_recipient_matches_v1(h.list_meta,r.id)
     and not exists(select 1 from homework_pilot.recipients hp join homework_pilot.packages p on p.id=hp.package_id
      join homework_pilot.activities a on a.package_id=p.id where hp.student_id=r.id and hp.excused_at is null
      and p.state='published' and classwork_pilot.is_homework(p.id) and a.start_mode='continue' and a.native_assignment_id=h.id)
  ), legacy as (
   select h.student_id,h.id::text as id,h.title,(h.created_at at time zone 'Asia/Seoul')::date as lesson_date,h.due_at,
    case h.source_type when 'vocab_study' then 'Word Genius' when 'sentence_genius' then 'Sentence Genius'
     when 'grammar_books' then 'Grammar Genius' when 'writing_genius' then 'Writing Genius' when 'puzzles' then 'Puzzles'
     when 'free_talking_genius' then 'Free Talking Genius' else 'English Arcade' end as app,
    case when h.source_type in('vocab_study','sentence_genius') then homework_pilot.native_progress(h.id,h.student_id)
     when h.source_type='grammar_books' then (
      select jsonb_build_object('done',coalesce(sum(least(per_mode,coalesce(g.done,0))),0),'total',count(*)*per_mode)
      from jsonb_array_elements_text(case when jsonb_typeof(h.list_meta->'required_modes')='array' then h.list_meta->'required_modes' else '[]'::jsonb end) modes(mode)
      cross join lateral (select case when h.list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end as per_mode) maxes
      left join lateral (select max(coalesce(c.correct_count,0)) done from public.grammar_book_homework_completions c where c.assignment_id=h.id and c.student_id=h.student_id and c.mode=modes.mode) g on true
      group by per_mode) else null end as progress from pairs h
   union all
   select e.student_id,'writing-draft:'||e.id,e.title,(a.updated_at at time zone 'Asia/Seoul')::date,null::timestamptz,
    'Writing Genius',null::jsonb
   from roster r join public.writing_genius_entries e on e.student_id=r.id
   join public.writing_genius_draft_assessments a on a.entry_id=e.id and a.student_id=r.id and a.teacher_id=scope_uid
   where e.kind in('diary','topic') and e.status='draft' and a.finish_mission and a.updated_at>=now()-interval '180 days'
  )
  select jsonb_build_object('allowed',true,'kind',k,'rows',coalesce((select jsonb_agg(to_jsonb(l) order by l.lesson_date desc,l.id) from legacy l),'[]'::jsonb),
    'limited',(select count(*)>100 from candidates)));
 end if;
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
 elsif p_action='remind' then
  if k<>'owner' then raise exception 'Not authorized';end if;
  pkg:=(p_payload->>'id')::uuid;
  student:=(p_payload->>'student_id')::uuid;
  if pkg is null or student is null then raise exception 'Choose assigned homework and a student';end if;
  select p.state into state_value from homework_pilot.packages p
  where p.id=pkg and p.created_by=uid and classwork_pilot.is_homework(p.id) for update;
  if not found or state_value<>'published' then raise exception 'Homework is not published for this account';end if;
  if not exists(select 1 from homework_pilot.recipients r join homework_pilot.access ax on ax.user_id=r.student_id and ax.kind='student'
    join public.profiles pr on pr.id=r.student_id and pr.approved and pr.role='student'
    where r.package_id=pkg and r.student_id=student and r.excused_at is null and r.completed_at is null
      and exists(select 1 from homework_pilot.activities a where a.package_id=pkg and case
        when a.start_mode='fresh' then not exists(select 1 from homework_pilot.activity_completion ac where ac.activity_id=a.id and ac.student_id=student)
        else (select coalesce((g->>'available')::boolean,false) and coalesce((g->>'total')::int,0)>coalesce((g->>'done')::int,0)
              from homework_pilot.native_progress(a.native_assignment_id,student) as m(g)) end))
  then raise exception 'Only unfinished, assigned homework can be reminded';end if;
  update homework_pilot.recipients r set reminded_at=clock_timestamp()
   where r.package_id=pkg and r.student_id=student and r.excused_at is null and r.completed_at is null
     and (r.reminded_at is null or r.reminded_at<clock_timestamp()-interval '10 seconds');
  return jsonb_build_object('allowed',true,'success',true);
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
   select coalesce(jsonb_agg(jsonb_build_object('id',r.student_id,'name',pr.name,'reviewed_at',r.reviewed_at,'excused_at',r.excused_at,'completed_at',r.completed_at,'reminded_at',r.reminded_at,'activities',(
    select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'app',a.app,'title',a.title,'start_mode',a.start_mode,'native_assignment_id',a.native_assignment_id,'book_id',a.book_id,'unit_id',a.unit_id,'required_modes',a.required_modes,'lesson_progress',case when a.start_mode='fresh' and k='student' then classwork_pilot.lesson_progress(a.id,r.student_id) end,'progress',case when p.state='published' then case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) when 'writing' then homework_pilot.writing_progress(a.id,r.student_id) when 'talking' then homework_pilot.talking_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end when p.state='archived' then coalesce((select ap.progress from homework_pilot.archived_progress ap where ap.activity_id=a.id and ap.student_id=r.student_id),jsonb_build_object('available',false,'done',0,'total',0,'percent',0)) else jsonb_build_object('available',false,'done',0,'total',0,'percent',0) end) order by a.position),'[]'::jsonb)
    from homework_pilot.activities a where a.package_id=p.id
   )) order by pr.name),'[]'::jsonb) from homework_pilot.recipients r join public.profiles pr on pr.id=r.student_id where r.package_id=p.id and (k in ('owner','viewer') or r.student_id=uid)
 )) order by p.created_at desc),'[]'::jsonb) into result
 from homework_pilot.packages p where classwork_pilot.is_homework(p.id) and ((k in ('owner','viewer') and p.created_by=scope_uid) or (k='student' and p.state in ('published','preview') and exists(select 1 from homework_pilot.recipients r where r.package_id=p.id and r.student_id=uid)));
 if k='student' and exists(select 1 from jsonb_array_elements(result) pkg_row cross join lateral jsonb_array_elements(pkg_row->'recipients') rec where rec->>'reminded_at' is not null) then
  reminder_sid:=auth.jwt()->>'session_id';
  if reminder_sid ~ '^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$' then
   select s.created_at into reminder_login_at from auth.sessions s where s.id=reminder_sid::uuid and s.user_id=uid;
  end if;
 end if;
 return jsonb_build_object('allowed',true,'kind',k,'homework_reminders_enabled',k='owner','reminder_login_at',reminder_login_at,'packages',result,'students',case when k in ('owner','viewer') then (select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'class',p.class) order by p.name) from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.kind='student' and p.approved) else '[]'::jsonb end,
 'missions',case when k in ('owner','viewer') then (select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'title',h.title,'class',h.class,'app',case h.source_type when 'vocab_study' then 'word' else 'sentence' end,'due_at',h.due_at,'target_student_ids',h.list_meta->'target_student_ids') order by h.created_at desc),'[]'::jsonb) from public.homework_assignments h where lower(h.class)='test' and h.source_type in ('vocab_study','sentence_genius') and h.active and h.status='active' and h.ended_at is null and h.start_at<=now() and (h.source_type<>'sentence_genius' or h.due_at is null or h.due_at>=now())) else '[]'::jsonb end);
end$function$
$previous$ THEN RAISE EXCEPTION 'Homework publisher changed since validation'; END IF; END $baseline$;
-- Owner-only, class-scoped direct Homework. Classwork remains Test A/B.
CREATE TABLE homework_pilot.class_rollout(
 class_id uuid PRIMARY KEY REFERENCES public.classes(id),
 owner_id uuid NOT NULL REFERENCES public.profiles(id),
 enabled boolean NOT NULL DEFAULT false
);
ALTER TABLE homework_pilot.class_rollout ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON homework_pilot.class_rollout FROM PUBLIC, anon, authenticated;
ALTER TABLE homework_pilot.packages ADD COLUMN rollout_class_id uuid REFERENCES homework_pilot.class_rollout(class_id);
CREATE FUNCTION homework_pilot.rollout_recipient(p_class uuid,p_student uuid)
RETURNS boolean LANGUAGE sql STABLE SET search_path TO '' AS $roster$
 SELECT EXISTS(
  SELECT 1 FROM public.class_enrollments e JOIN public.profiles p ON p.id=e.student_id
   JOIN homework_pilot.access a ON a.user_id=p.id AND a.kind='student'
  WHERE e.class_id=p_class AND e.student_id=p_student AND e.status='active' AND e.ended_at IS NULL AND e.started_at<=now()
   AND p.approved AND p.role='student' AND NOT coalesce(p.is_ghost,false)
 )
$roster$;
REVOKE ALL ON FUNCTION homework_pilot.rollout_recipient(uuid,uuid) FROM PUBLIC, anon, authenticated;
INSERT INTO homework_pilot.class_rollout(class_id,owner_id) VALUES ('778f4eca-7aac-4e67-8275-a57dd6221a2d','abdf7489-55ff-4acd-9a15-1919076064ba');
CREATE OR REPLACE FUNCTION public.homework_pilot_v1(p_action text DEFAULT 'summary'::text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare reminder_login_at timestamptz; reminder_sid text; uid uuid:=auth.uid(); scope_uid uuid:=uid; k text; pkg uuid; student uuid; recs uuid[]; v_activity jsonb; pos int:=0; deadline timestamptz; mode text; app text; ttl text; result jsonb; state_value text; ldate date; bulk_class text; bulk_prefix text; bulk_checked integer; bulk_ids uuid[]; bulk_found uuid[]; bulk_archived uuid[]; bulk_pkg uuid; rollout_id uuid;
begin
 select x.kind into k from homework_pilot.access x join public.profiles p on p.id=x.user_id
 where x.user_id=uid and p.approved and ((x.kind='owner' and p.role='admin' and p.is_owner) or (x.kind='student' and p.role='student'));
 if k is null and (uid='30240ad2-a402-4158-a8a9-aece75b10fca'::uuid or (uid='3a84b9ed-fdf2-4f40-b7e9-d37665023792'::uuid and exists(select 1 from public.profiles owner_p where owner_p.id=uid and owner_p.is_owner))) and exists(select 1 from public.profiles pr where pr.id=uid and pr.approved and pr.role='admin') then
  select a.user_id into scope_uid from homework_pilot.access a join public.profiles pr on pr.id=a.user_id where a.user_id='abdf7489-55ff-4acd-9a15-1919076064ba'::uuid and a.kind='owner' and pr.approved and pr.role='admin' and pr.is_owner;
  if scope_uid is not null then k:='viewer';end if;
 end if;
 if k is null then return jsonb_build_object('allowed',false);end if;
 if k='viewer' and p_action not in ('summary','badge','legacy_class') then raise exception 'Read-only homework pilot access';end if;
 if p_action='legacy_class' then
  if k not in ('owner','viewer') then raise exception 'Not authorized' using errcode='42501';end if;
  select c.name into bulk_class from public.classes c where c.name=btrim(p_payload->>'class_name') and c.status='active';
  if not found then raise exception 'Select a current Lesson Log class';end if;
  return (with roster as materialized (
   select distinct pr.id from public.class_enrollments ce join public.classes c on c.id=ce.class_id
   join public.profiles pr on pr.id=ce.student_id join homework_pilot.access x on x.user_id=pr.id and x.kind='student'
   where c.name=bulk_class and c.status='active' and ce.status='active' and pr.role='student' and pr.approved and not coalesce(pr.is_ghost,false)
  ), candidates as materialized(
   select h.id,h.class,h.source_type,h.title,h.created_at,h.due_at,h.list_meta,h.list_key
   from public.homework_assignments h
   where h.class=bulk_class and h.status='active' and h.active is distinct from false and h.ended_at is null and h.start_at<=now()
     and h.created_at>=now()-interval '180 days' and h.created_at<=now()
     and h.source_type in('vocab_study','sentence_genius','grammar_books','writing_genius','puzzles','free_talking_genius','wordlist','english_arcade','arcade','saved_game','grammar','phonics')
   order by h.created_at desc,h.id limit 101
  ), pairs as materialized (
   select h.*,r.id as student_id from (select * from candidates order by created_at desc,id limit 100) h cross join roster r
   where public.homework_recipient_matches_v1(h.list_meta,r.id)
     and not exists(select 1 from homework_pilot.recipients hp join homework_pilot.packages p on p.id=hp.package_id
      join homework_pilot.activities a on a.package_id=p.id where hp.student_id=r.id and hp.excused_at is null
      and p.state='published' and classwork_pilot.is_homework(p.id) and a.start_mode='continue' and a.native_assignment_id=h.id)
  ), legacy as (
   select h.student_id,h.id::text as id,h.title,(h.created_at at time zone 'Asia/Seoul')::date as lesson_date,h.due_at,
    case h.source_type when 'vocab_study' then 'Word Genius' when 'sentence_genius' then 'Sentence Genius'
     when 'grammar_books' then 'Grammar Genius' when 'writing_genius' then 'Writing Genius' when 'puzzles' then 'Puzzles'
     when 'free_talking_genius' then 'Free Talking Genius' else 'English Arcade' end as app,
    case when h.source_type in('vocab_study','sentence_genius') then homework_pilot.native_progress(h.id,h.student_id)
     when h.source_type='grammar_books' then (
      select jsonb_build_object('done',coalesce(sum(least(per_mode,coalesce(g.done,0))),0),'total',count(*)*per_mode)
      from jsonb_array_elements_text(case when jsonb_typeof(h.list_meta->'required_modes')='array' then h.list_meta->'required_modes' else '[]'::jsonb end) modes(mode)
      cross join lateral (select case when h.list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end as per_mode) maxes
      left join lateral (select max(coalesce(c.correct_count,0)) done from public.grammar_book_homework_completions c where c.assignment_id=h.id and c.student_id=h.student_id and c.mode=modes.mode) g on true
      group by per_mode) else null end as progress from pairs h
   union all
   select e.student_id,'writing-draft:'||e.id,e.title,(a.updated_at at time zone 'Asia/Seoul')::date,null::timestamptz,
    'Writing Genius',null::jsonb
   from roster r join public.writing_genius_entries e on e.student_id=r.id
   join public.writing_genius_draft_assessments a on a.entry_id=e.id and a.student_id=r.id and a.teacher_id=scope_uid
   where e.kind in('diary','topic') and e.status='draft' and a.finish_mission and a.updated_at>=now()-interval '180 days'
  )
  select jsonb_build_object('allowed',true,'kind',k,'rows',coalesce((select jsonb_agg(to_jsonb(l) order by l.lesson_date desc,l.id) from legacy l),'[]'::jsonb),
    'limited',(select count(*)>100 from candidates)));
 end if;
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
  if nullif(btrim(p_payload->>'class_name'),'') is not null and lower(btrim(p_payload->>'class_name'))<>'test' then
   select r.class_id into rollout_id from homework_pilot.class_rollout r join public.classes c on c.id=r.class_id
    where r.owner_id=uid and r.enabled and c.status='active' and c.name=btrim(p_payload->>'class_name') for share of r;
   if rollout_id is null then raise exception 'Online Homework publishing is not enabled for this class';end if;
   if coalesce(cardinality(recs),0) not between 1 and 5 or exists(
     select 1 from unnest(recs) r(student_id) where not homework_pilot.rollout_recipient(rollout_id,r.student_id)
   ) then raise exception 'Choose eligible students from this Lesson Log class';end if;
  else
  if coalesce(cardinality(recs),0) not between 1 and 2 or exists(select 1 from unnest(recs) r where not exists(select 1 from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.user_id=r and x.kind='student' and p.approved and p.role='student' and lower(btrim(p.class))='test')) then raise exception 'Only the two approved pilot students may be assigned';end if;
  end if;
  if jsonb_typeof(p_payload->'activities') is distinct from 'array' or jsonb_array_length(p_payload->'activities') not between 1 and 10 then raise exception 'Choose 1–10 activities';end if;
  insert into homework_pilot.packages(created_by,title,lesson_date,due_at,request_id,rollout_class_id) values(uid,ttl,ldate,deadline,nullif(p_payload->>'request_id','')::uuid,rollout_id) returning id into pkg;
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
 elsif p_action='remind' then
  if k<>'owner' then raise exception 'Not authorized';end if;
  pkg:=(p_payload->>'id')::uuid;
  student:=(p_payload->>'student_id')::uuid;
  if pkg is null or student is null then raise exception 'Choose assigned homework and a student';end if;
  select p.state into state_value from homework_pilot.packages p
  where p.id=pkg and p.created_by=uid and classwork_pilot.is_homework(p.id) for update;
  if not found or state_value<>'published' then raise exception 'Homework is not published for this account';end if;
  if not exists(select 1 from homework_pilot.recipients r join homework_pilot.access ax on ax.user_id=r.student_id and ax.kind='student'
    join public.profiles pr on pr.id=r.student_id and pr.approved and pr.role='student'
    where r.package_id=pkg and r.student_id=student and r.excused_at is null and r.completed_at is null
      and exists(select 1 from homework_pilot.activities a where a.package_id=pkg and case
        when a.start_mode='fresh' then not exists(select 1 from homework_pilot.activity_completion ac where ac.activity_id=a.id and ac.student_id=student)
        else (select coalesce((g->>'available')::boolean,false) and coalesce((g->>'total')::int,0)>coalesce((g->>'done')::int,0)
              from homework_pilot.native_progress(a.native_assignment_id,student) as m(g)) end))
  then raise exception 'Only unfinished, assigned homework can be reminded';end if;
  update homework_pilot.recipients r set reminded_at=clock_timestamp()
   where r.package_id=pkg and r.student_id=student and r.excused_at is null and r.completed_at is null
     and (r.reminded_at is null or r.reminded_at<clock_timestamp()-interval '10 seconds');
  return jsonb_build_object('allowed',true,'success',true);
 elsif p_action in ('publish','preview','archive','review','excuse') then
  if k<>'owner' then raise exception 'Not authorized';end if;
  perform pg_advisory_xact_lock(hashtextextended('homework_pilot:'||uid::text,0));
  pkg:=(p_payload->>'id')::uuid;
  select state,rollout_class_id into state_value,rollout_id from homework_pilot.packages where id=pkg and created_by=uid and classwork_pilot.is_homework(pkg) for update;
  if not found then raise exception 'Package not found';end if;
  if p_action='publish' then
   if state_value='published' then return jsonb_build_object('allowed',true,'success',true,'duplicate',true);end if;
   if rollout_id is not null then
    perform 1 from homework_pilot.class_rollout r join public.classes c on c.id=r.class_id
     where r.class_id=rollout_id and r.owner_id=uid and r.enabled and c.status='active' for share of r;
    if not found then raise exception 'Online Homework publishing is paused for this class';end if;
    if not exists(select 1 from homework_pilot.recipients r where r.package_id=pkg)
     or exists(select 1 from homework_pilot.recipients r where r.package_id=pkg and not homework_pilot.rollout_recipient(rollout_id,r.student_id))
    then raise exception 'One or more selected students are no longer eligible for this class';end if;
   end if;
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
   select coalesce(jsonb_agg(jsonb_build_object('id',r.student_id,'name',pr.name,'reviewed_at',r.reviewed_at,'excused_at',r.excused_at,'completed_at',r.completed_at,'reminded_at',r.reminded_at,'activities',(
    select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'app',a.app,'title',a.title,'start_mode',a.start_mode,'native_assignment_id',a.native_assignment_id,'book_id',a.book_id,'unit_id',a.unit_id,'required_modes',a.required_modes,'lesson_progress',case when a.start_mode='fresh' and k='student' then classwork_pilot.lesson_progress(a.id,r.student_id) end,'progress',case when p.state='published' then case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) when 'writing' then homework_pilot.writing_progress(a.id,r.student_id) when 'talking' then homework_pilot.talking_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end when p.state='archived' then coalesce((select ap.progress from homework_pilot.archived_progress ap where ap.activity_id=a.id and ap.student_id=r.student_id),jsonb_build_object('available',false,'done',0,'total',0,'percent',0)) else jsonb_build_object('available',false,'done',0,'total',0,'percent',0) end) order by a.position),'[]'::jsonb)
    from homework_pilot.activities a where a.package_id=p.id
   )) order by pr.name),'[]'::jsonb) from homework_pilot.recipients r join public.profiles pr on pr.id=r.student_id where r.package_id=p.id and (k in ('owner','viewer') or r.student_id=uid)
 )) order by p.created_at desc),'[]'::jsonb) into result
 from homework_pilot.packages p where classwork_pilot.is_homework(p.id) and ((k in ('owner','viewer') and p.created_by=scope_uid) or (k='student' and p.state in ('published','preview') and exists(select 1 from homework_pilot.recipients r where r.package_id=p.id and r.student_id=uid)));
 if k='student' and exists(select 1 from jsonb_array_elements(result) pkg_row cross join lateral jsonb_array_elements(pkg_row->'recipients') rec where rec->>'reminded_at' is not null) then
  reminder_sid:=auth.jwt()->>'session_id';
  if reminder_sid ~ '^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$' then
   select s.created_at into reminder_login_at from auth.sessions s where s.id=reminder_sid::uuid and s.user_id=uid;
  end if;
 end if;
 return jsonb_build_object('allowed',true,'kind',k,'class_publish_enabled',k='owner' and exists(select 1 from homework_pilot.class_rollout r join public.classes c on c.id=r.class_id where r.owner_id=uid and r.enabled and c.status='active' and c.name=btrim(p_payload->>'class_name')),'homework_reminders_enabled',k='owner','reminder_login_at',reminder_login_at,'packages',result,'students',case when k in ('owner','viewer') then (select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'class',case when lower(btrim(p.class))='test' then 'Test' else btrim(p_payload->>'class_name') end) order by p.name) from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.kind='student' and p.approved and (lower(btrim(p.class))='test' or (k='owner' and exists(select 1 from homework_pilot.class_rollout r join public.classes c on c.id=r.class_id where r.owner_id=uid and c.name=btrim(p_payload->>'class_name') and homework_pilot.rollout_recipient(r.class_id,p.id))))) else '[]'::jsonb end,
 'missions',case when k in ('owner','viewer') then (select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'title',h.title,'class',h.class,'app',case h.source_type when 'vocab_study' then 'word' else 'sentence' end,'due_at',h.due_at,'target_student_ids',h.list_meta->'target_student_ids') order by h.created_at desc),'[]'::jsonb) from public.homework_assignments h where lower(h.class)='test' and h.source_type in ('vocab_study','sentence_genius') and h.active and h.status='active' and h.ended_at is null and h.start_at<=now() and (h.source_type<>'sentence_genius' or h.due_at is null or h.due_at>=now())) else '[]'::jsonb end);
end$function$
;