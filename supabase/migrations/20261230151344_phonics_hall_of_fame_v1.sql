CREATE OR REPLACE FUNCTION private.phonics_hall_of_fame_v1()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE viewer uuid := auth.uid(); result jsonb;
BEGIN
 IF viewer IS NULL OR NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=viewer AND p.approved IS TRUE AND p.role IN ('student','teacher','admin') AND NOT coalesce(p.is_ghost,false)) THEN
  RAISE EXCEPTION 'An approved Willena account is required' USING ERRCODE='42501';
 END IF;
 WITH eligible AS (
  SELECT p.id, left(coalesce(nullif(split_part(btrim(p.english_name),' ',1),''), CASE WHEN btrim(coalesce(p.name,'')) ~ '^[A-Za-z][A-Za-z .''-]*$' THEN nullif(split_part(btrim(p.name),' ',1),'') END,'Explorer'),32) AS name
  FROM public.profiles p
  WHERE p.role='student' AND p.approved IS TRUE AND NOT coalesce(p.is_ghost,false)
   AND lower(btrim(coalesce(p.class,''))) NOT IN ('family','test','test class','load test','qa','qa test','demo','sandbox','playtest')
   AND NOT EXISTS (SELECT 1 FROM public.class_visibility v WHERE v.hidden AND lower(btrim(coalesce(p.class,'')))=v.class_key)
   AND NOT EXISTS (
    SELECT 1 FROM public.class_enrollments ce JOIN public.classes c ON c.id=ce.class_id
    WHERE ce.student_id=p.id AND ce.status='active' AND c.status='active'
      AND (lower(btrim(c.name)) IN ('family','test','test class','load test','qa','qa test','demo','sandbox','playtest')
        OR lower(btrim(coalesce(c.display_name,''))) IN ('family','test','test class','load test','qa','qa test','demo','sandbox','playtest')
        OR EXISTS(SELECT 1 FROM public.class_visibility v WHERE v.hidden AND v.class_key IN (lower(btrim(c.name)),lower(btrim(coalesce(c.display_name,''))),lower(btrim(coalesce(c.legacy_class_name,''))))))
   )
   AND (p.username IS NULL OR length(btrim(p.username))>1)
   AND lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
 ), catalogue AS (
  SELECT realm, count(*) AS stages FROM private.phonics_stage_catalogue_v2 GROUP BY realm
 ), checkpoints AS (
  SELECT DISTINCT p.student_id,p.realm,p.stage FROM private.phonics_journey_progress_v1 p JOIN eligible e ON e.id=p.student_id
  JOIN private.phonics_stage_catalogue_v2 c ON c.realm=p.realm AND c.stage=p.stage
 ), progress AS (
  SELECT student_id, sum(n)::integer AS stages, count(*) FILTER (WHERE n=total)::integer AS adventures
  FROM (SELECT cp.student_id,cp.realm,count(*) n,c.stages total FROM checkpoints cp JOIN catalogue c USING(realm) GROUP BY cp.student_id,cp.realm,c.stages) x GROUP BY student_id
 ), star_totals AS (
  SELECT s.student_id, sum(s.stars)::integer AS stars FROM private.phonics_stage_best_v2 s JOIN eligible e ON e.id=s.student_id JOIN catalogue c USING(realm) GROUP BY s.student_id
 ), scores AS (
  SELECT e.id,e.name,p.stages,p.adventures,coalesce(s.stars,0) AS stars
  FROM eligible e JOIN progress p ON p.student_id=e.id LEFT JOIN star_totals s ON s.student_id=e.id
 ), ranked AS (
  SELECT *, dense_rank() OVER (ORDER BY stages DESC, stars DESC, adventures DESC)::integer AS rank
  FROM scores
 ), top_rows AS (
  SELECT id,name,rank,stages,adventures,stars FROM ranked ORDER BY rank,name,id LIMIT 10
 )
 SELECT jsonb_build_object('success',true,
  'leaders',coalesce((SELECT jsonb_agg(jsonb_build_object('name',name,'rank',rank,'stages',stages,'adventures',adventures,'stars',stars,'isMe',id=viewer) ORDER BY rank,name,id) FROM top_rows),'[]'::jsonb),
  'me',(SELECT jsonb_build_object('rank',rank,'stages',stages,'adventures',adventures,'stars',stars) FROM ranked WHERE id=viewer)
 ) INTO result;
 RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION private.phonics_hall_of_fame_v1() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.phonics_hall_of_fame_v1() TO authenticated;
CREATE OR REPLACE FUNCTION public.phonics_hall_of_fame_v1()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO ''
AS $$ SELECT private.phonics_hall_of_fame_v1() $$;
REVOKE ALL ON FUNCTION public.phonics_hall_of_fame_v1() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.phonics_hall_of_fame_v1() TO authenticated;
