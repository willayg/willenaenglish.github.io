CREATE OR REPLACE FUNCTION public.teacher_creative_writing_progress_v1()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
SELECT CASE WHEN NOT EXISTS (
 SELECT 1 FROM public.profiles
 WHERE id=auth.uid() AND approved=true AND lower(role) IN ('teacher','admin','agents')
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
      'name',coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username),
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
  WHERE h.list_key IN ('writing_genius:diary','writing_genius:topic') AND private.can_view_family_class(h.class)
 ),'[]'::jsonb)
END
$function$;

CREATE OR REPLACE FUNCTION public.teacher_curriculum_skill_progress_v1(p_class text, p_book_id uuid, p_unit_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_rows jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role in ('teacher','admin','agents') and approved=true)
 then raise exception 'Staff login required' using errcode='42501'; end if;
 if not private.can_view_family_class(p_class) then raise exception 'Class not authorized' using errcode='42501'; end if;
 if not exists(select 1 from public.class_book_assignments b join public.classes c on c.id=b.class_id
 where b.book_id=p_book_id and c.status='active' and b.status='active' and lower(trim(c.name))=lower(trim(p_class)))
 then raise exception 'Unassigned class book' using errcode='22023'; end if;
 with roster as (
 select id from public.profiles where role='student' and approved=true and coalesce(is_ghost,false)=false and lower(trim(class))=lower(trim(p_class))
 ), sentence as (
 select a.student_id,a.skill,count(distinct a.content_id) as passed
 from public.study_attempts a join roster r on r.id=a.student_id
 where a.book_id=p_book_id and a.unit_id=p_unit_id and a.is_correct=true
 and a.skill in ('sentence_coach','sentence_unscramble','sentence_speaking')
 and a.content_id is not null
 group by a.student_id,a.skill
 ), sentence_json as (
 select student_id,jsonb_object_agg(skill,passed) counts from sentence group by student_id
 )
 select coalesce(jsonb_agg(jsonb_build_object(
 'student_id',r.id,
 'vocabulary',coalesce(v.vocabulary_passed_count,0),
 'spelling_coach',coalesce(v.spelling_coach_passed_count,0),
 'spelling_test',coalesce(v.spelling_test_passed_count,0),
 'speaking',coalesce(v.speaking_passed_count,0),
 'sentence',coalesce(s.counts,'{}'::jsonb),
 'last_at',greatest(v.updated_at,(
 select max(a.created_at) from public.study_attempts a
 where a.student_id=r.id and a.book_id=p_book_id and a.unit_id=p_unit_id
 and a.skill in ('sentence_coach','sentence_unscramble','sentence_speaking')
 ))
 )), '[]'::jsonb) into v_rows
 from roster r
 left join public.student_vocab_unit_snapshot_v1 v
 on v.student_id=r.id and v.book_id=p_book_id and v.unit_id=p_unit_id
 left join sentence_json s on s.student_id=r.id;
 return v_rows;
