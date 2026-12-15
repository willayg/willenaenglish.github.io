
alter table classwork_pilot.sessions add column homework_package_id uuid unique references homework_pilot.packages(id),
  add column homework_transferred_at timestamptz;

create function classwork_pilot.is_homework(p_package uuid) returns boolean
language sql stable set search_path = '' as $f$
 select not exists(select 1 from classwork_pilot.sessions where homework_package_id=p_package and homework_transferred_at is null)
$f$;

create function classwork_pilot.practice_open(p_package uuid) returns boolean
language sql stable set search_path = '' as $f$
 select not exists(select 1 from classwork_pilot.sessions where homework_package_id=p_package and homework_transferred_at is null and (ended_at is not null or ends_at<=now()))
$f$;

create function classwork_pilot.lesson_progress(p_activity uuid,p_student uuid) returns jsonb
language sql stable set search_path = '' as $f$
 with a as (select * from homework_pilot.activities where id=p_activity and start_mode='fresh'),
 old as (select x.* from a join homework_pilot.activities x on x.app=a.app and x.book_id=a.book_id and x.unit_id=a.unit_id and x.start_mode='fresh'),
 counts as (
  select count(distinct (w.target_id,w.mode,w.pair)) n
   from a join old o on a.app='word' join homework_pilot.word_passes w on w.activity_id=o.id and w.student_id=p_student
   where w.mode=any(a.required_modes) and exists(select 1 from jsonb_array_elements(a.targets) j where j->>'lexical_entry_id'=w.target_id::text)
  union all
  select count(distinct (sp.target_id,sp.mode)) n
   from a join old o on a.app='sentence' join homework_pilot.sentence_passes sp on sp.activity_id=o.id and sp.student_id=p_student
   where sp.mode=any(a.required_modes) and exists(select 1 from jsonb_array_elements(a.targets) j where j->>'sentence_id'=sp.target_id::text)
  union all
  select count(distinct (g.mode,regexp_replace(g.question_id,'-r2$',''))) n
   from a join old o on a.app='grammar' and o.targets=a.targets
   join homework_pilot.grammar_passes g on g.activity_id=o.id and g.student_id=p_student
   where g.mode=any(a.required_modes)
 )
 select jsonb_build_object('done',coalesce(sum(n),0)) from counts
$f$;

create function classwork_pilot.activity_progress(p_activity uuid,p_student uuid,p_app text) returns jsonb
language sql stable set search_path = '' as $f$
 select case p_app when 'word' then homework_pilot.word_progress(p_activity,p_student)
  when 'sentence' then homework_pilot.sentence_progress(p_activity,p_student)
  when 'grammar' then homework_pilot.grammar_progress(p_activity,p_student) end
$f$;

alter table classwork_pilot.sessions enable row level security;
revoke all on function classwork_pilot.is_homework(uuid), classwork_pilot.practice_open(uuid), classwork_pilot.lesson_progress(uuid,uuid), classwork_pilot.activity_progress(uuid,uuid,text) from public,anon,authenticated;

