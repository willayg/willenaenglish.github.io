alter table public.writing_genius_entries add column pilot_homework_activity_id uuid references homework_pilot.activities(id);
-- Keep the daily diary limit for normal and legacy writing; a teacher-assigned
-- pilot diary is a separate entry, unique to that activity and recipient.
create unique index wg_pilot_homework_entry_uq on public.writing_genius_entries(pilot_homework_activity_id,student_id) where pilot_homework_activity_id is not null;
drop index public.writing_genius_one_diary_per_day;
create unique index writing_genius_one_diary_per_day on public.writing_genius_entries(student_id,writing_date) where kind='diary' and pilot_homework_activity_id is null;

alter table homework_pilot.activities drop constraint activities_app_check;
alter table homework_pilot.activities add constraint activities_app_check check(app in ('word','sentence','grammar','writing'));

create function homework_pilot.valid_writing(t jsonb,m text[]) returns boolean
language sql immutable set search_path to '' as $$
 select case when jsonb_typeof(t)='array' then
   jsonb_array_length(t)=1 and cardinality(m)=1 and coalesce(m[1] in ('diary','topic'),false) and
   jsonb_typeof(t->0->'prompt')='string' and char_length(btrim(t->0->>'prompt')) between 1 and 1500
 else false end;
$$;
revoke all on function homework_pilot.valid_writing(jsonb,text[]) from public,anon,authenticated;

create function homework_pilot.writing_progress(p_activity uuid,p_student uuid) returns jsonb
language sql stable set search_path to '' as $$
 select jsonb_build_object('available',true,'total',1,'done',case when finished then 1 else 0 end,'percent',case when finished then 100 else 0 end)
 from (select exists(select 1 from homework_pilot.activity_completion c where c.activity_id=p_activity and c.student_id=p_student) finished)s;
$$;
revoke all on function homework_pilot.writing_progress(uuid,uuid) from public,anon,authenticated;

create function homework_pilot.guard_writing_link() returns trigger
language plpgsql set search_path to '' as $$
begin
 if tg_op='INSERT' then
  if new.pilot_homework_activity_id is not null and current_user in ('anon','authenticated') then raise exception 'Open assigned writing from Online homework';end if;
 else
  if old.pilot_homework_activity_id is distinct from new.pilot_homework_activity_id then raise exception 'Writing homework links cannot change';end if;
  if old.pilot_homework_activity_id is not null and (
   old.id is distinct from new.id or old.student_id is distinct from new.student_id or old.kind is distinct from new.kind or
   old.prompt_key is distinct from new.prompt_key or old.prompt_text is distinct from new.prompt_text or old.writing_date is distinct from new.writing_date
  ) then raise exception 'Writing homework identity cannot change';end if;
 end if;
 return new;
end
$$;
revoke all on function homework_pilot.guard_writing_link() from public,anon,authenticated;
create trigger guard_writing_homework_link before insert or update on public.writing_genius_entries for each row execute function homework_pilot.guard_writing_link();
-- Existing Writing Genius policies remain unchanged for normal writing.
create policy wg_pilot_link_owner_update on public.writing_genius_entries as restrictive for update to authenticated
 using (pilot_homework_activity_id is null or student_id=(select auth.uid()))
 with check (pilot_homework_activity_id is null or student_id=(select auth.uid()));
create policy wg_pilot_link_server_insert on public.writing_genius_entries as restrictive for insert to authenticated
 with check (pilot_homework_activity_id is null);


create function public.homework_pilot_writing_v1(p_activity uuid) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); task homework_pilot.activities%rowtype; essay public.writing_genius_entries%rowtype;
begin
 if not exists(select 1 from homework_pilot.access x join public.profiles u on u.id=x.user_id where x.user_id=uid and x.kind='student' and u.role='student' and u.approved) then
  return jsonb_build_object('allowed',false,'reason','access');
 end if;
 select a.* into task from homework_pilot.activities a join homework_pilot.packages p on p.id=a.package_id
 join homework_pilot.recipients r on r.package_id=p.id and r.student_id=uid and r.excused_at is null
 where a.id=p_activity and a.app='writing' and a.start_mode='fresh' and p.state='published' and classwork_pilot.is_homework(p.id)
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
$$;
revoke all on function public.homework_pilot_writing_v1(uuid) from public,anon,authenticated;
grant execute on function public.homework_pilot_writing_v1(uuid) to authenticated;