end $function$;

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
   and p.role in ('teacher','admin','agents') and p.approved is true
 ) then raise exception 'Approved teacher authentication required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'assignment_id',hw.id,'class',hw.class,
  'book_id',hw.list_meta->>'book_id','unit_id',hw.list_meta->>'unit_id',
  'students',coalesce((
   select jsonb_agg(jsonb_build_object(
    'student_id',st.id,'name',coalesce(nullif(btrim(st.english_name),''),nullif(st.name,''),nullif(st.korean_name,''),'Student'),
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
   and (p_assignment_id is null or hw.id=p_assignment_id) and private.can_view_family_class(hw.class);
 return v_result;
end;
$function$;

CREATE OR REPLACE FUNCTION public.teacher_free_talking_general_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v jsonb;
begin
 if (select auth.uid()) is null or not exists (
  select 1 from public.profiles p
  where p.id=(select auth.uid())
    and p.role in ('teacher','admin','agents') and p.approved is true
 ) then
  raise exception 'Approved teacher authentication required' using errcode='42501';
 end if;
 with study as (
  select p.id as student_id,
   coalesce(nullif(btrim(p.english_name),''),nullif(p.name,''),nullif(p.korean_name,''),'Student') as student_name,
   p.korean_name,p.class as class_name,
   s.book_id,s.unit_id,s.unit_number,
   count(distinct s.id)::integer as sessions,
   count(a.id)::integer as attempts,
   least(8,count(distinct case when
     coalesce(a.score_total_v2,
      round((coalesce(a.grammar_points,0)+coalesce(a.quality_points,0))*2.5)::integer)>=8
     and case when a.rubric_v2->>'pass_score'='8' then a.rubric_v2->>'passed'='true'
       else coalesce(a.rubric_v2->>'passed','true')<>'false' end
     then a.question_id end))::integer as passed,
   max(coalesce(a.created_at,s.created_at)) as last_activity
  from public.free_talking_sessions s
  join public.profiles p on p.id=s.student_id and p.role='student'
  left join public.free_talking_attempts a on a.session_id=s.id and a.student_id=s.student_id
  where s.mode='speaking' and private.can_view_family_class(p.class)
  group by p.id,p.name,p.korean_name,p.class,s.book_id,s.unit_id,s.unit_number
 )
 select coalesce(jsonb_agg(jsonb_build_object(
  'student_id',student_id,'name',student_name,'korean_name',korean_name,'class',class_name,
  'book_id',book_id,'unit_id',unit_id,'unit_number',unit_number,'sessions',sessions,
  'attempts',attempts,'passed',passed,'percent',round(passed*12.5)::integer,
  'complete',passed=8,'last_activity',last_activity
 ) order by last_activity desc),'[]'::jsonb) into v from study;
 return v;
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
      and p.role in ('teacher','admin','agents')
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
        'name', coalesce(nullif(btrim(st.english_name),''),nullif(st.name,''),nullif(st.korean_name,''),'Student'),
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
    and (p_assignment_id is null or hw.id=p_assignment_id) and private.can_view_family_class(hw.class);
  return v_result;
end;
$function$;

CREATE OR REPLACE FUNCTION public.teacher_grammar_book_homework_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_output jsonb;
begin
 if not exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('teacher','admin','agents') and p.approved=true)
 then raise exception 'Teacher access required';end if;
 with assignments as (
  select h.id,h.class,h.list_meta,
  case when h.list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end as per_mode,
  coalesce(jsonb_array_length(h.list_meta->'required_modes'),0) *
  case when h.list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end as required
  from public.homework_assignments h where h.source_type='grammar_books' and private.can_view_family_class(h.class)
 ), students as (
  select h.id assignment_id,p.id student_id,coalesce(nullif(btrim(p.english_name),''),p.name) as name,p.korean_name,h.required,h.per_mode,h.list_meta->'required_modes' as required_modes
  from assignments h join public.profiles p on p.class=h.class and p.role='student' and p.approved=true
  where (jsonb_typeof(h.list_meta->'target_student_ids') is distinct from 'array'
   or jsonb_array_length(h.list_meta->'target_student_ids')=0
   or h.list_meta->'target_student_ids' ? p.id::text)
 ), scores as (
  select s.*,coalesce(sum(least(coalesce(c.correct_count,0),s.per_mode)),0)::integer done
  from students s left join public.grammar_book_homework_completions c
   on c.assignment_id=s.assignment_id and c.student_id=s.student_id and s.required_modes ? c.mode
  group by s.assignment_id,s.student_id,s.name,s.korean_name,s.required,s.per_mode,s.required_modes
 ), summary as (
  select a.id,count(s.student_id)::integer students,
   count(s.student_id) filter(where s.required>0 and s.done>=s.required)::integer passed,
   round(coalesce(avg(100.0*s.done/greatest(s.required,1)) filter(where s.student_id is not null),0))::integer percent,
   coalesce(jsonb_agg(jsonb_build_object(
    'student_id',s.student_id,'name',coalesce(nullif(s.name,''),nullif(s.korean_name,'')),
    'passed',(s.required>0 and s.done>=s.required),'done',s.done,'total',s.required))
    filter(where s.student_id is not null),'[]'::jsonb) student_rows
  from assignments a left join scores s on s.assignment_id=a.id group by a.id
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'students',students,'passed',passed,'student_rows',student_rows,'percent',percent)),'[]'::jsonb)
 into v_output from summary;
 return v_output;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_homework_class_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and approved=true and lower(role) in ('teacher','admin','agents')) then raise exception 'not_authorized' using errcode='42501';end if;
 select coalesce(jsonb_agg(x),'[]'::jsonb) into result from (
 select jsonb_build_object('app','Grammar Genius','id',h.id,'students',count(p.id),'passed',count(p.id) filter(where s.passed=true),
 'student_rows',jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username),'passed',coalesce(s.passed,false),'score',s.best_score,'total',s.total) order by p.name) filter(where p.id is not null)) x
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
 where private.can_view_family_class(h.class_name)
 group by h.id
 ) q;
 return result;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_homework_detail_v1(p_app text, p_assignment_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and approved=true and lower(role) in ('teacher','admin','agents')) then raise exception 'not_authorized' using errcode='42501'; end if;
 if p_app='내신' then
  if not exists(select 1 from public.test_prep_tasks t join public.profiles p on p.id=t.student_id where t.id=p_assignment_id and private.can_view_family_class(p.class)) then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('question',x.question_id,'answer',x.selected_answer,'correct_answer',x.correct_answer_snapshot,'correct',x.is_correct,'retry',x.is_retry,'at',x.attempted_at) order by x.attempted_at desc),'[]'::jsonb) into result
  from (select a.* from public.test_prep_attempts a join public.test_prep_tasks t on t.id=p_assignment_id and a.student_id=t.student_id and a.plan_id=t.plan_id and coalesce(a.unit_key,'')=coalesce(t.lesson,'') and lower(coalesce(a.practice_type,''))=lower(coalesce(t.practice_type,'')) and a.attempted_at>=t.created_at order by a.attempted_at desc limit 200) x;
 elsif p_app='Word Genius' then
  if not exists(select 1 from public.homework_assignments h where h.id=p_assignment_id and private.can_view_family_class(h.class)) then return '[]'::jsonb;end if;
  select coalesce(jsonb_agg(jsonb_build_object('student',coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username),'question',coalesce(a.content_id::text,a.activity_id),'answer',a.student_answer,'correct_answer',a.correct_answer,'correct',a.is_correct,'retry',coalesce(a.retry_count,0)>0,'at',a.created_at) order by a.created_at desc),'[]'::jsonb) into result
  from (select a.* from public.study_attempts a join public.profiles pp on pp.id=a.student_id where a.assignment_id=p_assignment_id and private.can_view_family_class(pp.class) order by a.created_at desc limit 200) a left join public.profiles p on p.id=a.student_id;
 else return '[]'::jsonb;
 end if;
 return result;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_puzzle_homework_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare output jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and approved is true and lower(role) in ('teacher','admin','agents')) then raise exception 'not_authorized' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'students',q.students,'completed',q.completed,'student_rows',q.student_rows)),'[]'::jsonb) into output
 from public.homework_assignments h cross join lateral (
  select count(*) students,count(c.student_id) completed,
   coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username),'completed',c.student_id is not null,'stars',c.stars,'completed_at',c.completed_at) order by p.name) filter(where p.id is not null),'[]'::jsonb) student_rows
  from public.profiles p left join public.puzzle_homework_completions c on c.assignment_id=h.id and c.student_id=p.id
  where lower(trim(p.class))=lower(trim(h.class)) and lower(p.role)='student' and public.homework_recipient_matches_v1(h.list_meta,p.id)
 ) q where h.list_meta->>'creative_type'='puzzles' and private.can_view_family_class(h.class);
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
 select 1 from public.profiles where id=auth.uid() and approved is true and lower(role) in ('teacher','admin','agents')
 ) then raise exception 'not_authorized' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'student_rows',coalesce(s.student_rows,'[]'::jsonb))),'[]'::jsonb)
 into result
 from public.homework_assignments h
 cross join lateral (
  select coalesce(jsonb_agg(jsonb_build_object(
  'student_id',p.id,'name',coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username),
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
 where (h.source_type='sentence_genius' or h.list_meta->>'app'='sentence_genius') and private.can_view_family_class(h.class);
 return result;
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_student_curriculum_supplement_v1(p_class text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_word jsonb;v_special jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles
 where id=auth.uid() and approved=true and role in ('teacher','admin','agents')) then
 raise exception 'Staff login required' using errcode='42501';end if;
 if not private.can_view_family_class(p_class) then raise exception 'Class not authorized' using errcode='42501'; end if;
 with roster as (select p.id from public.profiles p where p.role='student' and p.approved=true and coalesce(p.is_ghost,false)=false and lower(trim(p.class))=lower(trim(p_class)))
 select coalesce(jsonb_agg(to_jsonb(z)),'[]'::jsonb) into v_word
 from (select v.student_id,v.book_id,v.unit_id,
 v.vocabulary_passed_count,v.spelling_coach_passed_count,v.spelling_test_passed_count,v.speaking_passed_count
 from public.student_vocab_unit_snapshot_v1 v join roster r on r.id=v.student_id
 where exists(select 1 from public.class_book_assignments b join public.classes c on c.id=b.class_id
 where b.book_id=v.book_id and b.status='active' and c.status='active'
 and lower(trim(c.name))=lower(trim(p_class)))) z;
 with roster as (select p.id from public.profiles p where p.role='student' and p.approved=true and coalesce(p.is_ghost,false)=false and lower(trim(p.class))=lower(trim(p_class))),
 naesin as (select a.student_id,count(distinct (a.book_key,a.unit_key))::int units,count(distinct a.question_id)::int questions,max(a.attempted_at) last_at
 from public.test_prep_attempts a join roster r on r.id=a.student_id group by a.student_id),
 gf as (select g.student_id,count(distinct g.module_id)::int modules,
 count(*) filter(where g.passed)::int passed_stages,
 max(g.updated_at) last_at
 from public.grammar_foundation_stage_progress g join roster r on r.id=g.student_id group by g.student_id)
 select coalesce(jsonb_agg(jsonb_build_object('student_id',r.id,
 'naesin_units',coalesce(n.units,0),'naesin_questions',coalesce(n.questions,0),'naesin_last_at',n.last_at,
 'gf_modules',coalesce(g.modules,0),'gf_passed_stages',coalesce(g.passed_stages,0),'gf_last_at',g.last_at)),'[]'::jsonb)
 into v_special from roster r left join naesin n on n.student_id=r.id left join gf g on g.student_id=r.id;
 return jsonb_build_object('word',v_word,'special',v_special);
end $function$;

CREATE OR REPLACE FUNCTION public.teacher_vocab_assignment_progress_v1(p_assignment_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if auth.uid() is null or not exists(
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.approved = true
      and lower(p.role) in ('teacher','admin','agents')
  ) then
    raise exception 'not_authorized' using errcode='42501';
  end if;
  if p_assignment_id is null then
    raise exception 'assignment_id_required' using errcode='22023';
  end if;
  if not exists(select 1 from public.homework_assignments h where h.id=p_assignment_id and private.can_view_family_class(h.class)) then
    raise exception 'Assignment not found or not authorized' using errcode='42501';
  end if;
  return public.get_vocab_assignment_progress_v1(p_assignment_id);
end
$function$;

CREATE OR REPLACE FUNCTION public.teacher_vocab_class_preview_v1(p_class text, p_book_id uuid, p_unit_ids uuid[], p_lexical_entry_ids uuid[], p_modes text[] DEFAULT ARRAY['quiz'::text, 'spelling_test'::text, 'speaking'::text])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_actor uuid; v_total int; v_data jsonb;
BEGIN
 v_actor:=auth.uid();
 IF v_actor IS NULL OR NOT EXISTS(
  SELECT 1 FROM public.profiles p WHERE p.id=v_actor
    AND lower(p.role) IN ('teacher','admin','agents') AND p.approved IS TRUE
 ) THEN RAISE EXCEPTION 'Teacher authentication required' USING ERRCODE='42501'; END IF;
 if not private.can_view_family_class(p_class) then raise exception 'Class not authorized' using errcode='42501'; end if;
 IF nullif(trim(p_class),'') IS NULL OR p_book_id IS NULL
   OR coalesce(array_length(p_unit_ids,1),0)=0
   OR coalesce(array_length(p_lexical_entry_ids,1),0)=0
   OR cardinality(p_unit_ids)>20 OR cardinality(p_lexical_entry_ids)>300
   OR cardinality(p_modes)>3 OR coalesce(array_length(p_modes,1),0)=0
   OR EXISTS(SELECT 1 FROM unnest(p_modes) m WHERE m NOT IN ('quiz','spelling_test','spelling_coach','speaking'))
 THEN RAISE EXCEPTION 'Invalid Word Genius preview selection' USING ERRCODE='22023'; END IF;
 SELECT count(*) INTO v_total FROM (SELECT DISTINCT x FROM unnest(p_lexical_entry_ids) x WHERE x IS NOT NULL) d;
 WITH student_progress AS (
 SELECT p.id,coalesce(nullif(btrim(p.english_name),''),p.name) as name,p.korean_name,
   coalesce((
    SELECT count(*) FROM (
      SELECT DISTINCT s.lexical_entry_id,s.mode
      FROM public.student_vocab_skill_state_v1 s
      WHERE s.student_id=p.id AND s.book_id=p_book_id
        AND s.unit_id=ANY(p_unit_ids)
        AND s.lexical_entry_id=ANY(p_lexical_entry_ids)
        AND s.mode=ANY(p_modes) AND s.passed=true
      UNION
      SELECT DISTINCT sa.mastery_content_id AS lexical_entry_id,'spelling_coach'::text AS mode
      FROM public.study_attempts sa
      WHERE 'spelling_coach'=ANY(p_modes)
        AND sa.student_id=p.id AND sa.book_id=p_book_id AND sa.unit_id=ANY(p_unit_ids)
        AND sa.mastery_content_id=ANY(p_lexical_entry_ids)
        AND sa.metadata->>'vocab_mode'='spelling_coach'
        AND sa.is_correct=true
        AND coalesce(nullif(sa.metadata->>'support_level','')::int,0)=0
    ) passed_cells
   ),0)::int AS passed_cells
 FROM public.profiles p
 WHERE p.role='student' AND p.class=p_class
 )
 SELECT coalesce(jsonb_agg(jsonb_build_object(
  'student_id',id,'name',name,'korean_name',korean_name,
  'passed',passed_cells,'total',v_total*cardinality(p_modes),
  'percent',case when v_total*cardinality(p_modes)>0
    then round(100.0*passed_cells/(v_total*cardinality(p_modes)))::int else 0 end
 ) ORDER BY name),'[]'::jsonb)
 INTO v_data FROM student_progress;
 RETURN jsonb_build_object('success',true,'students',v_data,'target_count',v_total,
   'total_cells',v_total*cardinality(p_modes));
END;$function$;

CREATE OR REPLACE FUNCTION public.teacher_word_genius_unit_progress_v1(p_student_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_out jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles p
    where p.id=auth.uid() and p.role in ('teacher','admin','agents') and p.approved is true
  ) then
    raise exception 'teacher_access_required' using errcode='42501';
  end if;
  if not exists(select 1 from public.profiles p where p.id=p_student_id and p.role='student' and private.can_view_family_class(p.class)) then
    raise exception 'student_not_found' using errcode='P0002';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'book_id',x.book_id,
    'unit_id',x.unit_id,
    'quiz_passed',coalesce(x.vocabulary_passed_count,0),
    'spelling_passed',coalesce(x.spelling_test_passed_count,0),
    'speaking_passed',coalesce(x.speaking_passed_count,0),
    'quiz_attempted',coalesce(x.vocabulary_attempted_count,0),
    'spelling_attempted',coalesce(x.spelling_attempted_count,0),
    'speaking_attempted',coalesce(x.speaking_attempted_count,0),
    'updated_at',x.updated_at,
    'golden',x.earned_at is not null,
    'earned_at',x.earned_at
  ) order by x.earned_at desc nulls last,x.updated_at desc nulls last), '[]'::jsonb)
  into v_out
  from (
    select coalesce(p.book_id,a.book_id) as book_id,
           coalesce(p.unit_id,a.unit_id) as unit_id,
           p.vocabulary_passed_count,p.spelling_test_passed_count,p.speaking_passed_count,
           p.vocabulary_attempted_count,p.spelling_attempted_count,p.speaking_attempted_count,
           p.updated_at,a.earned_at
    from (select * from public.student_vocab_unit_snapshot_v1 where student_id=p_student_id) p
    full join (
       select book_id,unit_id,min(earned_at) as earned_at
       from public.student_achievements
       where student_id=p_student_id and achievement_type='vocab_golden_unit'
       group by book_id,unit_id
    ) a on a.book_id=p.book_id and a.unit_id=p.unit_id
    where coalesce(p.book_id,a.book_id) is not null
      and coalesce(p.unit_id,a.unit_id) is not null
  ) x;
  return jsonb_build_object('student_id',p_student_id,'units',v_out);
end
$function$;

CREATE OR REPLACE FUNCTION public.teacher_word_homework_class_progress_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and approved=true and lower(role) in ('teacher','admin','agents')) then raise exception 'not_authorized' using errcode='42501';end if;
 with recent as (
 select a.assignment_id,a.student_id,
 count(distinct coalesce(a.content_id::text,a.activity_id)) filter(where a.is_correct=true) solved,
 count(distinct coalesce(a.content_id::text,a.activity_id)) attempted,
 count(*) attempts
 from public.study_attempts a where a.assignment_id is not null group by a.assignment_id,a.student_id
 ), entries as (
 select h.id,p.id student_id,coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username) student_name,
 coalesce(r.solved,0) solved,coalesce(r.attempted,0) attempted,coalesce(r.attempts,0) attempts
 from public.homework_assignments h
 join public.profiles p on lower(trim(p.class))=lower(trim(h.class)) and lower(p.role)='student'
 left join recent r on r.assignment_id=h.id and r.student_id=p.id
 where private.can_view_family_class(h.class)
 ), aggregates as (
 select id,count(*) students,count(*) filter(where attempts>0) started,
 jsonb_agg(jsonb_build_object('id',student_id,'name',student_name,'solved',solved,'attempted',attempted,'attempts',attempts) order by student_name) student_rows
 from entries group by id
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'students',students,'started',started,'student_rows',student_rows)),'[]'::jsonb) into result from aggregates;
 return result;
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
   select 1 from public.profiles where id=auth.uid() and approved=true and lower(role) in ('teacher','admin','agents')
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
      'id',p.id,'name',coalesce(nullif(btrim(p.english_name),''),p.name,p.korean_name,p.username),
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
 ) x where h.list_key='writing_genius:sentence' and private.can_view_family_class(h.class);
 return output;
end $function$;
