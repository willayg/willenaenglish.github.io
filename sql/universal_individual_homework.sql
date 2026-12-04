-- Individual homework recipients: backwards-compatible schema and recipient-aware progress.
-- Apply to Willena Game Scores before deploying the corresponding teachers UI.
-- Existing missions without a target list remain whole-class missions.
begin;
create or replace function public.homework_recipient_matches_v1(p_meta jsonb,p_student uuid)
returns boolean language sql immutable set search_path='' as $$
 select case
  when p_meta is null or not (p_meta ? 'target_student_ids') then true
  when jsonb_typeof(p_meta->'target_student_ids')<>'array' then false
  when jsonb_array_length(p_meta->'target_student_ids')=0 then true
  else coalesce((p_meta->'target_student_ids') ? p_student::text,false)
 end
$$;
revoke all on function public.homework_recipient_matches_v1(jsonb,uuid) from public;
grant execute on function public.homework_recipient_matches_v1(jsonb,uuid) to anon,authenticated,service_role;

-- Validation runs for new or changed recipient lists, not for old assignments whose students later move class.
create or replace function private.validate_homework_recipients_v1(p_class text,p_ids jsonb)
returns void language plpgsql security definer set search_path='' as $$
begin
 if p_ids is null then return;end if;
 if jsonb_typeof(p_ids) is distinct from 'array' then
  raise exception 'Invalid homework recipient list' using errcode='22023';
 end if;
 if jsonb_array_length(p_ids)=0 then return;end if;
 if exists(select 1 from jsonb_array_elements_text(p_ids) as v(id) where
  v.id is null or not exists(select 1 from public.profiles p where p.id::text=v.id
   and p.role='student' and p.approved=true and coalesce(p.is_ghost,false)=false
   and lower(trim(p.class))=lower(trim(p_class)))) then
  raise exception 'A homework recipient is not an approved student in the selected class' using errcode='22023';
 end if;
end $$;
revoke all on function private.validate_homework_recipients_v1(text,jsonb) from public,anon,authenticated;
create or replace function private.validate_generic_homework_recipients_v1()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  perform private.validate_homework_recipients_v1(new.class,new.list_meta->'target_student_ids');
 elsif new.class is distinct from old.class or new.list_meta->'target_student_ids' is distinct from old.list_meta->'target_student_ids' then
  perform private.validate_homework_recipients_v1(new.class,new.list_meta->'target_student_ids');
 end if;
 return new;
end $$;
revoke all on function private.validate_generic_homework_recipients_v1() from public,anon,authenticated;
drop trigger if exists validate_generic_homework_recipients_v1 on public.homework_assignments;
create trigger validate_generic_homework_recipients_v1 before insert or update on public.homework_assignments for each row execute function private.validate_generic_homework_recipients_v1();

alter table public.grammar_foundation_homework add column if not exists target_student_ids uuid[];
alter table public.grammar_foundation_homework add constraint grammar_foundation_recipient_nonempty_v1 check (target_student_ids is null or cardinality(target_student_ids)>0);
create or replace function private.validate_foundation_homework_recipients_v1()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  perform private.validate_homework_recipients_v1(new.class_name,to_jsonb(new.target_student_ids));
 elsif new.class_name is distinct from old.class_name or new.target_student_ids is distinct from old.target_student_ids then
  perform private.validate_homework_recipients_v1(new.class_name,to_jsonb(new.target_student_ids));
 end if;
 return new;
end $$;
revoke all on function private.validate_foundation_homework_recipients_v1() from public,anon,authenticated;
drop trigger if exists validate_foundation_homework_recipients_v1 on public.grammar_foundation_homework;
create trigger validate_foundation_homework_recipients_v1 before insert or update on public.grammar_foundation_homework for each row execute function private.validate_foundation_homework_recipients_v1();

-- Retain staff access; students may read only their own class and, when targeted, their own missions.
alter policy homework_assignments_select_own_class on public.homework_assignments using (
 (class=(select profiles.class from public.profiles where profiles.id=auth.uid()) and public.homework_recipient_matches_v1(list_meta,auth.uid()))
 or exists(select 1 from public.profiles where profiles.id=auth.uid() and profiles.role in ('teacher','admin'))
);
alter policy gf_hw_student_read on public.grammar_foundation_homework using (
 active and start_at<=now() and class_name=public.gf_hw_class()
 and (target_student_ids is null or auth.uid()=any(target_student_ids))
);

-- Direct writing-session writes also require visibility of the selected assignment.
-- Keep unassigned writing practice unchanged.
create policy writing_genius_target_insert_v1 on public.writing_genius_entries as restrictive for insert to authenticated with check (
 coalesce(prompt_key,'') not like 'homework-%' or exists (
  select 1 from public.homework_assignments h where h.id::text=substring(prompt_key from 10)
  and public.homework_recipient_matches_v1(h.list_meta,auth.uid())
 ));
create policy writing_genius_target_update_v1 on public.writing_genius_entries as restrictive for update to authenticated using (true) with check (
 coalesce(prompt_key,'') not like 'homework-%' or exists (
  select 1 from public.homework_assignments h where h.id::text=substring(prompt_key from 10)
  and public.homework_recipient_matches_v1(h.list_meta,auth.uid())
 ));
create policy writing_sentence_target_insert_v1 on public.writing_genius_sentence_sessions as restrictive for insert to authenticated with check (
 assignment_id is null or exists (select 1 from public.homework_assignments h where h.id=assignment_id and public.homework_recipient_matches_v1(h.list_meta,auth.uid()))
 );
create policy writing_sentence_target_update_v1 on public.writing_genius_sentence_sessions as restrictive for update to authenticated using (true) with check (
 assignment_id is null or exists (select 1 from public.homework_assignments h where h.id=assignment_id and public.homework_recipient_matches_v1(h.list_meta,auth.uid()))
 );

