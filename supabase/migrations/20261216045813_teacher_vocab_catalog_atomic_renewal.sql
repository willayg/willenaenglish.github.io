CREATE OR REPLACE FUNCTION public.teacher_vocab_catalog_save_v1(p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_class text:=trim(p_payload->>'class'); v_title text:=trim(p_payload->>'title');
 v_meta jsonb:=p_payload->'list_meta'; v_due timestamptz:=(p_payload->>'due_at')::timestamptz;
 v_book uuid; v_unit uuid; v_modes text[]; v_targets uuid[]; v_scope text[]; v_fresh boolean;
 v_coach boolean; v_id uuid; v_renewed boolean:=false;
begin
 if v_user is null or not exists(select 1 from public.profiles p where p.id=v_user and lower(trim(p.role)) in ('teacher','admin') and p.approved is true) then
  raise exception 'Teacher access required' using errcode='42501';
 end if;
 if p_payload->>'source_type' is distinct from 'vocab_study' or jsonb_typeof(v_meta) is distinct from 'object'
 or v_meta->>'source_app' is distinct from 'vocab_catalog' or v_meta->>'workload_mode' is distinct from 'all'
 or v_class is null or not exists(select 1 from public.classes c where c.name=v_class and c.status='active')
 or coalesce(length(v_title),0) not between 1 and 240 or v_due is null or v_due<now() or v_due>now()+interval '1 year'
 or jsonb_typeof(p_payload->'targets') is distinct from 'array' or jsonb_typeof(v_meta->'required_modes') is distinct from 'array'
 or jsonb_array_length(p_payload->'targets') not between 1 and 1000 then
  raise exception 'Invalid vocabulary assignment' using errcode='22023';
 end if;
 v_book:=(v_meta->>'source_book_id')::uuid; v_unit:=(v_meta->>'source_unit_id')::uuid;
 v_fresh:=coalesce((v_meta->>'fresh_session')::boolean,false);
 v_coach:=coalesce((v_meta->>'coach_golden_enabled')::boolean,false);
 select array_agg(distinct x order by x) into v_modes from jsonb_array_elements_text(v_meta->'required_modes') x;
 select array_agg(distinct (x->>'lexical_entry_id')::uuid order by (x->>'lexical_entry_id')::uuid) into v_targets from jsonb_array_elements(p_payload->'targets') x;
 if v_book is null or v_unit is null or v_meta->'source_unit_ids' is distinct from jsonb_build_array(v_unit)
 or coalesce(cardinality(v_modes),0) not between 1 and 3 or not v_modes <@ array['quiz','speaking','spelling_test','spelling_coach']::text[]
 or ('spelling_test'=any(v_modes) and 'spelling_coach'=any(v_modes))
 or v_coach is distinct from ('spelling_coach'=any(v_modes))
 or cardinality(v_targets) is distinct from jsonb_array_length(p_payload->'targets')
 or array_position(v_targets,null) is not null
 or exists(select 1 from jsonb_array_elements(p_payload->'targets') x where coalesce(length(trim(x->>'english')),0) not between 1 and 500 or coalesce(length(trim(x->>'korean')),0) not between 1 and 500)
 then raise exception 'Invalid vocabulary targets or modes' using errcode='22023'; end if;
 if v_meta ? 'target_student_ids' then
  if jsonb_typeof(v_meta->'target_student_ids') is distinct from 'array' or jsonb_array_length(v_meta->'target_student_ids')=0 then raise exception 'Select at least one student' using errcode='22023'; end if;
  perform private.validate_homework_recipients_v1(v_class,v_meta->'target_student_ids');
  select array_agg(distinct x order by x) into v_scope from jsonb_array_elements_text(v_meta->'target_student_ids') x;
 end if;
 -- Serialize submissions for the same class/unit. Match evidence-bearing targets, not group labels or titles.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('wg-catalog:'||v_class||':'||v_unit::text,0));
 if not v_fresh then
  select h.id into v_id from public.homework_assignments h
  where h.class=v_class and h.source_type='vocab_study' and h.status<>'cancelled'
  and h.list_meta->>'source_book_id'=v_book::text and h.list_meta->>'source_unit_id'=v_unit::text
  and coalesce(h.list_meta->>'fresh_session','false')='false'
  and coalesce(h.list_meta->>'workload_mode','all')='all'
  and coalesce(h.list_meta->>'coach_golden_enabled','false')=v_coach::text
  and coalesce(h.list_meta->'source_unit_ids',jsonb_build_array(v_unit))=jsonb_build_array(v_unit)
  and h.goal_type='clean_pass' and h.goal_value=100
  and (select array_agg(distinct x order by x) from jsonb_array_elements_text(coalesce(h.list_meta->'required_modes','[]'::jsonb)) x)=v_modes
  and coalesce((select array_agg(distinct x order by x) from jsonb_array_elements_text(coalesce(h.list_meta->'target_student_ids','[]'::jsonb)) x),'{}'::text[])=coalesce(v_scope,'{}'::text[])
  and (select array_agg(distinct t.lexical_entry_id order by t.lexical_entry_id) from public.study_assignment_targets t where t.assignment_id=h.id)=v_targets
  order by (h.active is true and h.status='active' and h.ended_at is null) desc,h.created_at desc,h.id limit 1 for update of h;
  if found then
   update public.homework_assignments set due_at=v_due,active=true,status='active',ended_at=null where id=v_id;
   v_renewed:=true;
  end if;
 end if;
 if not v_renewed then
  -- Only store the supported catalog metadata; do not trust arbitrary client fields.
  v_meta:=jsonb_build_object('source_app','vocab_catalog','source_book_id',v_book,'source_unit_id',v_unit,'unit_id',v_unit,'source_unit_ids',jsonb_build_array(v_unit),'required_modes',to_jsonb(v_modes),'workload_mode','all','fresh_session',v_fresh,'coach_golden_enabled',v_coach,'assignment_group_id',left(v_meta->>'assignment_group_id',150),'assignment_group_title',left(v_meta->>'assignment_group_title',300));
  if v_scope is not null then v_meta:=v_meta||jsonb_build_object('target_student_ids',to_jsonb(v_scope)); end if;
  insert into public.homework_assignments(class,title,description,source_type,list_key,list_title,list_meta,start_at,due_at,status,goal_type,goal_value,active,created_by)
  values(v_class,v_title,'Word Genius textbook vocabulary','vocab_study','vocab_catalog:'||v_book::text||':'||v_unit::text,v_title,v_meta,now(),v_due,'active','clean_pass',100,true,v_user) returning id into v_id;
  insert into public.study_assignment_targets(assignment_id,lexical_entry_id,position,english_snapshot,korean_snapshot)
  select v_id,(x->>'lexical_entry_id')::uuid,(n-1)::integer,trim(x->>'english'),trim(x->>'korean') from jsonb_array_elements(p_payload->'targets') with ordinality t(x,n);
 end if;
 return jsonb_build_object('success',true,'assignment',jsonb_build_object('id',v_id),'renewed',v_renewed);
end $function$
;
revoke all on function public.teacher_vocab_catalog_save_v1(jsonb) from public,anon,authenticated;
grant execute on function public.teacher_vocab_catalog_save_v1(jsonb) to authenticated;
