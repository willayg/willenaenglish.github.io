-- Ghost-only candidate; canonical V1 remains unchanged. Review and reconcile with V1 before promotion.
CREATE OR REPLACE FUNCTION private.record_study_attempt_batch_item_pilot_v1(p_student_id uuid, p_payload jsonb, p_attempt_at timestamptz)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_session_id uuid := nullif(p_payload->>'session_id','')::uuid;
  v_client_attempt_id uuid := nullif(p_payload->>'client_attempt_id','')::uuid;
  v_book_id uuid := nullif(p_payload->>'book_id','')::uuid;
  v_unit_id uuid := nullif(p_payload->>'unit_id','')::uuid;
  v_assignment_id uuid := nullif(coalesce(p_payload->>'assignment_id',p_payload#>>'{metadata,assignment_id}'),'')::uuid;
  v_content_id uuid := nullif(p_payload->>'content_id','')::uuid;
  v_content_type text := coalesce(nullif(p_payload->>'content_type',''),'activity');
  v_mastery_content_id uuid := coalesce(nullif(p_payload->>'mastery_content_id','')::uuid,v_content_id);
  v_mastery_content_type text := coalesce(nullif(p_payload->>'mastery_content_type',''),v_content_type);
  v_skill text := nullif(p_payload->>'skill','');
  v_response_type text := nullif(p_payload->>'response_type','');
  v_activity_id text := nullif(p_payload->>'activity_id','');
  v_occurrence_id uuid := nullif(p_payload->>'occurrence_id','')::uuid;
  v_scoring_version text := coalesce(nullif(p_payload->>'scoring_version',''),'activity-v1');
  v_progress_version text := coalesce(nullif(p_payload->>'progress_version',''),'study-v1');
  v_study_context text := coalesce(nullif(p_payload->>'study_context',''),'current');
  v_is_correct boolean := coalesce((p_payload->>'is_correct')::boolean,false);
  v_attempt_id uuid;
  v_existing_student_id uuid;
  v_existing_session_id uuid;
  v_attempt_number integer;
  v_total integer; v_correct integer; v_accuracy numeric; v_mastery numeric; v_last_seen timestamptz;
  v_distinct_items integer := 0; v_distinct_days integer := 0;
  v_unit_attempts integer; v_unit_correct integer; v_unit_accuracy numeric; v_unit_mastery numeric;
  v_attempted_content integer; v_mastered_content integer;
  v_old_interval integer := 0; v_old_successes integer := 0; v_old_lapses integer := 0;
  v_interval integer := 0; v_successes integer := 0; v_lapses integer := 0; v_state text := 'learning'; v_next_review timestamptz;
  v_fast_skill boolean := false;
  v_last_wrong timestamptz;
  v_correct_after_wrong integer := 0;
  v_points integer := 1;
  v_student_class text;
  v_assignment public.homework_assignments;
  v_target_ids jsonb;
begin
  if auth.uid() is not null and auth.uid() <> p_student_id then raise exception 'Cannot record progress for another student'; end if;
  select class into v_student_class from public.profiles where id=p_student_id and role='student';
  if p_student_id is null or v_student_class is null then raise exception 'Invalid student'; end if;

  if v_assignment_id is not null then
    select * into v_assignment
    from public.homework_assignments
    where id=v_assignment_id and source_type='vocab_study' and active=true and start_at<=now();
    if not found then raise exception 'Invalid or inactive Vocabulary Study assignment'; end if;
    if coalesce(v_assignment.class,'') <> coalesce(v_student_class,'') then raise exception 'Assignment is not for this student class'; end if;
    v_target_ids := coalesce(v_assignment.list_meta->'target_student_ids','[]'::jsonb);
    if jsonb_typeof(v_target_ids)='array' and jsonb_array_length(v_target_ids)>0
       and not exists (select 1 from jsonb_array_elements_text(v_target_ids) x(id) where x.id=p_student_id::text)
    then raise exception 'Assignment is not for this student'; end if;
  end if;

  if coalesce((p_payload->>'reward_only')::boolean,false) then
    if v_session_id is null then raise exception 'Missing required reward session fields'; end if;
    if v_assignment_id is null and (v_book_id is null or v_unit_id is null) then
      raise exception 'Missing required reward session fields';
    end if;
    insert into public.progress_sessions(session_id,user_id,mode,list_name,list_size,started_at,ended_at,summary)
    values(
      v_session_id::text,p_student_id,coalesce(nullif(p_payload->>'reward_mode',''),'vocab_quiz'),
      nullif(p_payload->>'reward_list_name',''),nullif(p_payload->>'reward_list_size','')::integer,
      coalesce(nullif(p_payload->>'reward_started_at','')::timestamptz,now()),now(),
      coalesce(p_payload->'reward_summary','{}'::jsonb) || case when v_assignment_id is not null then jsonb_build_object('assignment_id',v_assignment_id) else '{}'::jsonb end
    )
    on conflict(session_id) do update set
      user_id=excluded.user_id,mode=excluded.mode,list_name=excluded.list_name,list_size=excluded.list_size,ended_at=excluded.ended_at,summary=excluded.summary;
    return jsonb_build_object('success',true,'reward_only',true,'session_id',v_session_id,'assignment_id',v_assignment_id);
  end if;

  if v_session_id is null or v_client_attempt_id is null or v_skill is null or v_response_type is null or v_activity_id is null then
    raise exception 'Missing required study attempt fields';
  end if;
  if v_assignment_id is null and (v_book_id is null or v_unit_id is null) then
    raise exception 'Missing required study attempt fields';
  end if;
  if coalesce((p_payload->>'preview_mode')::boolean,false) then raise exception 'Preview attempts are not recordable'; end if;
  if v_study_context not in ('current','independent') then raise exception 'Invalid study context'; end if;

  v_fast_skill := v_skill in ('grammar','conversation','listening','speaking');
  v_points := greatest(0,coalesce((p_payload#>>'{metadata,points_override}')::integer,
    case when v_skill='speaking' then 3 when v_skill='spelling' then 2 else 1 end));

  select id,student_id,session_id into v_attempt_id,v_existing_student_id,v_existing_session_id
  from public.study_attempts where client_attempt_id=v_client_attempt_id;
  if v_attempt_id is not null then
    if v_existing_student_id is distinct from p_student_id
       or v_existing_session_id is distinct from v_session_id then
      raise exception 'Attempt ID already belongs to another student or study session'
        using errcode='23514';
    end if;
    return jsonb_build_object('success',true,'duplicate',true,'attempt_id',v_attempt_id,'progress_version',v_progress_version,'assignment_id',v_assignment_id);
  end if;

  -- Standard book/unit homework shares the free-practice mastery path.
  -- Keep the legacy path for assignments with no concrete book/unit.
  if v_assignment_id is not null then
    if v_mastery_content_id is null or not exists (
      select 1 from public.study_assignment_targets
      where assignment_id=v_assignment_id and lexical_entry_id=v_mastery_content_id
    ) then raise exception 'Lexical target is not part of this assignment'; end if;
  end if;
  if v_assignment_id is not null and (v_book_id is null or v_unit_id is null) then
    if v_mastery_content_id is null or not exists (
      select 1 from public.study_assignment_targets
      where assignment_id=v_assignment_id and lexical_entry_id=v_mastery_content_id
    ) then raise exception 'Lexical target is not part of this assignment'; end if;

    insert into public.study_sessions(id,student_id,book_id,unit_id,practice_mode)
    values(v_session_id,p_student_id,v_book_id,v_unit_id,v_skill)
    on conflict(id) do update set updated_at=now();

    select count(*)+1 into v_attempt_number
    from public.study_attempts
    where student_id=p_student_id and assignment_id=v_assignment_id and skill=v_skill
      and mastery_content_id is not distinct from v_mastery_content_id;

    insert into public.study_attempts(created_at,client_attempt_id,session_id,student_id,book_id,unit_id,skill,response_type,content_type,content_id,
      mastery_content_type,mastery_content_id,occurrence_id,activity_id,stimulus_snapshot,student_answer,correct_answer,
      score,is_correct,response_time_ms,attempt_number,hints_used,retry_count,metadata,scoring_version,progress_version,
      study_context,assignment_id
    )
    values(p_attempt_at,v_client_attempt_id,v_session_id,p_student_id,v_book_id,v_unit_id,v_skill,v_response_type,v_content_type,v_content_id,
      v_mastery_content_type,v_mastery_content_id,v_occurrence_id,v_activity_id,coalesce(p_payload->'stimulus_snapshot','{}'::jsonb),
      p_payload->'student_answer',p_payload->'correct_answer',greatest(0,least(1,coalesce((p_payload->>'score')::numeric,0))),
      v_is_correct,nullif(p_payload->>'response_time_ms','')::integer,v_attempt_number,
      coalesce((p_payload->>'hints_used')::integer,0),coalesce((p_payload->>'retry_count')::integer,0),
      coalesce(p_payload->'metadata','{}'::jsonb) || jsonb_build_object('assignment_id',v_assignment_id,'session_source','teacher','recorded_from','student-study'),
      v_scoring_version,v_progress_version,'independent',v_assignment_id
    )
    returning id into v_attempt_id;

    insert into public.progress_attempts(created_at,user_id,session_id,mode,word,is_correct,answer,correct_answer,points,attempt_index,duration_ms,extra,stars)
    values(p_attempt_at,p_student_id,v_session_id::text,'study',coalesce(v_activity_id,'study-'||v_skill),v_is_correct,
      p_payload->>'student_answer',p_payload->>'correct_answer',v_points,v_attempt_number,
      nullif(p_payload->>'response_time_ms','')::integer,
      jsonb_build_object('source','study-v3','client_attempt_id',v_client_attempt_id,'study_attempt_id',v_attempt_id,
        'assignment_id',v_assignment_id,'book_id',v_book_id,'unit_id',v_unit_id,'skill',v_skill,'activity_id',v_activity_id,'study_context','independent'),
      0
    );

    -- Summary recomputed once by the pilot batch wrapper.

    return jsonb_build_object('success',true,'duplicate',false,'attempt_id',v_attempt_id,'attempt_number',v_attempt_number,
      'study_context','independent','points_awarded',v_points,'assignment_id',v_assignment_id,
      'scoring_version',v_scoring_version,'progress_version',v_progress_version);
  end if;

  insert into public.study_sessions(id,student_id,book_id,unit_id,practice_mode)
  values(v_session_id,p_student_id,v_book_id,v_unit_id,v_skill)
  on conflict(id) do update set updated_at=now();

  select count(*)+1 into v_attempt_number from public.study_attempts
  where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill
    and content_type=v_content_type and content_id is not distinct from v_content_id;

  insert into public.study_attempts(created_at,client_attempt_id,session_id,student_id,book_id,unit_id,skill,response_type,content_type,content_id,mastery_content_type,mastery_content_id,occurrence_id,activity_id,stimulus_snapshot,student_answer,correct_answer,score,is_correct,response_time_ms,attempt_number,hints_used,retry_count,metadata,scoring_version,progress_version,study_context,assignment_id)
  values(p_attempt_at,v_client_attempt_id,v_session_id,p_student_id,v_book_id,v_unit_id,v_skill,v_response_type,v_content_type,v_content_id,v_mastery_content_type,v_mastery_content_id,v_occurrence_id,v_activity_id,coalesce(p_payload->'stimulus_snapshot','{}'::jsonb),p_payload->'student_answer',p_payload->'correct_answer',greatest(0,least(1,coalesce((p_payload->>'score')::numeric,0))),v_is_correct,nullif(p_payload->>'response_time_ms','')::integer,v_attempt_number,coalesce((p_payload->>'hints_used')::integer,0),coalesce((p_payload->>'retry_count')::integer,0),coalesce(p_payload->'metadata','{}'::jsonb) || case when v_assignment_id is null then '{}'::jsonb else jsonb_build_object('assignment_id',v_assignment_id,'session_source','teacher','recorded_from','student-study') end,v_scoring_version,v_progress_version,case when v_assignment_id is null then v_study_context else 'independent' end,v_assignment_id)
  returning id into v_attempt_id;

  insert into public.progress_attempts(created_at,user_id,session_id,mode,word,is_correct,answer,correct_answer,points,attempt_index,duration_ms,extra,stars)
  values(p_attempt_at,p_student_id,v_session_id::text,'study',coalesce(v_activity_id,'study-'||v_skill),v_is_correct,p_payload->>'student_answer',p_payload->>'correct_answer',v_points,v_attempt_number,nullif(p_payload->>'response_time_ms','')::integer,
    jsonb_build_object('source','study-v3','client_attempt_id',v_client_attempt_id,'study_attempt_id',v_attempt_id,'book_id',v_book_id,'unit_id',v_unit_id,'skill',v_skill,'activity_id',v_activity_id,'study_context',case when v_assignment_id is null then v_study_context else 'independent' end,'assignment_id',v_assignment_id),0);

  if v_mastery_content_id is not null then
    select review_interval_days,review_successes,lapses into v_old_interval,v_old_successes,v_old_lapses
    from public.student_content_mastery
    where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and content_type=v_mastery_content_type and content_id=v_mastery_content_id and skill=v_skill and progress_version=v_progress_version;
    v_old_interval := coalesce(v_old_interval,0); v_old_successes := coalesce(v_old_successes,0); v_old_lapses := coalesce(v_old_lapses,0);

    select count(*),count(*) filter(where is_correct),avg(case when is_correct then 1.0 else 0.0 end),max(created_at),count(distinct content_id),count(distinct created_at::date)
      into v_total,v_correct,v_accuracy,v_last_seen,v_distinct_items,v_distinct_days
    from public.study_attempts
    where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill
      and mastery_content_type=v_mastery_content_type and mastery_content_id=v_mastery_content_id and progress_version=v_progress_version;

    if v_fast_skill then
      select max(created_at) into v_last_wrong from public.study_attempts
      where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill
        and mastery_content_type=v_mastery_content_type and mastery_content_id=v_mastery_content_id and progress_version=v_progress_version and is_correct=false;
      if v_last_wrong is not null then
        select count(*) into v_correct_after_wrong from public.study_attempts
        where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill
          and mastery_content_type=v_mastery_content_type and mastery_content_id=v_mastery_content_id and progress_version=v_progress_version
          and is_correct=true and created_at>v_last_wrong;
      else v_correct_after_wrong := v_correct; end if;

      if not v_is_correct then v_mastery := 0;
      elsif v_last_wrong is null then v_mastery := 100;
      elsif v_correct_after_wrong >= 2 then v_mastery := 100;
      else v_mastery := 85; end if;
    else
      with recent as (
        select is_correct,row_number() over(order by created_at desc,id desc) rn
        from public.study_attempts
        where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill
          and mastery_content_type=v_mastery_content_type and mastery_content_id=v_mastery_content_id and progress_version=v_progress_version
        order by created_at desc,id desc limit 5
      ), weighted as (
        select sum((case when is_correct then 1 else 0 end)*(6-rn))::numeric/nullif(sum(6-rn),0) weighted_accuracy from recent
      ) select round(100*weighted_accuracy*least(1.0,v_total::numeric/3.0),2) into v_mastery from weighted;
    end if;

    if v_fast_skill then
      if v_is_correct then
        v_lapses := v_old_lapses;
        if v_last_wrong is null then v_successes := greatest(1,v_old_successes); v_interval := 21; v_state := 'mastered';
        elsif v_correct_after_wrong >= 2 then v_successes := greatest(2,v_old_successes+1); v_interval := 21; v_state := 'retained';
        else v_successes := greatest(1,v_old_successes); v_interval := 7; v_state := 'mastered'; end if;
      else v_successes := 0; v_lapses := v_old_lapses+1; v_interval := 1; v_state := 'learning'; end if;
    else
      if v_is_correct then
        v_successes := v_old_successes + 1; v_lapses := v_old_lapses;
        if v_successes = 1 then v_interval := 7; elsif v_successes = 2 then v_interval := 21; elsif v_successes = 3 then v_interval := 45; elsif v_successes = 4 then v_interval := 90; elsif v_successes = 5 then v_interval := 180; else v_interval := least(365,greatest(180,v_old_interval*2)); end if;
        if coalesce(v_mastery,0)>=80 and v_interval>=21 then v_state := 'retained'; elsif coalesce(v_mastery,0)>=80 then v_state := 'mastered'; else v_state := 'learning'; end if;
      else v_successes := greatest(0,v_old_successes-1); v_lapses := v_old_lapses+1; v_interval := 1; v_state := 'learning'; end if;
    end if;
    v_next_review := v_last_seen + make_interval(days=>greatest(1,v_interval));

    insert into public.student_content_mastery(student_id,book_id,unit_id,content_type,content_id,skill,attempts,correct_attempts,accuracy,mastery_score,last_seen_at,next_review_at,progress_version,updated_at,review_interval_days,review_successes,lapses,review_state)
    values(p_student_id,v_book_id,v_unit_id,v_mastery_content_type,v_mastery_content_id,v_skill,v_total,v_correct,v_accuracy,coalesce(v_mastery,0),v_last_seen,v_next_review,v_progress_version,now(),v_interval,v_successes,v_lapses,v_state)
    on conflict(student_id,book_id,unit_id,content_type,content_id,skill,progress_version) do update set attempts=excluded.attempts,correct_attempts=excluded.correct_attempts,accuracy=excluded.accuracy,mastery_score=excluded.mastery_score,last_seen_at=excluded.last_seen_at,next_review_at=excluded.next_review_at,updated_at=now(),review_interval_days=excluded.review_interval_days,review_successes=excluded.review_successes,lapses=excluded.lapses,review_state=excluded.review_state;
  end if;

  select count(*),count(*) filter(where is_correct),avg(case when is_correct then 1.0 else 0.0 end)
    into v_unit_attempts,v_unit_correct,v_unit_accuracy
  from public.study_attempts where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill and progress_version=v_progress_version;
  select count(*),count(*) filter(where mastery_score>=80),avg(mastery_score)
    into v_attempted_content,v_mastered_content,v_unit_mastery
  from public.student_content_mastery where student_id=p_student_id and book_id=v_book_id and unit_id=v_unit_id and skill=v_skill and progress_version=v_progress_version
    and not (skill='grammar' and content_type='assessment_item');

  insert into public.student_unit_progress(student_id,book_id,unit_id,skill,attempted_content_count,mastered_content_count,attempts,correct_attempts,accuracy,mastery_score,last_practiced_at,progress_version,updated_at)
  values(p_student_id,v_book_id,v_unit_id,v_skill,coalesce(v_attempted_content,0),coalesce(v_mastered_content,0),v_unit_attempts,v_unit_correct,v_unit_accuracy,v_unit_mastery,now(),v_progress_version,now())
  on conflict(student_id,book_id,unit_id,skill,progress_version) do update set attempted_content_count=excluded.attempted_content_count,mastered_content_count=excluded.mastered_content_count,attempts=excluded.attempts,correct_attempts=excluded.correct_attempts,accuracy=excluded.accuracy,mastery_score=excluded.mastery_score,last_practiced_at=excluded.last_practiced_at,updated_at=now();

  -- Summary recomputed once by the pilot batch wrapper.

  return jsonb_build_object('success',true,'duplicate',false,'attempt_id',v_attempt_id,'attempt_number',v_attempt_number,'study_context',case when v_assignment_id is null then v_study_context else 'independent' end,'assignment_id',v_assignment_id,'points_awarded',v_points,'mastery_target',jsonb_build_object('content_type',v_mastery_content_type,'content_id',v_mastery_content_id),'content_mastery',v_mastery,'review',jsonb_build_object('state',v_state,'interval_days',v_interval,'next_review_at',v_next_review,'successes',v_successes,'lapses',v_lapses),'unit_skill',jsonb_build_object('skill',v_skill,'attempts',v_unit_attempts,'correct_attempts',v_unit_correct,'accuracy',v_unit_accuracy,'mastery_score',v_unit_mastery,'attempted_content_count',coalesce(v_attempted_content,0),'mastered_content_count',coalesce(v_mastered_content,0)),'scoring_version',v_scoring_version,'progress_version',v_progress_version);
end;
$function$;
REVOKE ALL ON FUNCTION private.record_study_attempt_batch_item_pilot_v1(uuid,jsonb,timestamptz) FROM PUBLIC, anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION public.record_study_attempt_batch_pilot_v1(p_student_id uuid,p_payloads jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $batch$
DECLARE
 item jsonb; res jsonb; results jsonb:='[]'; last_saved jsonb; sid uuid;
 attempt_at timestamptz; previous_at timestamptz; n integer;
BEGIN
 IF auth.uid() IS NOT NULL AND auth.uid()<>p_student_id THEN RAISE EXCEPTION 'Student identity mismatch'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=p_student_id AND role='student' AND is_ghost IS TRUE AND class='Load Test') THEN
   RAISE EXCEPTION 'Batch pilot restricted to load-test students' USING ERRCODE='42501';
 END IF;
 IF jsonb_typeof(p_payloads) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Expected attempt array'; END IF;
 n:=jsonb_array_length(p_payloads);
 IF n<1 OR n>5 THEN RAISE EXCEPTION 'Batch size must be 1 to 5'; END IF;
 sid:=nullif(p_payloads->0->>'session_id','')::uuid;
 IF sid IS NULL THEN RAISE EXCEPTION 'Session ID required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('willena-study-batch:'||p_student_id::text,0));
 FOR item IN SELECT value FROM jsonb_array_elements(p_payloads) WITH ORDINALITY e(value,ord) ORDER BY ord LOOP
   IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR nullif(item->>'session_id','')::uuid IS DISTINCT FROM sid OR coalesce((item->>'reward_only')::boolean,false) THEN
     RAISE EXCEPTION 'Batch must contain answer attempts from one session';
   END IF;
   attempt_at:=greatest(clock_timestamp(),previous_at+interval '1 microsecond');
   previous_at:=attempt_at;
   res:=private.record_study_attempt_batch_item_pilot_v1(p_student_id,item,attempt_at);
   IF res->>'success' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'Attempt not recorded'; END IF;
   results:=results||jsonb_build_array(res||jsonb_build_object('client_attempt_id',item->>'client_attempt_id'));
   IF NOT coalesce((res->>'duplicate')::boolean,false) THEN last_saved:=res; END IF;
 END LOOP;
 IF last_saved IS NOT NULL THEN
   UPDATE public.study_sessions s SET updated_at=clock_timestamp(),
     summary=jsonb_build_object('attempts',a.total,'correct',a.correct,'progress_version',last_saved->>'progress_version','assignment_id',last_saved->'assignment_id')
   FROM (SELECT count(*) total,count(*) FILTER(WHERE is_correct) correct FROM public.study_attempts WHERE session_id=sid) a
   WHERE s.id=sid AND s.student_id=p_student_id;
 END IF;
 RETURN jsonb_build_object('success',true,'results',results);
END $batch$;
REVOKE ALL ON FUNCTION public.record_study_attempt_batch_pilot_v1(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_study_attempt_batch_pilot_v1(uuid,jsonb) TO service_role;