CREATE OR REPLACE FUNCTION public.sg_homework_create_v3(p_class text, p_book_id uuid, p_book_title text, p_unit_id uuid, p_unit_label text, p_title text, p_targets uuid[], p_modes text[], p_due_at timestamp with time zone, p_fresh boolean DEFAULT false, p_target_student_ids uuid[] DEFAULT NULL::uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_role text;v_approved boolean;v_id uuid;v_targets uuid[];v_modes text[];v_meta jsonb;v_match uuid;v_recipients uuid[];
begin
 if auth.uid() is null then raise exception 'Login required' using errcode='42501';end if;
 select lower(trim(role)),approved into v_role,v_approved from public.profiles where id=auth.uid();
 if v_role not in ('teacher','admin') or v_approved is distinct from true then
 raise exception 'Teacher access required' using errcode='42501';end if;
 select array_agg(distinct x order by x) into v_targets from unnest(p_targets) x;
 select array_agg(distinct x order by x) into v_modes from unnest(p_modes) x;
 if p_class is null or length(trim(p_class)) not between 1 and 120
 or not exists(select 1 from public.classes where name=trim(p_class) and status='active')
 or p_book_id is null or p_unit_id is null
 or length(trim(coalesce(p_book_title,''))) not between 1 and 180
 or length(trim(coalesce(p_title,''))) not between 1 and 240
 or p_due_at is null or p_due_at<now() or p_due_at>now()+interval '1 year'
 or cardinality(v_targets) not between 1 and 250
 or cardinality(v_modes) not between 1 and 3
 or not v_modes <@ array['coach','unscramble','speaking']::text[]
 then raise exception 'Invalid homework selection' using errcode='22023';end if;
 if p_target_student_ids is not null then
  if cardinality(p_target_student_ids)=0 then raise exception 'Select at least one student' using errcode='22023'; end if;
  select array_agg(distinct x order by x) into v_recipients from unnest(p_target_student_ids) x;
  perform private.validate_homework_recipients_v1(p_class,to_jsonb(v_recipients));
 end if;
 v_meta:=jsonb_build_object('app','sentence_genius','source_book_id',p_book_id,
 'source_unit_id',p_unit_id,'book_title',trim(p_book_title),
 'unit_label',coalesce(p_unit_label,''),'sentence_count',cardinality(v_targets),
 'target_sentence_ids',to_jsonb(v_targets),'required_modes',to_jsonb(v_modes),
 'required_skills',to_jsonb(array(select 'sentence_'||unnest(v_modes))),
 'fresh_session',coalesce(p_fresh,false));
 if v_recipients is not null then v_meta:=v_meta||jsonb_build_object('target_student_ids',to_jsonb(v_recipients));end if;
 -- Serialize identical submissions to prevent concurrent duplicate creation.
 perform pg_advisory_xact_lock(hashtextextended('sg-renew:'||trim(p_class)||':'||p_unit_id::text,0));
 if not coalesce(p_fresh,false) then
  select h.id into v_match from public.homework_assignments h
  where h.class=trim(p_class) and h.source_type='sentence_genius'
  and h.list_meta->>'source_book_id'=p_book_id::text
  and h.list_meta->>'source_unit_id'=p_unit_id::text
  and coalesce(h.list_meta->>'fresh_session','false')<>'true'
  and (select array_agg(x::uuid order by x::uuid) from jsonb_array_elements_text(coalesce(h.list_meta->'target_sentence_ids','[]'::jsonb)) x)=v_targets
  and (select array_agg(x order by x) from jsonb_array_elements_text(coalesce(h.list_meta->'required_modes','[]'::jsonb)) x)=v_modes
  and coalesce((select array_agg(distinct x order by x) from jsonb_array_elements_text(coalesce(h.list_meta->'target_student_ids','[]'::jsonb)) x),'{}'::text[])=coalesce(array(select x::text from unnest(v_recipients) x order by x::text),'{}'::text[])
  and h.status not in ('cancelled')
  order by h.created_at desc limit 1 for update of h;
  if v_match is not null then
   update public.homework_assignments set due_at=p_due_at,start_at=now(),
   active=true,status='active',ended_at=null
   where id=v_match;
   return jsonb_build_object('success',true,'id',v_match,'renewed',true);
  end if;
 end if;
 insert into public.homework_assignments
 (class,title,description,source_type,list_key,list_title,list_meta,start_at,due_at,status,goal_type,goal_value,active,allow_manual_complete,created_by)
 values(trim(p_class),trim(p_title),'Sentence Genius unit mastery','sentence_genius',
 'sentence-genius:'||p_unit_id::text,'Sentence Genius · '||trim(p_book_title),
 v_meta,now(),p_due_at,'active','completion',1,true,false,auth.uid())
 returning id into v_id;
 return jsonb_build_object('success',true,'id',v_id,'renewed',false);
end $function$;

CREATE OR REPLACE FUNCTION public.sg_homework_create_v2(p_class text, p_book_id uuid, p_book_title text, p_unit_id uuid, p_unit_label text, p_title text, p_targets uuid[], p_modes text[], p_due_at timestamp with time zone, p_fresh boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
 return public.sg_homework_create_v3(p_class,p_book_id,p_book_title,p_unit_id,p_unit_label,p_title,p_targets,p_modes,p_due_at,p_fresh,null);
end
$function$;

CREATE OR REPLACE FUNCTION public.sg_homework_progress_v1(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_role text;v_approved boolean;v_h public.homework_assignments%rowtype;
v_targets uuid[];v_modes text[];v_students jsonb;
begin
 select lower(trim(role)),approved into v_role,v_approved from public.profiles where id=auth.uid();
 if v_role not in ('teacher','admin') or v_approved is distinct from true then
 raise exception 'Teacher access required' using errcode='42501';end if;
 select * into v_h from public.homework_assignments where id=p_id and list_meta->>'app'='sentence_genius';
 if not found then raise exception 'Homework not found' using errcode='22023';end if;
 v_targets:=array(select x.value::uuid from jsonb_array_elements_text(coalesce(v_h.list_meta->'target_sentence_ids','[]'::jsonb)) x(value));
 v_modes:=array(select x.value from jsonb_array_elements_text(coalesce(v_h.list_meta->'required_modes','[]'::jsonb)) x(value));
 with roster as (
 select id,name,korean_name from public.profiles where role='student' and class=v_h.class and approved is not false and public.homework_recipient_matches_v1(v_h.list_meta,id)
 ),totals as (
 select r.id,r.name,r.korean_name,
 (select count(*) from public.sg_homework_evidence_v1(p_id,r.id))::integer done,
 (select count(*) from public.sg_homework_evidence_v1(p_id,r.id) e where e.mode='coach')::integer coach_done,
 (select count(*) from public.sg_homework_evidence_v1(p_id,r.id) e where e.mode='unscramble')::integer unscramble_done,
 (select count(*) from public.sg_homework_evidence_v1(p_id,r.id) e where e.mode='speaking')::integer speaking_done
 from roster r
 )
 select coalesce(jsonb_agg(jsonb_build_object(
 'id',id,'name',name,'korean_name',korean_name,
 'done',done,'total',cardinality(v_targets)*cardinality(v_modes),
 'percent',round(100.0*done/greatest(1,cardinality(v_targets)*cardinality(v_modes))),
 'coach',coach_done,'unscramble',unscramble_done,'speaking',speaking_done)
 order by done asc,lower(coalesce(korean_name,name))),'[]'::jsonb)
 into v_students from totals;
 return jsonb_build_object('success',true,'assignment',jsonb_build_object(
 'id',v_h.id,'title',v_h.title,'class_name',v_h.class,
 'required_modes',to_jsonb(v_modes),'target_sentence_ids',to_jsonb(v_targets)),
 'students',v_students);
end $function$;

CREATE OR REPLACE FUNCTION public.sg_homework_list_v1(p_history boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE v_role text;v_approved boolean;v_rows jsonb;
BEGIN
 SELECT lower(trim(role)),approved INTO v_role,v_approved FROM public.profiles WHERE id=auth.uid();
 IF v_role NOT IN ('teacher','admin') OR v_approved IS DISTINCT FROM true THEN
  RAISE EXCEPTION 'Teacher access required' USING errcode='42501';
 END IF;
 SELECT coalesce(jsonb_agg(
   jsonb_build_object(
    'id',h.id,'class_name',h.class,'book_id',h.list_meta->>'source_book_id',
    'book_title',h.list_meta->>'book_title','unit_id',h.list_meta->>'source_unit_id',
    'unit_label',h.list_meta->>'unit_label','title',h.title,
    'target_sentence_ids',coalesce(h.list_meta->'target_sentence_ids','[]'::jsonb),
    'required_modes',coalesce(h.list_meta->'required_modes','[]'::jsonb),
    'target_student_ids',coalesce(h.list_meta->'target_student_ids','[]'::jsonb),
    'due_at',h.due_at,'created_at',h.created_at,'created_by',h.created_by,
    'active',h.active IS true AND h.ended_at IS NULL
   ) ORDER BY h.created_at DESC),'[]'::jsonb) INTO v_rows
 FROM public.homework_assignments h
 WHERE h.list_meta->>'app'='sentence_genius'
   AND (coalesce(p_history,false) OR (h.active IS true AND h.ended_at IS NULL));
 RETURN jsonb_build_object('success',true,'assignments',v_rows);
END $function$;

CREATE OR REPLACE FUNCTION public.gf_hw_progress(p_assignment_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare h public.grammar_foundation_homework; v_rows jsonb; v_done integer; v_total integer;
begin
 if not public.gf_hw_is_teacher() then raise exception 'Teacher access required' using errcode='42501';end if;
 select * into h from public.grammar_foundation_homework where id=p_assignment_id;
 if not found then raise exception 'Assignment not found' using errcode='P0002';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
 'student_id',p.id,'name',p.name,'korean_name',p.korean_name,
 'best_score',coalesce(g.best_score,0),'total',coalesce(g.total,0),
 'attempts',coalesce(g.attempt_count,0),
 'percent',case when coalesce(g.total,0)>0 then least(100,round(100.0*g.best_score/g.total)) else 0 end,
 'complete',coalesce(g.total,0)>0 and 100*g.best_score>=h.completion_percent*g.total
 ) order by coalesce(p.korean_name,p.name)), '[]'::jsonb),
 count(*) filter(where coalesce(g.total,0)>0 and 100*g.best_score>=h.completion_percent*g.total), count(*)
 into v_rows,v_done,v_total
 from public.profiles p
 left join lateral (
 select g0.best_score,g0.total,g0.attempt_count,g0.passed
 from public.grammar_foundation_stage_progress g0
 where not h.fresh_session and g0.student_id=p.id and g0.module_id=h.module_id and g0.stage_id=h.stage_id
 union all
 select best.score,best.total,best.attempt_count,100*best.score>=h.completion_percent*best.total
 from (
  select r.score,r.total,(count(*) over())::integer attempt_count
  from public.grammar_foundation_stage_runs r
  where h.fresh_session and r.student_id=p.id and r.module_id=h.module_id and r.stage_id=h.stage_id
    and r.completed_at>=greatest(h.created_at,h.start_at) and r.completed_at<=least(h.due_at,coalesce(h.closed_at,'infinity'::timestamptz))
    and r.total>0
  order by r.score::numeric/r.total desc,r.completed_at desc,r.id
  limit 1
 ) best
 ) g on true
 where p.role='student' and p.class=h.class_name and coalesce(p.approved,true) and (h.target_student_ids is null or p.id=any(h.target_student_ids));
 return jsonb_build_object('assignment_id',h.id,'completed',v_done,'total',v_total,'students',v_rows);
end $function$;

CREATE OR REPLACE FUNCTION public.gf_hw_student_overview(p_history boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_rows jsonb;
begin
 if not public.gf_hw_is_teacher() then
   raise exception 'Teacher access required' using errcode='42501';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object(
   'student_id',p.id,
   'name',p.name,
   'korean_name',p.korean_name,
   'class_name',h.class_name,
   'assignment_id',h.id,
   'batch_id',h.batch_id,
   'module_id',h.module_id,
   'stage_id',h.stage_id,
   'module_title',h.module_title,
   'stage_title',h.stage_title,
   'requirement',h.completion_percent,
   'due_at',h.due_at,
   'active',h.active,
   'created_at',h.created_at,
   'attempts',coalesce(g.attempt_count,0),
   'best_score',coalesce(g.best_score,0),
   'total',coalesce(g.total,0),
   'percent',case when coalesce(g.total,0)>0 then least(100,round(100.0*g.best_score/g.total)) else 0 end,
   'complete',coalesce(g.total,0)>0 and 100*g.best_score>=h.completion_percent*g.total
 ) order by h.due_at,p.class,p.korean_name,p.name,h.created_at,h.module_title,h.stage_title), '[]'::jsonb)
 into v_rows
 from public.grammar_foundation_homework h
 join public.profiles p on p.role='student' and p.class=h.class_name and p.approved is distinct from false and (h.target_student_ids is null or p.id=any(h.target_student_ids))
 left join lateral (
 select g0.best_score,g0.total,g0.attempt_count,g0.passed
 from public.grammar_foundation_stage_progress g0
 where not h.fresh_session and g0.student_id=p.id and g0.module_id=h.module_id and g0.stage_id=h.stage_id
 union all
 select best.score,best.total,best.attempt_count,100*best.score>=h.completion_percent*best.total
 from (
  select r.score,r.total,(count(*) over())::integer attempt_count
  from public.grammar_foundation_stage_runs r
  where h.fresh_session and r.student_id=p.id and r.module_id=h.module_id and r.stage_id=h.stage_id
    and r.completed_at>=greatest(h.created_at,h.start_at) and r.completed_at<=least(h.due_at,coalesce(h.closed_at,'infinity'::timestamptz))
    and r.total>0
  order by r.score::numeric/r.total desc,r.completed_at desc,r.id
  limit 1
 ) best
 ) g on true
 where h.active=not p_history;
 return jsonb_build_object('rows',v_rows);
end $function$;

CREATE OR REPLACE FUNCTION public.gf_hw_my_progress_v1()
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select coalesce(jsonb_agg(to_jsonb(h) || jsonb_build_object(
 'best_score',coalesce(g.best_score,0),'total',coalesce(g.total,0),'attempts',coalesce(g.attempt_count,0),
 'percent',case when coalesce(g.total,0)>0 then least(100,round(100.0*g.best_score/g.total)) else 0 end,
 'complete',coalesce(g.total,0)>0 and 100*g.best_score>=h.completion_percent*g.total
 ) order by h.due_at,h.id),'[]'::jsonb)
 from public.grammar_foundation_homework h
 left join lateral (
 select g0.best_score,g0.total,g0.attempt_count,g0.passed
 from public.grammar_foundation_stage_progress g0
 where not h.fresh_session and g0.student_id=auth.uid() and g0.module_id=h.module_id and g0.stage_id=h.stage_id
 union all
 select best.score,best.total,best.attempt_count,100*best.score>=h.completion_percent*best.total
 from (
  select r.score,r.total,(count(*) over())::integer attempt_count
  from public.grammar_foundation_stage_runs r
  where h.fresh_session and r.student_id=auth.uid() and r.module_id=h.module_id and r.stage_id=h.stage_id
    and r.completed_at>=greatest(h.created_at,h.start_at) and r.completed_at<=least(h.due_at,coalesce(h.closed_at,'infinity'::timestamptz))
    and r.total>0
  order by r.score::numeric/r.total desc,r.completed_at desc,r.id
  limit 1
 ) best
 ) g on true
 where auth.uid() is not null and h.class_name=public.gf_hw_class() and h.active and h.start_at<=now() and (h.target_student_ids is null or auth.uid()=any(h.target_student_ids))
$function$;

CREATE OR REPLACE FUNCTION public.teacher_homework_class_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and approved=true and lower(role) in ('teacher','admin')) then raise exception 'not_authorized' using errcode='42501';end if;
 select coalesce(jsonb_agg(x),'[]'::jsonb) into result from (
 select jsonb_build_object('app','Grammar Genius','id',h.id,'students',count(p.id),'passed',count(p.id) filter(where s.passed=true),
 'student_rows',jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(p.name,p.korean_name,p.username),'passed',coalesce(s.passed,false),'score',s.best_score,'total',s.total) order by p.name) filter(where p.id is not null)) x
 from public.grammar_foundation_homework h left join public.profiles p on lower(trim(p.class))=lower(trim(h.class_name)) and lower(p.role)='student' and (h.target_student_ids is null or p.id=any(h.target_student_ids))
 left join lateral (
 select g0.best_score,g0.total,g0.attempt_count,g0.passed
 from public.grammar_foundation_stage_progress g0
 where not h.fresh_session and g0.student_id=p.id and g0.module_id=h.module_id and g0.stage_id=h.stage_id
 union all
 select best.score,best.total,best.attempt_count,100*best.score>=h.completion_percent*best.total
 from (
  select r.score,r.total,(count(*) over())::integer attempt_count
  from public.grammar_foundation_stage_runs r
  where h.fresh_session and r.student_id=p.id and r.module_id=h.module_id and r.stage_id=h.stage_id
    and r.completed_at>=greatest(h.created_at,h.start_at) and r.completed_at<=least(h.due_at,coalesce(h.closed_at,'infinity'::timestamptz))
    and r.total>0
  order by r.score::numeric/r.total desc,r.completed_at desc,r.id
  limit 1
 ) best
 ) s on true
 group by h.id
 ) q;
 return result;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_creative_writing_progress_v1()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