create function classwork_pilot.assignment_action(p_action text,p_session uuid,p_activities jsonb,p_end_minutes integer,p_targets jsonb,p_due_at timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare
 uid uuid:=auth.uid(); result jsonb; prior classwork_pilot.sessions%rowtype; active_id uuid; pkg uuid; recipients jsonb;
 src jsonb; targets jsonb; activities jsonb:='[]'; rec homework_pilot.activities%rowtype; done jsonb:='[]';
 content_book constant uuid:='1a591740-46d2-4375-a22e-fb4b5ec6737d';
 u integer; app text; route text; unit_id uuid; mode_set text[]; current_date_kst date:=(now() at time zone 'Asia/Seoul')::date;
begin
 if p_action not in ('state','start','end','transfer') or p_action is null then raise exception 'Invalid Classwork action'; end if;
 result:=classwork_pilot.session_action('state',null,null,50);
 if not coalesce((result->>'eligible')::boolean,false) then return result;end if;
 if p_action<>'state' and result->>'role'<>'teacher' then raise exception using errcode='42501',message='Classwork teacher action not allowed';end if;
 if p_action='start' then
  result:=classwork_pilot.session_action('start',p_session,p_activities,p_end_minutes);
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
    app:=src->>'app';u:=(src->>'unit')::integer;
    unit_id:=case u when 1 then '299aae24-2332-4ceb-9925-dad232120117' when 2 then 'ee9c152d-9d30-495e-be7f-e3428b95c8eb' else '7a18ad6e-79fb-4b35-a484-e708bcf6dffc' end;
    case app
     when 'word' then mode_set:=array['quiz']; targets:=p_targets->(app||'-'||u);
     when 'sentence' then mode_set:=array['unscramble']; targets:=p_targets->(app||'-'||u);
     when 'grammar' then mode_set:=array['choose']; targets:=jsonb_build_array(jsonb_build_object('chapter',u));
    end case;
    activities:=activities||jsonb_build_array(jsonb_build_object('app',app,'title','Oxford Buzz 4 · Unit '||u,'book_id',content_book,'unit_id',unit_id,'required_modes',mode_set,'targets',targets,'start_mode','fresh'));
   end loop;
   pkg:=(public.homework_pilot_v1('create',jsonb_build_object('title','Test · Homework · Classwork follow-up','lesson_date',current_date_kst,'due_at',now()+interval '2 days','recipients',recipients,'activities',activities,'publish_now',true,'request_id',p_session))->>'id')::uuid;
   if pkg is null then raise exception 'Classwork activities could not be prepared';end if;
   for rec in select * from homework_pilot.activities where package_id=pkg order by position loop
    route:=case rec.app when 'word' then '/students/vocab-study/?open=wordtest&pilot_homework='||rec.id
                         when 'sentence' then '/students/sentence-genius/?homework='||rec.id||'&pilot_homework='||rec.id
                         else '/students/grammar-books/?book='||rec.book_id||'&homework='||rec.id||'&pilot_homework='||rec.id end;
    done:=done||jsonb_build_array(jsonb_build_object('id',rec.id,'app',rec.app,'title',case rec.app when 'word' then 'Word Genius' when 'sentence' then 'Sentence Genius' else 'Grammar Genius' end,
                   'detail',rec.title,'href',route));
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
  return jsonb_set(result,'{session,activities}',done);
 end if;
 return result;
end
$f$;

create function public.classwork_pilot_v2(p_action text default 'state',p_session uuid default null,p_activities jsonb default null,p_end_minutes integer default 50,p_targets jsonb default null,p_due_at timestamptz default null)
returns jsonb language sql security invoker set search_path = '' as $f$
 select classwork_pilot.assignment_action(p_action,p_session,p_activities,p_end_minutes,p_targets,p_due_at)
$f$;
revoke execute on function public.classwork_pilot_v2(text,uuid,jsonb,integer,jsonb,timestamptz), classwork_pilot.assignment_action(text,uuid,jsonb,integer,jsonb,timestamptz) from public,anon,authenticated;
grant execute on function public.classwork_pilot_v2(text,uuid,jsonb,integer,jsonb,timestamptz), classwork_pilot.assignment_action(text,uuid,jsonb,integer,jsonb,timestamptz) to authenticated;

CREATE OR REPLACE FUNCTION public.homework_pilot_v1(p_action text DEFAULT 'summary'::text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); scope_uid uuid:=uid; k text; pkg uuid; student uuid; recs uuid[]; v_activity jsonb; v_native public.homework_assignments; pos int:=0; deadline timestamptz; mode text; app text; ttl text; result jsonb; state_value text; ldate date;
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
    select * into v_native from public.homework_assignments where id=(v_activity->>'native_assignment_id')::uuid and lower(class)='test' and source_type in ('vocab_study','sentence_genius') and active and status='active' and ended_at is null;
    if not found then raise exception 'Select an active test mission';end if;
    if exists(select 1 from unnest(recs) r join public.profiles p on p.id=r where p.class is distinct from v_native.class or not public.homework_recipient_matches_v1(v_native.list_meta,r)) then raise exception 'Selected mission does not belong to every recipient';end if;
    app:=case v_native.source_type when 'vocab_study' then 'word' else 'sentence' end;
    ttl:=v_native.title;
    insert into homework_pilot.activities(package_id,position,app,title,start_mode,native_assignment_id) values(pkg,pos,app,ttl,mode,v_native.id);
   elsif mode='fresh' then
    insert into homework_pilot.activities(package_id,position,app,title,start_mode,book_id,unit_id,required_modes,targets) values(pkg,pos,app,ttl,mode,nullif(v_activity->>'book_id','')::uuid,nullif(v_activity->>'unit_id','')::uuid,coalesce(array(select jsonb_array_elements_text(coalesce(v_activity->'required_modes','[]'::jsonb))),'{}'::text[]),coalesce(v_activity->'targets','[]'::jsonb));
   else raise exception 'Invalid starting mode';end if;
  end loop;
  if coalesce((p_payload->>'publish_now')::boolean,false) then
   perform public.homework_pilot_v1('publish',jsonb_build_object('id',pkg));
   return jsonb_build_object('allowed',true,'id',pkg,'state','published');
  end if;
  return jsonb_build_object('allowed',true,'id',pkg,'state','draft');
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
   if exists(select 1 from homework_pilot.activities a where a.package_id=pkg and a.start_mode='fresh' and (a.book_id is null or a.unit_id is null or case a.app when 'word' then not homework_pilot.valid_word_targets(a.targets,a.required_modes) when 'sentence' then not homework_pilot.valid_sentence_targets(a.targets,a.required_modes) when 'grammar' then not homework_pilot.valid_grammar(a.book_id,a.targets,a.required_modes) else true end)) then raise exception 'Choose a supported unit with valid targets and practice modes';end if;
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
    select a.id,r.student_id,case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end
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
    select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'app',a.app,'title',a.title,'start_mode',a.start_mode,'native_assignment_id',a.native_assignment_id,'book_id',a.book_id,'unit_id',a.unit_id,'required_modes',a.required_modes,'lesson_progress',case when a.start_mode='fresh' and k='student' then classwork_pilot.lesson_progress(a.id,r.student_id) end,'progress',case when p.state='published' then case when a.start_mode='fresh' then case a.app when 'sentence' then homework_pilot.sentence_progress(a.id,r.student_id) when 'grammar' then homework_pilot.grammar_progress(a.id,r.student_id) else homework_pilot.word_progress(a.id,r.student_id) end else homework_pilot.native_progress(a.native_assignment_id,r.student_id) end when p.state='archived' then coalesce((select ap.progress from homework_pilot.archived_progress ap where ap.activity_id=a.id and ap.student_id=r.student_id),jsonb_build_object('available',false,'done',0,'total',0,'percent',0)) else jsonb_build_object('available',false,'done',0,'total',0,'percent',0) end) order by a.position),'[]'::jsonb)
    from homework_pilot.activities a where a.package_id=p.id
   )) order by pr.name),'[]'::jsonb) from homework_pilot.recipients r join public.profiles pr on pr.id=r.student_id where r.package_id=p.id and (k in ('owner','viewer') or r.student_id=uid)
 )) order by p.created_at desc),'[]'::jsonb) into result
 from homework_pilot.packages p where classwork_pilot.is_homework(p.id) and ((k in ('owner','viewer') and p.created_by=scope_uid) or (k='student' and p.state in ('published','preview') and exists(select 1 from homework_pilot.recipients r where r.package_id=p.id and r.student_id=uid)));
 return jsonb_build_object('allowed',true,'kind',k,'packages',result,'students',case when k in ('owner','viewer') then (select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'class',p.class) order by p.name) from homework_pilot.access x join public.profiles p on p.id=x.user_id where x.kind='student' and p.approved) else '[]'::jsonb end,
 'missions',case when k in ('owner','viewer') then (select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'title',h.title,'class',h.class,'app',case h.source_type when 'vocab_study' then 'word' else 'sentence' end,'due_at',h.due_at,'target_student_ids',h.list_meta->'target_student_ids') order by h.created_at desc),'[]'::jsonb) from public.homework_assignments h where lower(h.class)='test' and h.source_type in ('vocab_study','sentence_genius') and h.active and h.status='active' and h.ended_at is null and h.start_at<=now() and (h.source_type<>'sentence_genius' or h.due_at is null or h.due_at>=now())) else '[]'::jsonb end);