create function homework_pilot.capture_writing_submission() returns trigger
language plpgsql security definer set search_path to '' as $$
declare pkg uuid;
begin
 if new.pilot_homework_activity_id is null or new.status<>'submitted' or old.status='submitted' or new.submitted_at is null then return new;end if;
 select p.id into pkg from homework_pilot.activities a join homework_pilot.packages p on p.id=a.package_id
 where a.id=new.pilot_homework_activity_id and a.app='writing' and a.required_modes[1]=new.kind and p.state='published' and classwork_pilot.is_homework(p.id)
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
$$;
revoke all on function homework_pilot.capture_writing_submission() from public,anon,authenticated;
create trigger capture_pilot_writing_submission after update of status on public.writing_genius_entries for each row when(new.pilot_homework_activity_id is not null and new.status='submitted' and old.status is distinct from new.status) execute function homework_pilot.capture_writing_submission();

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
   if exists(select 1 from homework_pilot.activities a where a.package_id=pkg and a.start_mode='fresh' and (case when a.app='writing' then a.book_id is not null or a.unit_id is not null or length(a.title)>120 or not coalesce(homework_pilot.valid_writing(a.targets,a.required_modes),false) else a.book_id is null or a.unit_id is null or case a.app when 'word' then not homework_pilot.valid_word_targets(a.targets,a.required_modes) when 'sentence' then not homework_pilot.valid_sentence_targets(a.targets,a.required_modes) when 'grammar' then not homework_pilot.valid_grammar(a.book_id,a.targets,a.required_modes) else true end end)) then raise exception 'Choose a supported unit or writing prompt and valid practice modes';end if;
   if exists(select 1 from homework_pilot.activities a join homework_pilot.recipients r on r.package_id=a.package_id where a.package_id=pkg and a.app='writing' and not exists(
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
    select a.id,r.student_id,case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) when 'writing' then homework_pilot.writing_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end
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
    select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'app',a.app,'title',a.title,'start_mode',a.start_mode,'native_assignment_id',a.native_assignment_id,'book_id',a.book_id,'unit_id',a.unit_id,'required_modes',a.required_modes,'lesson_progress',case when a.start_mode='fresh' and k='student' then classwork_pilot.lesson_progress(a.id,r.student_id) end,'progress',case when p.state='published' then case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) when 'writing' then homework_pilot.writing_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end when p.state='archived' then coalesce((select ap.progress from homework_pilot.archived_progress ap where ap.activity_id=a.id and ap.student_id=r.student_id),jsonb_build_object('available',false,'done',0,'total',0,'percent',0)) else jsonb_build_object('available',false,'done',0,'total',0,'percent',0) end) order by a.position),'[]'::jsonb)
    from homework_pilot.activities a where a.package_id=p.id
   )) order by pr.name),'[]'::jsonb) from homework_pilot.recipients r join public.profiles pr on pr.id=r.student_id where r.package_id=p.id and (k in ('owner','viewer') or r.student_id=uid)
 )) order by p.created_at desc),'[]'::jsonb) into result
 from homework_pilot.packages p where classwork_pilot.is_homework(p.id) and ((k in ('owner','viewer') and p.created_by=scope_uid) or (k='student' and p.state in ('published','preview') and exists(select 1 from homework_pilot.recipients r where r.package_id=p.id and r.student_id=uid)));
 return jsonb_build_object('allowed',true,'kind',k,'packages',result,'students',case when k in ('owner','viewer') then (select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'class',p.class) order by p.name) from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.kind='student' and p.approved) else '[]'::jsonb end,
 'missions',case when k in ('owner','viewer') then (select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'title',h.title,'class',h.class,'app',case h.source_type when 'vocab_study' then 'word' else 'sentence' end,'due_at',h.due_at,'target_student_ids',h.list_meta->'target_student_ids') order by h.created_at desc),'[]'::jsonb) from public.homework_assignments h where lower(h.class)='test' and h.source_type in ('vocab_study','sentence_genius') and h.active and h.status='active' and h.ended_at is null and h.start_at<=now() and (h.source_type<>'sentence_genius' or h.due_at is null or h.due_at>=now())) else '[]'::jsonb end);
end$function$;