SELECT CASE WHEN NOT EXISTS (
 SELECT 1 FROM public.profiles
 WHERE id=auth.uid() AND approved=true AND lower(role) IN ('teacher','admin')
) THEN '[]'::jsonb ELSE
 COALESCE((
  SELECT jsonb_agg(jsonb_build_object(
   'id',h.id,'students',s.students,'completed',s.completed,
   'student_rows',s.student_rows))
  FROM public.homework_assignments h
  CROSS JOIN LATERAL (
   SELECT count(*) AS students,
    count(*) FILTER (WHERE e.status='submitted') AS completed,
    jsonb_agg(jsonb_build_object(
      'name',coalesce(p.name,p.korean_name,p.username),
      'id',p.id,
      'completed',coalesce(e.status='submitted',false),
      'submitted_at',e.submitted_at,
      'stage',CASE WHEN e.status='submitted' THEN 'completed'
          WHEN e.id IS NULL THEN 'not_started'
          WHEN r.spoken_at IS NOT NULL AND r.original_body IS NOT DISTINCT FROM e.body THEN 'speaking_done'
          WHEN r.reviewed_at IS NOT NULL AND r.original_body IS NOT DISTINCT FROM e.body THEN 'reviewed'
          WHEN length(trim(coalesce(e.body,'')))>0 THEN 'writing'
          ELSE 'started' END,
      'draft_title',CASE WHEN e.status<>'submitted' THEN e.title ELSE NULL END,
      'draft_body',CASE WHEN e.status<>'submitted' THEN e.body ELSE NULL END,
      'updated_at',e.updated_at
    ) ORDER BY p.name) AS student_rows
   FROM public.profiles p
   LEFT JOIN LATERAL (
     SELECT id,student_id,title,body,status,submitted_at,updated_at
     FROM public.writing_genius_entries e
     WHERE e.student_id=p.id AND e.prompt_key='homework-'||h.id::text
     ORDER BY e.updated_at DESC LIMIT 1
   ) e ON true
   LEFT JOIN public.writing_genius_diary_reviews r ON r.entry_id=e.id
   WHERE lower(trim(p.class))=lower(trim(h.class)) and lower(p.role)='student' and public.homework_recipient_matches_v1(h.list_meta,p.id)
  ) s
  WHERE h.list_key IN ('writing_genius:diary','writing_genius:topic')
 ),'[]'::jsonb)
