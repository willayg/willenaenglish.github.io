CREATE OR REPLACE FUNCTION public.teacher_assigned_books_for_class_v1(p_class text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
 select case when auth.uid() is null or not exists(
  select 1 from public.profiles p where p.id=auth.uid() and p.approved is true and lower(p.role) in ('teacher','admin','agents')
 ) then '[]'::jsonb else coalesce((
  select jsonb_agg(jsonb_build_object('id',a.book_id,'title',coalesce(nullif(a.book_title,''),a.book_id::text)) order by a.book_title)
  from public.class_book_assignments a join public.classes c on c.id=a.class_id
  where lower(trim(c.name))=lower(trim(p_class)) and a.book_id is not null
  and private.can_view_family_class(c.name)
 ),'[]'::jsonb) end
$function$;

CREATE OR REPLACE FUNCTION public.writing_genius_draft_assessment_v1(p_entry_id uuid, p_assessment text DEFAULT NULL::text, p_feedback text DEFAULT NULL::text, p_finish_mission boolean DEFAULT NULL::boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_uid uuid:=auth.uid();v_entry record;v_existing record;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='42501'; end if;
 select id,student_id,status,kind into v_entry from public.writing_genius_entries where id=p_entry_id;
 if not found or v_entry.kind not in ('diary','topic') then raise exception 'Writing entry not found';end if;
 if exists(select 1 from public.profiles where id=v_uid and role in ('teacher','admin','agents') and approved is true) then
   if not exists(select 1 from public.profiles p where p.id=v_entry.student_id and private.can_view_family_class(p.class)) then
     raise exception 'Not authorized for this writing entry' using errcode='42501';
   end if;
   if p_assessment is not null then
    if v_entry.status <> 'draft' then raise exception 'Only drafts can be assessed here'; end if;
    if p_assessment not in ('half','revise','good') then raise exception 'Invalid assessment';end if;
    insert into public.writing_genius_draft_assessments(entry_id,student_id,teacher_id,assessment,feedback_text,finish_mission)
    values(p_entry_id,v_entry.student_id,v_uid,p_assessment,left(trim(coalesce(p_feedback,'')),1500),coalesce(p_finish_mission,false))
    on conflict(entry_id) do update set teacher_id=excluded.teacher_id,assessment=excluded.assessment,
      feedback_text=excluded.feedback_text,finish_mission=excluded.finish_mission,updated_at=now();
   end if;
 elsif v_entry.student_id<>v_uid or p_assessment is not null or p_feedback is not null or p_finish_mission is not null then
   raise exception 'Not authorized' using errcode='42501';
 end if;
 select * into v_existing from public.writing_genius_draft_assessments where entry_id=p_entry_id;
 return jsonb_build_object('success',true,'assessment',v_existing.assessment,
   'feedback',coalesce(v_existing.feedback_text,''),'finish_mission',coalesce(v_existing.finish_mission,false) and v_entry.status='draft',
   'updated_at',v_existing.updated_at,'entry_status',v_entry.status);
end $function$;

CREATE OR REPLACE FUNCTION public.writing_genius_teacher_feedback_v1(p_entry_id uuid, p_text text DEFAULT NULL::text, p_bonus integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_uid uuid:=auth.uid();v_entry record;v_existing record;v_bonus int;v_text text;
begin
 if v_uid is null or not exists(select 1 from public.profiles where id=v_uid and role in ('teacher','admin','agents') and approved is true) then raise exception 'Teacher access required';end if;
 select id,student_id,status into v_entry from public.writing_genius_entries where id=p_entry_id;
 if not found or v_entry.status<>'submitted' then raise exception 'Submitted writing not found';end if;
 if not exists(select 1 from public.profiles p where p.id=v_entry.student_id and private.can_view_family_class(p.class)) then
   raise exception 'Not authorized for this writing entry' using errcode='42501';
 end if;
 select * into v_existing from public.writing_genius_teacher_feedback where entry_id=p_entry_id for update;
 if p_text is null and p_bonus is null then return jsonb_build_object('feedback',coalesce(v_existing.feedback_text,''),'bonus_points',coalesce(v_existing.bonus_points,0));end if;
 v_text:=left(trim(coalesce(p_text,coalesce(v_existing.feedback_text,''))),1500);
 v_bonus:=coalesce(v_existing.bonus_points,0);
 if p_bonus is not null then
  if p_bonus<0 or p_bonus>50 then raise exception 'Bonus must be 0 to 50';end if;
  v_bonus:=greatest(v_bonus,p_bonus);
 end if;
 insert into public.writing_genius_teacher_feedback(entry_id,student_id,teacher_id,feedback_text,bonus_points,updated_at)
 values(p_entry_id,v_entry.student_id,v_uid,v_text,v_bonus,now())
 on conflict(entry_id) do update set teacher_id=excluded.teacher_id,feedback_text=excluded.feedback_text,bonus_points=excluded.bonus_points,updated_at=now();
 return jsonb_build_object('feedback',v_text,'bonus_points',v_bonus);
end $function$;

CREATE OR REPLACE FUNCTION public.writing_genius_teacher_sentence_sessions_v1(p_class text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_rows jsonb;v_class text:=nullif(btrim(coalesce(p_class,'')),'');
begin
 if not exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('teacher','admin','agents') and p.approved is true)
 then raise exception 'Teacher access required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(to_jsonb(x) order by x.activity_at desc),'[]'::jsonb) into v_rows
 from (
 select s.id,s.student_id,coalesce(nullif(btrim(p.english_name),''),p.name) as name,p.korean_name,p.class as class_name,s.book_title,s.book_id,s.unit_id,s.exercise_type,s.status,
 s.questions,s.responses,s.current_index,s.created_at,s.completed_at,coalesce(s.completed_at,s.updated_at,s.created_at) as activity_at
 from public.writing_genius_sentence_sessions s
 join public.profiles p on p.id=s.student_id
 join public.classes c on c.name=p.class and c.status='active'
 where p.role='student' and p.approved is distinct from false
 and private.can_view_family_class(p.class)
 and (v_class is null or p.class=v_class)
 order by coalesce(s.completed_at,s.updated_at,s.created_at) desc limit 300
 ) x;
 return jsonb_build_object('success',true,'entries',v_rows);
end $function$;

CREATE OR REPLACE FUNCTION public.writing_genius_teacher_submissions_v1(p_class text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_rows jsonb;v_classes jsonb;v_class text:=nullif(btrim(coalesce(p_class,'')),'');
begin
 if not exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('teacher','admin','agents') and p.approved is true)
 then raise exception 'Teacher access required' using errcode='42501';end if;
 select coalesce(jsonb_agg(x.name order by x.name),'[]'::jsonb) into v_classes
 from(select c.name from public.classes c where c.status='active' and private.can_view_family_class(c.name)) x;
 select coalesce(jsonb_agg(to_jsonb(x) order by x.activity_at desc),'[]'::jsonb) into v_rows from(
 select w.id,w.student_id,coalesce(nullif(btrim(p.english_name),''),p.name) as name,p.korean_name,p.class as class_name,w.kind,w.title,w.body,w.prompt_text,w.writing_date,w.status,w.submitted_at,da.assessment as draft_assessment,(coalesce(da.finish_mission,false) and w.status='draft') as draft_finish_mission,w.updated_at,
 coalesce(w.submitted_at,w.updated_at) as activity_at,
 case when d.original_body=w.body then d.feedback else null end as ai_feedback,
 case when w.status='submitted' then 'completed'
      when d.spoken_at is not null and d.original_body is not distinct from w.body then 'speaking_done'
      when d.reviewed_at is not null and d.original_body is not distinct from w.body then 'reviewed'
      when length(trim(coalesce(w.body,'')))>0 then 'writing'
      else 'started' end as stage,
 d.reviewed_at,d.spoken_at,
 tf.teacher_id as feedback_teacher_id, nullif(coalesce(nullif(fbp.name, ''),nullif(fbp.korean_name, '')), '') as feedback_teacher_name,
   ha.created_by as assigned_teacher_id, nullif(coalesce(nullif(ap.name, ''),nullif(ap.korean_name, '')), '') as assigned_teacher_name,
   case when ha.id is not null then 'assigned' else 'self_started' end as assignment_origin,
   tf.updated_at as feedback_sent_at,
 (nullif(btrim(coalesce(tf.feedback_text,'')),'') is not null) as has_teacher_feedback
 from public.writing_genius_entries w join public.profiles p on p.id=w.student_id
 left join public.classes c on lower(c.name)=lower(p.class) and c.status='active'
 left join public.writing_genius_diary_reviews d on d.entry_id=w.id and w.kind in ('diary','topic')
 left join public.writing_genius_teacher_feedback tf on tf.entry_id=w.id
   left join public.profiles fbp on fbp.id=tf.teacher_id
   left join public.homework_assignments ha on ha.id=case when w.prompt_key ~ '^homework-[0-9a-fA-F-]{36}$' then substring(w.prompt_key from 10)::uuid else null end
   left join public.profiles ap on ap.id=ha.created_by
    left join public.writing_genius_draft_assessments da on da.entry_id=w.id
 where w.kind in ('diary','topic') and w.status in ('submitted','draft')
 and p.role='student' and p.approved is distinct from false
 and private.can_view_family_class(p.class)
 and (c.name is not null or (lower(p.name) in ('c','d','e','f') and lower(p.class) in ('test','a')))
 and (v_class is null or lower(p.class)=lower(v_class))
 order by coalesce(w.submitted_at,w.updated_at) desc limit 250
 ) x;
 return jsonb_build_object('success',true,'entries',v_rows,'classes',v_classes);
end $function$;

-- Staff access to submitted records must use the same class-visibility gate as the RPCs.
-- Keep the student's own submission access unchanged.
ALTER POLICY writing_genius_read_v1 ON public.writing_genius_entries
 USING ((student_id = (SELECT auth.uid())) OR
   (status='submitted' AND
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role IN ('teacher','admin','agents') AND p.approved IS TRUE)
    AND EXISTS (SELECT 1 FROM public.profiles target WHERE target.id=student_id AND private.can_view_family_class(target.class))));
-- Direct homework table access must honor private classes too; students keep access to their own class.
CREATE POLICY homework_family_visibility ON public.homework_assignments AS RESTRICTIVE FOR ALL TO authenticated
 USING (private.can_view_family_class(class) OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='student' AND lower(btrim(coalesce(p.class,'')))=lower(btrim(coalesce(homework_assignments.class,'')))))
 WITH CHECK (private.can_view_family_class(class) OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='student' AND lower(btrim(coalesce(p.class,'')))=lower(btrim(coalesce(homework_assignments.class,'')))));
CREATE POLICY recurring_homework_visible_class ON public.homework_recurring_schedules AS RESTRICTIVE FOR ALL TO authenticated
 USING (EXISTS (SELECT 1 FROM public.homework_assignments h WHERE h.id=source_assignment_id))
 WITH CHECK (EXISTS (SELECT 1 FROM public.homework_assignments h WHERE h.id=source_assignment_id));
