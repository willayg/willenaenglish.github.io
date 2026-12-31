CREATE OR REPLACE FUNCTION private.phonics_jelly_award_v1(p_student uuid, p_realm text, p_run uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE finished timestamptz; previous timestamptz; stage_count int; completed int; awarded int; event_key_text text; day_start timestamptz; replay_today integer; capped_cycle timestamptz; prefix text:='phonics-genius:'||p_realm||':';
BEGIN
 IF NOT private.phonics_jelly_eligible_v1(p_student) THEN RETURN 0; END IF;
 -- The stage RPC already serializes a student's runs. Keep the same lock
 -- here too; no second scoring system or client-defined completion.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phonics-v2:'||p_student::text,0));
 SELECT r.finished_at INTO finished FROM private.phonics_stage_runs_v2 r 
 JOIN private.phonics_stage_catalogue_v2 c ON c.realm=r.realm AND c.stage=r.stage
 WHERE r.id=p_run AND r.student_id=p_student AND r.realm=p_realm;
 IF finished IS NULL THEN RETURN 0; END IF;
 SELECT max(e.earned_at) INTO previous FROM public.jelly_energy_events e 
 WHERE e.student_id=p_student AND e.source='phonics_genius' AND left(e.event_key,length(prefix))=prefix;
 -- A fully completed but capped replay consumes that cycle too, without a zero-energy ledger row.
 SELECT max(r.finished_at) INTO capped_cycle
 FROM private.phonics_stage_runs_v2 r
 JOIN public.progress_sessions s ON s.session_id=r.id::text AND s.user_id=r.student_id
 WHERE r.student_id=p_student AND r.realm=p_realm
 AND s.summary->>'phonics_jelly_capped_cycle'='true';
 previous:=greatest(previous,capped_cycle);
 IF previous IS NOT NULL AND finished<=previous THEN RETURN 0; END IF;
 SELECT count(*) INTO stage_count FROM private.phonics_stage_catalogue_v2 WHERE realm=p_realm;
 SELECT count(distinct r.stage) INTO completed FROM private.phonics_stage_runs_v2 r 
 JOIN private.phonics_stage_catalogue_v2 c ON c.realm=r.realm AND c.stage=r.stage
 WHERE r.student_id=p_student AND r.realm=p_realm AND r.finished_at IS NOT NULL
 AND r.finished_at<=finished AND (previous IS NULL OR r.finished_at>previous);
 IF stage_count<1 OR completed<>stage_count THEN RETURN 0; END IF;
 -- First completions remain 25; paid full replays are limited to 25 total per Korean calendar day.
 IF previous IS NOT NULL THEN
  day_start:=date_trunc('day',finished AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul';
  SELECT coalesce(sum(e.points),0)::integer INTO replay_today FROM public.jelly_energy_events e
  WHERE e.student_id=p_student AND e.source='phonics_genius'
  AND e.event_key LIKE 'phonics-genius:%:replay:%'
  AND e.earned_at>=day_start AND e.earned_at<day_start+interval '24 hours';
  IF replay_today>=25 THEN
   UPDATE public.progress_sessions
   SET summary=coalesce(summary,'{}'::jsonb)||jsonb_build_object('phonics_jelly_capped_cycle',true)
   WHERE session_id=p_run::text AND user_id=p_student;
   RETURN 0;
  END IF;
 END IF;
 awarded:=CASE WHEN previous IS NULL THEN 25 ELSE 5 END;
 event_key_text:=prefix||CASE WHEN previous IS NULL THEN 'first' ELSE 'replay:'||p_run::text END;
 INSERT INTO public.jelly_energy_events(student_id,event_key,source,points,earned_at,verified_gold)
 VALUES(p_student,event_key_text,'phonics_genius',awarded,finished,false)
 ON CONFLICT(student_id,event_key) DO NOTHING;
 IF FOUND THEN RETURN awarded; END IF;
 RETURN 0;
END;
$function$
;