END
$function$;

CREATE OR REPLACE FUNCTION public.teacher_free_talking_conversation_mission_progress_v1(p_assignment_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_result jsonb;
begin
 if auth.uid() is null or not exists (
  select 1 from public.profiles p where p.id=auth.uid()
   and p.role in ('teacher','admin') and p.approved is true
 ) then raise exception 'Approved teacher authentication required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'assignment_id',hw.id,'class',hw.class,
  'book_id',hw.list_meta->>'book_id','unit_id',hw.list_meta->>'unit_id',
  'students',coalesce((
   select jsonb_agg(jsonb_build_object(
    'student_id',st.id,'name',coalesce(nullif(st.name,''),nullif(st.korean_name,''),'Student'),
    'korean_name',st.korean_name,
    'passed',least(8,coalesce(pr.contributions,0)),'total',8,
    'percent',least(100,round(least(8,coalesce(pr.contributions,0))*12.5)::integer),
    'complete',coalesce(pr.contributions,0)>=8,
    'last_activity',pr.updated_at
   ) order by st.name)
   from public.profiles st
   left join public.free_talking_conversation_progress pr
    on pr.student_id=st.id and pr.book_id::text=hw.list_meta->>'book_id'
     and pr.unit_id::text=hw.list_meta->>'unit_id'
   where st.class=hw.class and st.role='student' and st.approved is true and public.homework_recipient_matches_v1(hw.list_meta,st.id)
  ),'[]'::jsonb)
 ) order by hw.created_at desc),'[]'::jsonb) into v_result
 from public.homework_assignments hw
 where hw.list_meta->>'source_app'='free_talking_genius'
   and hw.list_meta->>'mission_mode'='conversation'
   and (p_assignment_id is null or hw.id=p_assignment_id);
 return v_result;
end;
$function$;

