DO $cohort$
DECLARE roster_count int;
BEGIN
 IF NOT EXISTS(select 1 from public.classes where id='778f4eca-7aac-4e67-8275-a57dd6221a2d' and name='Pre-Harvard' and status='active')
  OR NOT EXISTS(select 1 from homework_pilot.access a join public.profiles p on p.id=a.user_id where a.user_id='abdf7489-55ff-4acd-9a15-1919076064ba' and a.kind='owner' and p.approved and p.is_owner and p.role='admin') THEN RAISE EXCEPTION 'Unexpected rollout class or owner'; END IF;
 SELECT count(distinct p.id) INTO roster_count FROM public.class_enrollments e JOIN public.profiles p ON p.id=e.student_id
  WHERE e.class_id='778f4eca-7aac-4e67-8275-a57dd6221a2d' AND e.status='active' AND e.ended_at IS NULL AND e.started_at<=now()
   AND lower(btrim(p.class))<>'test' AND p.approved AND p.role='student' AND NOT coalesce(p.is_ghost,false);
 IF roster_count<>5 THEN RAISE EXCEPTION 'Pre-Harvard roster changed, recheck before enabling'; END IF;
 INSERT INTO homework_pilot.access(user_id,kind)
 SELECT distinct p.id,'student' FROM public.class_enrollments e JOIN public.profiles p ON p.id=e.student_id
  WHERE e.class_id='778f4eca-7aac-4e67-8275-a57dd6221a2d' AND e.status='active' AND e.ended_at IS NULL AND e.started_at<=now()
   AND lower(btrim(p.class))<>'test' AND p.approved AND p.role='student' AND NOT coalesce(p.is_ghost,false)
 ON CONFLICT DO NOTHING;
 IF (SELECT count(distinct e.student_id) FROM public.class_enrollments e WHERE e.class_id='778f4eca-7aac-4e67-8275-a57dd6221a2d' AND homework_pilot.rollout_recipient(e.class_id,e.student_id))<>5 THEN
  RAISE EXCEPTION 'Not every eligible student has homework access';
 END IF;
 UPDATE homework_pilot.class_rollout SET enabled=true WHERE class_id='778f4eca-7aac-4e67-8275-a57dd6221a2d' AND owner_id='abdf7489-55ff-4acd-9a15-1919076064ba';
 IF NOT FOUND THEN RAISE EXCEPTION 'Pre-Harvard rollout is missing'; END IF;
END
$cohort$;