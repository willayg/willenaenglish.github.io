CREATE OR REPLACE FUNCTION private.phonics_journey_v1(p_stages text[] DEFAULT ARRAY[]::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); p_role text;
 ordered constant text[]:=array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','tombs','echo-long','whisper','windcliff','alien','echo-review','lost-isles','roaring','dunes','sky'];
 five constant text[]:=array['short-a','short-e','short-i','short-o','short-u','long-a','long-i','long-o','long-u','whisper','windcliff'];
 -- Existing opens are grandfathered by the immutable original checkpoint timestamps.
 cutoff constant timestamptz:='2026-12-31 02:49:00+00';
 r text; n int; max_stage int; completed text[]:=array[]::text[]; checkpoints text[]:=array[]::text[];
begin
 select role into p_role from public.profiles where id=u and approved is true and role in ('student','teacher','admin','agents');
 if not found then raise exception 'Approved Willena account required' using errcode='42501'; end if;
 if coalesce(cardinality(p_stages),0)>150 then raise exception 'Too many checkpoints' using errcode='22023'; end if;
 if p_role<>'student' then return jsonb_build_object('success',true,'account',jsonb_build_object('id',u),'worlds',completed,'stages',checkpoints,'min_stars',3); end if;
 perform pg_advisory_xact_lock(hashtextextended('phonics-journey-v1:'||u::text,0));
 -- Accept only a contiguous ordered prefix. Existing completed school runs
 -- determine the Lost Isles checkpoint, which cannot be forged via this RPC.
 <<course>>
 foreach r in array ordered loop
  -- Legacy completed routes remain valid; new Lost Isles clears its one v2 word-hunt stage.
  if r='lost-isles' and exists(select 1 from private.phonics_runs_v1 where student_id=u and realm=r and status='complete' and (ended_at<cutoff or stars>=3)) then
   completed:=array_append(completed,r);checkpoints:=array_append(checkpoints,r||':1');continue;
  end if;
  max_stage:=case when r=any(five) then 5 when r in ('echo-long','echo-review') then 4 else 1 end;
  for n in 1..max_stage loop
   if not exists(select 1 from private.phonics_journey_progress_v1 where student_id=u and realm=r and stage=n) then
    -- Legacy checkpoints already stored are preserved. New completions are
    -- inserted only by validated stage rewards or the existing Lost Isles run.
    exit course;
   end if;
   checkpoints:=array_append(checkpoints,r||':'||n);
  end loop;
  -- All stages are playable within a world; only world advancement needs three stars.
  -- Keep old unlocks, including early-release clears that predate star scoring.
  if not exists(select 1 from private.phonics_stage_best_v2 b where b.student_id=u and b.realm=r and b.stars>=3)
   and (select count(*) from private.phonics_journey_progress_v1 p where p.student_id=u and p.realm=r and p.stage between 1 and max_stage and p.completed_at<cutoff)<max_stage
  then exit course; end if;
  completed:=array_append(completed,r);
 end loop course;
 return jsonb_build_object('success',true,'account',jsonb_build_object('id',u),'worlds',completed,'stages',checkpoints,'min_stars',3);
end;
$function$