CREATE OR REPLACE FUNCTION public.teacher_free_talking_mission_progress_v1(p_assignment_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_actor uuid := (select auth.uid());
  v_result jsonb;
begin
  if v_actor is null or not exists (
    select 1 from public.profiles p
    where p.id = v_actor
      and p.role in ('teacher','admin')
      and p.approved is true
  ) then
    raise exception 'Approved teacher authentication required'
      using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'assignment_id', hw.id,
    'class', hw.class,
    'book_id', hw.list_meta->>'book_id',
    'unit_id', hw.list_meta->>'unit_id',
    'students', coalesce((
      select jsonb_agg(jsonb_build_object(
        'student_id', st.id,
        'name', coalesce(nullif(st.name,''),nullif(st.korean_name,''),'Student'),
        'korean_name',st.korean_name,
        'passed',least(8,coalesce(activity.passed,0)),
        'total',8,
        'percent',round(least(8,coalesce(activity.passed,0))*12.5)::integer,
        'complete',coalesce(activity.passed,0)>=8,
        'last_activity',activity.last_activity
      ) order by st.name)
      from public.profiles st
      left join lateral (
        select count(distinct att.question_id)::integer as passed,
               max(att.created_at) as last_activity
        from public.free_talking_sessions sess
        join public.free_talking_attempts att on att.session_id=sess.id and att.student_id=st.id
        where sess.student_id=st.id
          and sess.book_id::text=hw.list_meta->>'book_id'
          and sess.unit_id::text=hw.list_meta->>'unit_id'
          and sess.mode='speaking'
          and (coalesce(hw.list_meta->>'fresh_session','false')<>'true'
               or att.created_at >= coalesce(hw.start_at,hw.created_at))
          and coalesce(att.score_total_v2,
             round((coalesce(att.grammar_points,0)+coalesce(att.quality_points,0))*2.5)::integer)>=8
          and case when att.rubric_v2->>'pass_score'='8'
            then att.rubric_v2->>'passed'='true'
            else coalesce(att.rubric_v2->>'passed','true')<>'false'
          end
      ) activity on true
      where st.class=hw.class and st.role='student' and st.approved is true and public.homework_recipient_matches_v1(hw.list_meta,st.id)
    ),'[]'::jsonb)
  ) order by hw.created_at desc),'[]'::jsonb)
  into v_result
  from public.homework_assignments hw
  where (hw.list_key like 'free_talking:%'
     or hw.list_meta->>'source_app'='free_talking_genius')
    and (p_assignment_id is null or hw.id=p_assignment_id);
  return v_result;
end;
$function$;

CREATE OR REPLACE FUNCTION public.teacher_puzzle_homework_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare output jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and approved is true and lower(role) in ('teacher','admin')) then raise exception 'not_authorized' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'students',q.students,'completed',q.completed,'student_rows',q.student_rows)),'[]'::jsonb) into output
 from public.homework_assignments h cross join lateral (
  select count(*) students,count(c.student_id) completed,
   coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(p.name,p.korean_name,p.username),'completed',c.student_id is not null,'stars',c.stars,'completed_at',c.completed_at) order by p.name) filter(where p.id is not null),'[]'::jsonb) student_rows
  from public.profiles p left join public.puzzle_homework_completions c on c.assignment_id=h.id and c.student_id=p.id
  where lower(trim(p.class))=lower(trim(h.class)) and lower(p.role)='student' and public.homework_recipient_matches_v1(h.list_meta,p.id)
 ) q where h.list_meta->>'creative_type'='puzzles';
 return output;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_writing_sentence_homework_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare output jsonb;
begin
 if auth.uid() is null or not exists(
   select 1 from public.profiles where id=auth.uid() and approved=true and lower(role) in ('teacher','admin')
 ) then raise exception 'not_authorized' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
   'id',h.id,'students',x.students,'completed',x.completed,
   'progress_percent',x.progress_percent,'checked',x.checked,
   'total_questions',x.total_questions,'student_rows',x.student_rows
 )),'[]'::jsonb) into output
 from public.homework_assignments h
 cross join lateral (
  select count(*)::integer students,
    count(*) filter(where r.status='completed')::integer completed,
    coalesce(round(100 * sum(r.checked)::numeric / nullif(sum(r.total),0)),0)::integer progress_percent,
    coalesce(sum(r.checked),0)::integer checked,
    coalesce(sum(r.total),0)::integer total_questions,
    coalesce(jsonb_agg(jsonb_build_object(
      'id',p.id,'name',coalesce(p.name,p.korean_name,p.username),
      'completed',r.status='completed','completed_at',r.completed_at,
      'checked',r.checked,'total',r.total,
      'progress_percent',case when r.total>0 then round(100*r.checked::numeric/r.total)::integer else 0 end
    ) order by p.name) filter(where p.id is not null),'[]'::jsonb) student_rows
  from public.profiles p
  left join lateral (
   select s.status,s.completed_at,
     jsonb_array_length(coalesce(s.questions,'[]'::jsonb))::integer total,
     least(jsonb_array_length(coalesce(s.questions,'[]'::jsonb)),
       (select count(*)::integer from jsonb_array_elements(coalesce(s.responses,'[]'::jsonb)) response
        where response ? 'feedback' or response ? 'firstFeedback'))::integer checked
   from public.writing_genius_sentence_sessions s
   where s.student_id=p.id and s.assignment_id=h.id
   order by s.completed_at desc nulls last,s.created_at desc limit 1
  ) r on true
  where lower(trim(p.class))=lower(trim(h.class)) and lower(p.role)='student' and public.homework_recipient_matches_v1(h.list_meta,p.id)
 ) x where h.list_key='writing_genius:sentence';
 return output;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_sentence_genius_homework_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists(
 select 1 from public.profiles where id=auth.uid() and approved is true and lower(role) in ('teacher','admin')
 ) then raise exception 'not_authorized' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'student_rows',coalesce(s.student_rows,'[]'::jsonb))),'[]'::jsonb)
 into result
 from public.homework_assignments h
 cross join lateral (
  select coalesce(jsonb_agg(jsonb_build_object(
  'student_id',p.id,'name',coalesce(p.name,p.korean_name,p.username),
  'done',coalesce(a.done,0),
  'total',coalesce(jsonb_array_length(h.list_meta->'target_sentence_ids'),0)*coalesce(jsonb_array_length(h.list_meta->'required_modes'),0),
  'completed',coalesce(a.done,0)>0 and coalesce(a.done,0)>=coalesce(jsonb_array_length(h.list_meta->'target_sentence_ids'),0)*coalesce(jsonb_array_length(h.list_meta->'required_modes'),0))
  order by p.name),'[]'::jsonb) student_rows
  from public.profiles p
  left join lateral(
   select count(*)::integer done from public.sg_homework_evidence_v1(h.id,p.id)
  ) a on true
  where lower(trim(p.class))=lower(trim(h.class)) and lower(p.role)='student' and public.homework_recipient_matches_v1(h.list_meta,p.id)
 ) s
 where h.source_type='sentence_genius' or h.list_meta->>'app'='sentence_genius';
 return result;
end $function$;