end$function$;

CREATE OR REPLACE FUNCTION public.homework_pilot_word_v1(p_activity uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a homework_pilot.activities; p homework_pilot.packages; g jsonb;
begin
if not exists(select 1 from homework_pilot.access x join public.profiles pr on pr.id=x.user_id where x.user_id=uid and x.kind='student' and pr.approved and pr.role='student') then return jsonb_build_object('success',false,'error','Pilot unavailable');end if;
select ac.* into a from homework_pilot.activities ac join homework_pilot.packages pk on pk.id=ac.package_id join homework_pilot.recipients r on r.package_id=pk.id and r.student_id=uid and r.excused_at is null where ac.id=p_activity and ac.app='word' and ac.start_mode='fresh' and pk.state='published' and classwork_pilot.practice_open(pk.id);
if not found then return jsonb_build_object('success',false,'error','Homework unavailable');end if;
select * into p from homework_pilot.packages where id=a.package_id;
g:=homework_pilot.word_progress(a.id,uid);
return jsonb_build_object('success',true,'assignment',jsonb_build_object('id',a.id,'title',a.title,'active',true,'status','active','due_at',p.due_at,'created_at',p.published_at,'source_type','vocab_study','required_modes',a.required_modes,'list_meta',jsonb_build_object('source_book_id',a.book_id,'source_unit_id',a.unit_id,'source_unit_ids',jsonb_build_array(a.unit_id),'fresh_session',true,'workload_mode','all')),'targets',a.targets,'target_count',jsonb_array_length(a.targets),'students',jsonb_build_array(jsonb_build_object('student_id',uid,'modes',g->'modes','completed',g->'completed','completion_percent',g->'percent','status',case when (g->>'percent')::numeric=100 then 'complete' when (g->>'done')::int>0 then 'in_progress' else 'not_started' end)));
end$function$;

CREATE OR REPLACE FUNCTION public.homework_pilot_sentence_v1(p_activity uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a homework_pilot.activities; p homework_pilot.packages; g jsonb;
begin
 if not exists(select 1 from homework_pilot.access x join public.profiles pr on pr.id=x.user_id where x.user_id=uid and x.kind='student' and pr.approved and pr.role='student') then return jsonb_build_object('success',false,'error','Pilot unavailable');end if;
 select ac.* into a from homework_pilot.activities ac join homework_pilot.packages pk on pk.id=ac.package_id join homework_pilot.recipients r on r.package_id=pk.id and r.student_id=uid and r.excused_at is null where ac.id=p_activity and ac.app='sentence' and ac.start_mode='fresh' and pk.state='published' and classwork_pilot.practice_open(pk.id);
 if not found then return jsonb_build_object('success',false,'error','Homework unavailable');end if;
 select * into p from homework_pilot.packages where id=a.package_id;
 g:=homework_pilot.sentence_progress(a.id,uid);
 return jsonb_build_object('success',true,'assignment',jsonb_build_object('id',a.id,'_pilot',true,'active',true,'book_id',a.book_id,'book_title',a.title,'unit_id',a.unit_id,'unit_label',a.title,'title',a.title,'required_modes',a.required_modes,'due_at',p.due_at,'created_at',p.published_at,'sentence_count',jsonb_array_length(a.targets),'target_sentence_ids',(select jsonb_agg(x->>'sentence_id') from jsonb_array_elements(a.targets) x),'passed_items',g->'passed_items','done',g->'done','total',g->'total','percent',g->'percent','complete',(g->>'total')::int>0 and (g->>'done')::int=(g->>'total')::int));
end$function$;

CREATE OR REPLACE FUNCTION public.homework_pilot_grammar_v1(p_activity uuid, p_mode text DEFAULT NULL::text, p_ids text[] DEFAULT NULL::text[], p_session uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a homework_pilot.activities; p homework_pilot.packages; k text; ch int; n int; pat text; evidence jsonb; pr jsonb;
begin
 if not exists(select 1 from homework_pilot.access x join public.profiles f on f.id=x.user_id where x.user_id=uid and x.kind='student' and f.approved and f.role='student') then raise exception 'Not authorized';end if;
 select ac.* into a from homework_pilot.activities ac join homework_pilot.recipients r on r.package_id=ac.package_id and r.student_id=uid and r.excused_at is null where ac.id=p_activity and ac.app='grammar' and ac.start_mode='fresh';
 if not found then raise exception 'Not assigned';end if;
 select * into p from homework_pilot.packages where id=a.package_id and state='published' and classwork_pilot.practice_open(id) for share;
 if not found then raise exception 'Not active';end if;
 k:=homework_pilot.grammar_key(a.book_id);ch:=(a.targets->0->>'chapter')::int;n:=case when k='grammar_ten_2' then 8 else 5 end;
 if p_mode is not null then
  if not p_mode=any(a.required_modes) or p_session is null or p_ids is null or cardinality(p_ids)>n then raise exception 'Invalid practice evidence';end if;
  pat:=case when k='grammar_ten_2' then '^gt2-c'||ch||'-'||p_mode||'-[1-8](-r2)?$' else '^'||k||'-u'||ch||'-'||p_mode||'-[1-5]$' end;
  if exists(select 1 from unnest(p_ids) x where x is null or x !~ pat) then raise exception 'Invalid question IDs';end if;
  perform pg_advisory_xact_lock(hashtextextended('pilot-grammar:'||a.id::text||uid::text,0));
  insert into homework_pilot.grammar_passes(activity_id,student_id,mode,question_id,session_id) select a.id,uid,p_mode,x,p_session from unnest(p_ids) x on conflict do nothing;
  pr:=homework_pilot.grammar_progress(a.id,uid);
  if (pr->>'done')::int >= (pr->>'total')::int then insert into homework_pilot.activity_completion(activity_id,student_id,completed_at) values(a.id,uid,now()) on conflict do nothing;end if;
  if not exists(select 1 from homework_pilot.activities ac where ac.package_id=p.id and (case when ac.start_mode='fresh' then not exists(select 1 from homework_pilot.activity_completion cc where cc.activity_id=ac.id and cc.student_id=uid) else coalesce((homework_pilot.native_progress(ac.native_assignment_id,uid)->>'percent')::int,0)<100 end)) then
   update homework_pilot.recipients set completed_at=coalesce(completed_at,now()) where package_id=p.id and student_id=uid;
  end if;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('mode',m,'correct_count',c,'mastered_question_ids',ids)),'[]'::jsonb) into evidence from (select g.mode m,count(distinct regexp_replace(g.question_id,'-r2$','')) c,array_agg(g.question_id) ids from homework_pilot.grammar_passes g where activity_id=a.id and student_id=uid group by g.mode) e;
 return jsonb_build_object('success',true,'assignment',jsonb_build_object('id',a.id,'title',a.title,'status','active','list_meta',jsonb_build_object('book_key',k,'source_book_id',a.book_id,'chapter',ch,'required_modes',a.required_modes,'fresh_session',true)),'evidence',evidence,'progress',homework_pilot.grammar_progress(a.id,uid));
end $function$;

CREATE OR REPLACE FUNCTION public.homework_pilot_finalize_gold_v1(p_activity uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a homework_pilot.activities; p homework_pilot.packages; c homework_pilot.activity_completion; g public.student_achievements; award homework_pilot.gold_awards; kind_value text; n int;
begin
 if not exists(select 1 from homework_pilot.access x join public.profiles pr on pr.id=x.user_id where x.user_id=uid and x.kind='student' and pr.approved and pr.role='student') then return jsonb_build_object('success',false,'reason','not_allowed');end if;
 select ac.* into a from homework_pilot.activities ac join homework_pilot.recipients r on r.package_id=ac.package_id and r.student_id=uid and r.excused_at is null where ac.id=p_activity and ac.app='word' and ac.start_mode='fresh';
 if not found then return jsonb_build_object('success',false,'reason','not_assigned');end if;
 select * into p from homework_pilot.packages where id=a.package_id and state='published' and classwork_pilot.practice_open(id) for share;
 if not found then return jsonb_build_object('success',false,'reason','not_active');end if;
 select * into award from homework_pilot.gold_awards where activity_id=a.id and student_id=uid;
 if found then return jsonb_build_object('success',true,'awarded',true,'earned_now',false,'kind',award.kind);end if;
 select * into c from homework_pilot.activity_completion where activity_id=a.id and student_id=uid;
 if not found then return jsonb_build_object('success',true,'awarded',false,'reason','incomplete');end if;
 if not (a.required_modes @> array['quiz','spelling_test','speaking']) then return jsonb_build_object('success',true,'awarded',false,'reason','partial_modes');end if;
 select * into g from public.student_achievements where student_id=uid and achievement_type='vocab_golden_unit' and book_id=a.book_id and unit_id=a.unit_id;
 if not found then return jsonb_build_object('success',true,'awarded',false,'reason','canonical_gold_not_earned');end if;
 n:=jsonb_array_length(a.targets);
 -- Do not issue repeat Gold for subset homework or a unit with incompatible canonical requirements.
 if g.metadata->>'quiz_total' is distinct from n::text or g.metadata->>'spelling_total' is distinct from n::text or g.metadata->>'speaking_total' is distinct from n::text then return jsonb_build_object('success',true,'awarded',false,'reason','unit_scope_mismatch');end if;
 if exists(select 1 from jsonb_array_elements(a.targets) t cross join unnest(array['quiz','spelling_test','speaking']) m where not exists(select 1 from public.student_vocab_skill_state_v1 v where v.student_id=uid and v.book_id=a.book_id and v.unit_id=a.unit_id and v.lexical_entry_id::text=t->>'lexical_entry_id' and v.mode=m and v.passed)) then return jsonb_build_object('success',true,'awarded',false,'reason','canonical_mastery_not_ready');end if;
 kind_value:=case when g.earned_at<p.published_at then 'repeat' else 'first' end;
 insert into homework_pilot.gold_awards(activity_id,package_id,student_id,book_id,unit_id,canonical_achievement_id,kind) values(a.id,p.id,uid,a.book_id,a.unit_id,g.id,kind_value) on conflict do nothing returning * into award;
 if not found then return jsonb_build_object('success',true,'awarded',false,'reason','already_awarded');end if;
 return jsonb_build_object('success',true,'awarded',true,'earned_now',true,'kind',award.kind);
end$function$;

CREATE OR REPLACE FUNCTION homework_pilot.ingest_word_attempt(s study_attempts)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare aid uuid; a homework_pilot.activities; p homework_pilot.packages; m text; pair_key text; total integer; done integer;
begin
 if coalesce(s.metadata->>'homework_pilot_activity_id','') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false;end if;
 aid:=(s.metadata->>'homework_pilot_activity_id')::uuid;
 select ac.* into a from homework_pilot.activities ac where ac.id=aid and ac.app='word' and ac.start_mode='fresh';
 if not found then return false;end if;
 select * into p from homework_pilot.packages where id=a.package_id and state='published' and published_at<=s.created_at and classwork_pilot.practice_open(id) for share;
 if not found then return false;end if;
 perform 1 from homework_pilot.recipients r join homework_pilot.access x on x.user_id=r.student_id and x.kind='student' join public.profiles pr on pr.id=r.student_id and pr.approved and pr.role='student' where r.package_id=a.package_id and r.student_id=s.student_id and r.excused_at is null for update of r;
 if not found then return false;end if;
 m:=s.metadata->>'vocab_mode';
 if s.assignment_id is not null or s.book_id is distinct from a.book_id or s.unit_id is distinct from a.unit_id or s.mastery_content_type is distinct from 'lexical_entry' or s.metadata->>'vocab_study' is distinct from 'true' or s.metadata->>'preview_mode'='true' or m is null or not(m=any(a.required_modes)) or s.skill is distinct from (case m when 'quiz' then 'vocabulary' when 'speaking' then 'speaking' else 'spelling' end) or not exists(select 1 from jsonb_array_elements(a.targets) x where x->>'lexical_entry_id'=s.mastery_content_id::text) then return false;end if;
 pair_key:=case when m='quiz' then coalesce(s.metadata->>'pair_form','') else '' end;
 if m='quiz' and pair_key not in ('en_ko','ko_en') then return false;end if;
 if not s.is_correct or (s.retry_count<>0 and m not in ('spelling_test','spelling_coach')) or (m='spelling_coach' and (coalesce(s.metadata->>'support_level','0')<>'0' or coalesce(s.metadata->>'assisted','false')='true')) then return false;end if;
 insert into homework_pilot.word_passes(activity_id,student_id,target_id,mode,pair,attempt_id,passed_at)
 values(aid,s.student_id,s.mastery_content_id,m,pair_key,s.id,s.created_at) on conflict do nothing;
 if not found then return true;end if;
 total:=jsonb_array_length(a.targets)*(cardinality(a.required_modes)+case when 'quiz'=any(a.required_modes) then 1 else 0 end);
 select count(*) into done from homework_pilot.word_passes w where w.activity_id=aid and w.student_id=s.student_id;
 if total>0 and done>=total then
  insert into homework_pilot.activity_completion(activity_id,student_id,completed_at) values(aid,s.student_id,s.created_at) on conflict do nothing;
  if not exists(select 1 from homework_pilot.activities ac where ac.package_id=a.package_id and (ac.start_mode<>'fresh' or not exists(select 1 from homework_pilot.activity_completion c where c.activity_id=ac.id and c.student_id=s.student_id))) then
   update homework_pilot.recipients r set completed_at=coalesce(r.completed_at,(select max(c.completed_at) from homework_pilot.activity_completion c join homework_pilot.activities ac on ac.id=c.activity_id where ac.package_id=a.package_id and c.student_id=s.student_id)) where r.package_id=a.package_id and r.student_id=s.student_id;
  end if;
 end if;
 return true;
end$function$;

CREATE OR REPLACE FUNCTION homework_pilot.ingest_sentence_attempt(s study_attempts)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare aid uuid; a homework_pilot.activities; p homework_pilot.packages; m text; total int; done int;
begin
 if coalesce(s.metadata->>'homework_pilot_activity_id','') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false;end if;
 aid:=(s.metadata->>'homework_pilot_activity_id')::uuid;
 select * into a from homework_pilot.activities where id=aid and app='sentence' and start_mode='fresh';
 if not found then return false;end if;
 select * into p from homework_pilot.packages where id=a.package_id and state='published' and published_at<=s.created_at and classwork_pilot.practice_open(id) for share;
 if not found then return false;end if;
 perform 1 from homework_pilot.recipients r join homework_pilot.access x on x.user_id=r.student_id and x.kind='student' join public.profiles pr on pr.id=r.student_id and pr.approved and pr.role='student' where r.package_id=a.package_id and r.student_id=s.student_id and r.excused_at is null for update of r;
 if not found then return false;end if;
 m:=s.metadata->>'sentence_genius_mode';
 if s.assignment_id is not null or s.book_id is distinct from a.book_id or s.unit_id is distinct from a.unit_id or s.mastery_content_type is distinct from 'sentence' or s.metadata->>'sentence_genius' is distinct from 'true' or s.metadata->>'preview_mode'='true' or m is null or not(m=any(a.required_modes)) or s.skill is distinct from ('sentence_'||m) or not exists(select 1 from jsonb_array_elements(a.targets) x where x->>'sentence_id'=s.mastery_content_id::text) or not s.is_correct then return false;end if;
 insert into homework_pilot.sentence_passes(activity_id,student_id,target_id,mode,attempt_id,passed_at) values(aid,s.student_id,s.mastery_content_id,m,s.id,s.created_at) on conflict do nothing;
 if not found then return true;end if;
 total:=jsonb_array_length(a.targets)*cardinality(a.required_modes);
 select count(*) into done from homework_pilot.sentence_passes w where w.activity_id=aid and w.student_id=s.student_id;
 if total>0 and done>=total then
  insert into homework_pilot.activity_completion(activity_id,student_id,completed_at) values(aid,s.student_id,s.created_at) on conflict do nothing;
  if not exists(select 1 from homework_pilot.activities ac where ac.package_id=a.package_id and (ac.start_mode<>'fresh' or not exists(select 1 from homework_pilot.activity_completion c where c.activity_id=ac.id and c.student_id=s.student_id))) then
   update homework_pilot.recipients r set completed_at=coalesce(r.completed_at,(select max(c.completed_at) from homework_pilot.activity_completion c join homework_pilot.activities ac on ac.id=c.activity_id where ac.package_id=a.package_id and c.student_id=s.student_id)) where r.package_id=a.package_id and r.student_id=s.student_id;
  end if;
 end if;
 return true;
end$function$;