CREATE OR REPLACE FUNCTION public.student_complete_puzzle_homework_v1(p_assignment_id uuid, p_mode text, p_session_id text, p_stars integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare h record; student record; expected text;
begin
 if auth.uid() is null then raise exception 'authentication_required' using errcode='42501';end if;
 select class, list_key,list_meta, active,start_at from public.homework_assignments where id=p_assignment_id into h;
 if not found or h.active is false or coalesce(h.list_meta->>'creative_type','')<>'puzzles' then raise exception 'invalid_puzzle_assignment' using errcode='22023';end if;
 select class,role,approved into student from public.profiles where id=auth.uid();
 if not found or student.approved is not true or lower(student.role)<>'student' or lower(trim(student.class))<>lower(trim(h.class)) then raise exception 'not_assigned_to_student' using errcode='42501';end if;
 if not public.homework_recipient_matches_v1(h.list_meta,auth.uid()) then raise exception 'not_assigned_to_student' using errcode='42501';end if;
 if h.start_at is not null and h.start_at>now() then raise exception 'homework_not_started' using errcode='22023';end if;
 expected=lower(coalesce(h.list_meta->>'kind',split_part(h.list_key,':',2)));
 if expected<>lower(coalesce(p_mode,'')) or expected not in ('boggle','wordsearch','crossword','mixmatch') then raise exception 'wrong_puzzle_mode' using errcode='22023';end if;
 if length(coalesce(p_session_id,''))<8 or length(p_session_id)>150 then raise exception 'invalid_session' using errcode='22023';end if;
 insert into public.puzzle_homework_completions(assignment_id,student_id,puzzle_mode,session_id,stars)
 values(p_assignment_id,auth.uid(),expected,p_session_id,least(5,greatest(0,coalesce(p_stars,0))))
 on conflict(assignment_id,student_id) do nothing;
 return jsonb_build_object('success',true,'assignment_id',p_assignment_id,'completed',true);
end $function$;

CREATE OR REPLACE FUNCTION public.run_due_homework_app_recurrences()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare item record; new_count int:=0; new_task uuid;
begin
 if session_user not in ('postgres','supabase_admin') then raise exception 'cron only';end if;
 for item in
  select * from public.homework_recurring_app_schedules
  where active=true and next_due_at <= now()+interval '1 day'
  order by next_due_at for update skip locked
 loop
  if item.source_table='grammar_foundation_homework' then
   begin
    perform private.validate_homework_recipients_v1(h.class_name,to_jsonb(h.target_student_ids)) from public.grammar_foundation_homework h where h.id=item.source_id;
   exception when sqlstate '22023' then
    update public.homework_recurring_app_schedules set active=false where id=item.id;continue;
   end;
   insert into public.grammar_foundation_homework
    (batch_id,class_name,module_id,stage_id,module_title,stage_title,completion_percent,due_at,start_at,created_by,active,fresh_session,target_student_ids)
   select gen_random_uuid(),class_name,module_id,stage_id,module_title,stage_title,completion_percent,item.next_due_at,now(),created_by,true,fresh_session,target_student_ids
   from public.grammar_foundation_homework where id=item.source_id;
  elsif item.source_table='sentence_genius_homework' then
   insert into public.sentence_genius_homework
    (class_name,book_id,book_title,unit_id,unit_label,title,target_sentence_ids,required_modes,due_at,created_by,active)
   select class_name,book_id,book_title,unit_id,unit_label,title,target_sentence_ids,required_modes,item.next_due_at,created_by,true
   from public.sentence_genius_homework where id=item.source_id;
  elsif item.source_table='test_prep_tasks' then
   insert into public.test_prep_tasks
    (created_by,group_id,plan_id,student_id,lesson,practice_type,title,target_count,due_at,active,unit_id)
   select created_by,group_id,plan_id,student_id,lesson,practice_type,title,target_count,item.next_due_at,true,unit_id
   from public.test_prep_tasks where id=item.source_id returning id into new_task;
   if new_task is not null then
    insert into public.test_prep_homework_sets(task_id,student_id,question_ids)
    select new_task,student_id,question_ids from public.test_prep_homework_sets where task_id=item.source_id
    on conflict(task_id) do nothing;
   end if;
  end if;
  if found then new_count:=new_count+1;else update public.homework_recurring_app_schedules set active=false where id=item.id;continue;end if;
  update public.homework_recurring_app_schedules set next_due_at=next_due_at+(interval '1 day'*interval_days) where id=item.id;
 end loop;
 return new_count;
end $function$;

CREATE OR REPLACE FUNCTION public.finalize_writing_homework_after_speech_v1()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
 if new.spoken_at is not null and length(trim(coalesce(new.spoken_transcript,'')))>0 then
  update public.writing_genius_entries e
   set status='submitted',submitted_at=coalesce(e.submitted_at,new.spoken_at)
   where e.id=new.entry_id and e.student_id=new.student_id
     and e.kind='diary' and e.status='draft'
     and e.prompt_key like 'homework-%'
     and e.body=new.original_body
     and exists(select 1 from public.homework_assignments h where h.id::text=substring(e.prompt_key from 10) and h.list_key='writing_genius:diary' and public.homework_recipient_matches_v1(h.list_meta,new.student_id));
 end if;
 return new;
end $function$;
revoke all on function public.sg_homework_create_v3(text,uuid,text,uuid,text,text,uuid[],text[],timestamptz,boolean,uuid[]) from public,anon;
grant execute on function public.sg_homework_create_v3(text,uuid,text,uuid,text,text,uuid[],text[],timestamptz,boolean,uuid[]) to authenticated;

CREATE OR REPLACE FUNCTION public.award_vocab_golden_unit_v1(p_student_id uuid, p_book_id uuid, p_unit_id uuid, p_quiz_total integer, p_spelling_total integer, p_speaking_total integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  s public.student_vocab_unit_snapshot_v1;
  v_existing public.student_achievements;
  v_row public.student_achievements;
  v_earned_now boolean := false;
  v_coach_ready boolean := false;
  v_coach_assignment uuid;
begin
  if p_quiz_total <= 0 or p_spelling_total <= 0 or p_speaking_total < 0 then
    return jsonb_build_object('success',false,'eligible',false,'reason','invalid_eligible_counts');
  end if;

  select * into v_existing
  from public.student_achievements
  where student_id=p_student_id
    and achievement_type='vocab_golden_unit'
    and book_id=p_book_id
    and unit_id=p_unit_id;

  if found then
    return jsonb_build_object(
      'success',true,'eligible',true,'earned',true,'earned_now',false,
      'achievement',jsonb_build_object(
        'book_id',v_existing.book_id,'unit_id',v_existing.unit_id,
        'earned_at',v_existing.earned_at,'metadata',v_existing.metadata
      )
    );
  end if;

  s := public.refresh_student_vocab_unit_snapshot_v1(p_student_id,p_book_id,p_unit_id,'study-v1');

  -- Coach is an assignment-only alternative for beginner homework.
  -- It never alters the student's independent Spelling Test mastery.
  select h.id into v_coach_assignment
  from public.homework_assignments h
  where h.source_type='vocab_study'
    and h.list_meta->>'coach_golden_enabled'='true'
    and h.list_meta->'required_modes' ? 'spelling_coach'
    and not (h.list_meta->'required_modes' ? 'spelling_test')
    and h.list_meta->>'source_book_id'=p_book_id::text
    and (h.list_meta->>'source_unit_id'=p_unit_id::text
        or (jsonb_typeof(h.list_meta->'source_unit_ids')='array'
            and h.list_meta->'source_unit_ids' ? p_unit_id::text))
    and (h.active IS TRUE)
    and (h.class=(select p.class from public.profiles p where p.id=p_student_id))
    and public.homework_recipient_matches_v1(h.list_meta,p_student_id)
    and (select count(*) from public.study_assignment_targets t where t.assignment_id=h.id)>=p_spelling_total
    and not exists (
      select 1 from public.study_assignment_targets t
      where t.assignment_id=h.id
        and not public.vocab_assignment_cell_pass_v2(h.id,p_student_id,t.lexical_entry_id,'spelling_coach')
    )
  order by h.created_at desc limit 1;
  v_coach_ready := v_coach_assignment is not null;

  if coalesce(s.vocabulary_passed_count,0) < p_quiz_total
     or (coalesce(s.spelling_test_passed_count,0) < p_spelling_total and not v_coach_ready)
     or (p_speaking_total > 0 and coalesce(s.speaking_passed_count,0) < p_speaking_total) then
    return jsonb_build_object(
      'success',true,'eligible',false,'earned',false,'earned_now',false,
      'progress',jsonb_build_object(
        'quiz_passed',coalesce(s.vocabulary_passed_count,0),
        'quiz_total',p_quiz_total,
        'spelling_passed',coalesce(s.spelling_test_passed_count,0),
        'spelling_total',p_spelling_total,
        'speaking_passed',coalesce(s.speaking_passed_count,0),
        'speaking_total',p_speaking_total
      )
    );
  end if;

  insert into public.student_achievements(
    student_id,achievement_type,book_id,unit_id,metadata
  ) values (
    p_student_id,'vocab_golden_unit',p_book_id,p_unit_id,
    jsonb_build_object(
      'quiz_total',p_quiz_total,
      'spelling_total',p_spelling_total,
      'speaking_total',p_speaking_total,
      'spelling_route',case when v_coach_ready and coalesce(s.spelling_test_passed_count,0)<p_spelling_total then 'spelling_coach' else 'spelling_test' end,
      'coach_assignment_id',v_coach_assignment,
      'reward_scheme','vocab-golden-unit-v1'
    )
  )
  on conflict (student_id,achievement_type,book_id,unit_id) do nothing
  returning * into v_row;

  if found then
    v_earned_now := true;
  else
    select * into v_row
    from public.student_achievements
    where student_id=p_student_id
      and achievement_type='vocab_golden_unit'
      and book_id=p_book_id
      and unit_id=p_unit_id;
  end if;

  return jsonb_build_object(
    'success',true,'eligible',true,'earned',true,'earned_now',v_earned_now,
    'achievement',jsonb_build_object(
      'book_id',v_row.book_id,'unit_id',v_row.unit_id,
      'earned_at',v_row.earned_at,'metadata',v_row.metadata
    )
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.jelly_energy_evidence_v1(p_class text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_role text; v_class text; v_target text; v_result jsonb;
begin
 select p.role,p.class into v_role,v_class from public.profiles p
 where p.id=auth.uid() and p.approved=true;
 if v_role in ('teacher','admin') then
  if nullif(trim(p_class),'') is null then raise exception 'Class required' using errcode='22023'; end if;
  v_target:=lower(trim(p_class));
 elsif v_role='student' then
  if p_class is not null then raise exception 'Student access is self only' using errcode='42501'; end if;
  v_target:=lower(trim(v_class));
 else
  raise exception 'Approved login required' using errcode='42501';
 end if;
 with roster as (
  select p.id,p.class from public.profiles p
  where p.role='student' and p.approved=true
  and ((v_role='student' and p.id=auth.uid()) or
       (v_role in ('teacher','admin') and lower(trim(p.class))=v_target and coalesce(p.is_ghost,false)=false))
 ), books as (
  select distinct on (b.book_id) b.book_id,b.book_title,b.catalog_level,
   case when b.book_title ilike 'Grammar Ten%' then 'grammar_ten_'||(regexp_match(b.book_title,'([0-9]+) Abort the migration on a broken recipient predicate.
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002';
begin
 if not public.homework_recipient_matches_v1('{}'::jsonb,a)
 or not public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),a)
 or public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),b)
 or public.homework_recipient_matches_v1('{"target_student_ids":"invalid"}'::jsonb,a) then
  raise exception 'Recipient predicate failed';
 end if;
end $$;
commit;
))[1]
    when b.book_title ~* '^Oxford Buzz [0-9]+ Abort the migration on a broken recipient predicate.
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002';
begin
 if not public.homework_recipient_matches_v1('{}'::jsonb,a)
 or not public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),a)
 or public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),b)
 or public.homework_recipient_matches_v1('{"target_student_ids":"invalid"}'::jsonb,a) then
  raise exception 'Recipient predicate failed';
 end if;
end $$;
commit;
 then 'buzz'||(regexp_match(b.book_title,'([0-9]+) Abort the migration on a broken recipient predicate.
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002';
begin
 if not public.homework_recipient_matches_v1('{}'::jsonb,a)
 or not public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),a)
 or public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),b)
 or public.homework_recipient_matches_v1('{"target_student_ids":"invalid"}'::jsonb,a) then
  raise exception 'Recipient predicate failed';
 end if;
end $$;
commit;
))[1]
    when b.book_title ~* '^Everybody Up [0-9]+' then 'eu'||(regexp_match(b.book_title,'^Everybody Up ([0-9]+)'))[1]
    else null end grammar_key
  from public.class_book_assignments b join public.classes c on c.id=b.class_id
  where b.status='active' and c.status='active' and lower(trim(c.name))=v_target and b.book_id is not null
  order by b.book_id,b.created_at desc nulls last,b.id
 ), words as (
  select v.student_id,v.book_id,v.unit_id,v.vocabulary_passed_count vocabulary,
   v.spelling_coach_passed_count spelling_coach,v.spelling_test_passed_count spelling_test,v.speaking_passed_count speaking
  from public.student_vocab_unit_snapshot_v1 v join roster r on r.id=v.student_id join books b on b.book_id=v.book_id
 ), sentence_passes as (
  select a.student_id,a.book_id,a.unit_id::text unit_id,a.skill,a.content_id sentence_id
  from public.study_attempts a join roster r on r.id=a.student_id join books b on b.book_id=a.book_id
  where a.skill in ('sentence_coach','sentence_unscramble','sentence_speaking') and a.is_correct=true and a.content_id is not null
  union
  select a.student_id,b.book_id,h.list_meta->>'source_unit_id',('sentence_'||a.mode)::text,a.sentence_id
  from public.sentence_genius_homework_answers a join roster r on r.id=a.student_id
  join public.homework_assignments h on h.id=a.assignment_id
  join books b on b.book_id::text=h.list_meta->>'source_book_id'
  where h.list_meta->>'app'='sentence_genius' and h.list_meta->>'source_unit_id' is not null
 ), sentences as (
  select student_id,book_id,unit_id,skill,count(distinct sentence_id)::int done
  from sentence_passes group by 1,2,3,4
 ), writing as (
  select s.student_id,b.book_id,s.unit_id,s.exercise_type,
    bool_or(s.status='completed' or s.completed_at is not null) completed
  from public.writing_genius_sentence_sessions s join roster r on r.id=s.student_id
  join books b on b.book_id::text=s.book_id where s.unit_id is not null
  group by 1,2,3,4
 ), grammar_rows as (
  select g.student_id,b.book_id,g.chapter_number::int unit_number,g.mode::text skill,
   least(case when g.book_key='grammar_ten_2' then 8 else 5 end,
     greatest(0,coalesce(g.best_correct,0),coalesce(cardinality(g.mastered_question_ids),0)))::int done,
   (case when g.book_key='grammar_ten_2' then 8 else 5 end)::int total
  from public.student_grammar_book_chapter_progress g join roster r on r.id=g.student_id
  join books b on b.grammar_key=g.book_key where g.mode in ('choose','check','hunt')
  union all
  select c.student_id,b.book_id,(h.list_meta->>'chapter')::int,c.mode::text,
   least(case when h.list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end,
     greatest(0,coalesce(c.correct_count,0),coalesce(cardinality(c.mastered_question_ids),0)))::int,
   (case when h.list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end)::int
  from public.grammar_book_homework_completions c join roster r on r.id=c.student_id
  join public.homework_assignments h on h.id=c.assignment_id and h.source_type='grammar_books'
  join books b on b.book_id::text=h.list_meta->>'source_book_id' and b.grammar_key=h.list_meta->>'book_key'
  where c.mode in ('choose','check','hunt') and (h.list_meta->>'chapter') ~ '^[0-9]+ Abort the migration on a broken recipient predicate.
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002';
begin
 if not public.homework_recipient_matches_v1('{}'::jsonb,a)
 or not public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),a)
 or public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),b)
 or public.homework_recipient_matches_v1('{"target_student_ids":"invalid"}'::jsonb,a) then
  raise exception 'Recipient predicate failed';
 end if;
end $$;
commit;

 ), grammar_grouped as (
  select student_id,book_id,unit_number,skill,max(done) done,max(total) total from grammar_rows group by 1,2,3,4
 ), grammar_gold as (
  select student_id,book_id,unit_number from grammar_grouped
  group by 1,2,3 having count(*) filter(where done>=total)=3
 ), talking_gold as (
  select distinct s.student_id,s.book_id,s.unit_number
  from public.free_talking_sessions s join roster r on r.id=s.student_id join books b on b.book_id=s.book_id
  where s.mode='speaking' and s.status='completed'
 ), conversation_gold as (
  select distinct p.student_id,p.book_id,p.unit_id
  from public.free_talking_conversation_progress p join roster r on r.id=p.student_id join books b on b.book_id=p.book_id
  where p.contributions>=8 and exists (
    select 1 from public.homework_assignments h
    where h.class=r.class and h.list_meta->>'source_app'='free_talking_genius' and h.list_meta->>'mission_mode'='conversation'
      and public.homework_recipient_matches_v1(h.list_meta,p.student_id)
      and h.list_meta->>'book_id'=p.book_id::text and h.list_meta->>'unit_id'=p.unit_id::text
  )
 ), puzzles_gold as (
  select s.user_id student_id,b.book_id
  from public.progress_sessions s join roster r on r.id=s.user_id join books b on b.book_id::text=s.summary->>'book_id'
  where s.mode in ('wordsearch','crossword','boggle','mixmatch','wordle')
   and s.ended_at is not null and s.summary->>'completed'='true'
  group by 1,2 having count(distinct s.mode)=5
 ), claims as (
  select j.student_id,j.book_id,j.unit_id,j.app from public.teacher_unit_jelly_rewards j join roster r on r.id=j.student_id
 )
 select jsonb_build_object(
  'students',coalesce((select jsonb_agg(id) from roster),'[]'::jsonb),
  'books',coalesce((select jsonb_agg(to_jsonb(b)) from books b),'[]'::jsonb),
  'words',coalesce((select jsonb_agg(to_jsonb(w)) from words w),'[]'::jsonb),
  'sentences',coalesce((select jsonb_agg(to_jsonb(s)) from sentences s),'[]'::jsonb),
  'writing',coalesce((select jsonb_agg(to_jsonb(w)) from writing w),'[]'::jsonb),
  'grammar',coalesce((select jsonb_agg(to_jsonb(g)) from grammar_gold g),'[]'::jsonb),
  'talking',coalesce((select jsonb_agg(to_jsonb(t)) from talking_gold t),'[]'::jsonb),
  'freeconversation',coalesce((select jsonb_agg(to_jsonb(f)) from conversation_gold f),'[]'::jsonb),
  'puzzles',coalesce((select jsonb_agg(to_jsonb(p)) from puzzles_gold p),'[]'::jsonb),
  'claims',coalesce((select jsonb_agg(to_jsonb(c)) from claims c),'[]'::jsonb)
 ) into v_result;
 return v_result;
end
$function$;

CREATE OR REPLACE FUNCTION public.run_due_homework_recurrences()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare item record; src public.homework_assignments%rowtype; made int:=0;
begin
 if session_user not in ('postgres','supabase_admin') then raise exception 'cron only';end if;
 for item in select * from public.homework_recurring_schedules where active=true and next_due_at<=now()+interval '1 day' order by next_due_at for update skip locked loop
  select * into src from public.homework_assignments where id=item.source_assignment_id;
  if found then
   begin
    perform private.validate_homework_recipients_v1(src.class,src.list_meta->'target_student_ids');
   exception when sqlstate '22023' then
    update public.homework_recurring_schedules set active=false where id=item.id;continue;
   end;
   insert into public.homework_assignments(created_by,class,title,description,source_type,list_key,list_title,list_meta,start_at,due_at,status,goal_type,goal_value,allow_manual_complete,active)
   values(src.created_by,src.class,src.title,src.description,src.source_type,src.list_key,src.list_title,coalesce(src.list_meta,'{}'::jsonb)-'run_tokens',now(),item.next_due_at,'active',src.goal_type,src.goal_value,src.allow_manual_complete,true);
   made:=made+1;
  else
   update public.homework_recurring_schedules set active=false where id=item.id;continue;
  end if;
  update public.homework_recurring_schedules set next_due_at=next_due_at+(interval '1 day'*interval_days) where id=item.id;
 end loop;
 return made;
end $function$;

-- Read-only invariant checks. Abort the migration on a broken recipient predicate.
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001'; b uuid:='00000000-0000-0000-0000-000000000002';
begin
 if not public.homework_recipient_matches_v1('{}'::jsonb,a)
 or not public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),a)
 or public.homework_recipient_matches_v1(jsonb_build_object('target_student_ids',jsonb_build_array(a)),b)
 or public.homework_recipient_matches_v1('{"target_student_ids":"invalid"}'::jsonb,a) then
  raise exception 'Recipient predicate failed';
 end if;
 if not public.homework_recipient_matches_v1('{"target_student_ids":[]}'::jsonb,a) then raise exception 'Legacy class assignment compatibility failed';end if;
 begin
  perform private.validate_homework_recipients_v1('__invalid_homework_class__',jsonb_build_array(a));
  raise exception 'Invalid recipient was accepted';
 exception when sqlstate '22023' then null;
 end;
end $$;
commit;
