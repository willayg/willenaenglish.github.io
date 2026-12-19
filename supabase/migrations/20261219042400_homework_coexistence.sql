-- Add stable join keys to the existing service-only tracker, and store
-- the package IDs linked by the already-authorized Lesson Log editor.
alter table public.willena_lesson_log_v1 add column if not exists online_homework_package_ids uuid[] not null default '{}';
-- Same staff read policy as the other Lesson Log columns. Linking writes
-- go through the owner/receipt check, not a new table UPDATE permission.
GRANT SELECT (online_homework_package_ids) ON TABLE public.willena_lesson_log_v1 TO authenticated;

CREATE OR REPLACE FUNCTION public.link_pilot_homework_lesson_v1(
 p_lesson uuid, p_package uuid, p_expected_updated_at timestamptz, p_summary text
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $link$
DECLARE
 who uuid := auth.uid();
 lesson public.willena_lesson_log_v1%ROWTYPE;
 pkg homework_pilot.packages%ROWTYPE;
 class_name text;
 summary text := pg_catalog.btrim(p_summary);
 next_homework text;
BEGIN
 IF who IS NULL OR NOT EXISTS (
   SELECT 1 FROM homework_pilot.access a JOIN public.profiles profile ON profile.id=a.user_id
   WHERE a.user_id=who AND a.kind='owner' AND profile.approved AND profile.role='admin' AND profile.is_owner
 ) THEN RAISE EXCEPTION 'Lesson Log linking requires the homework pilot owner'; END IF;
 IF summary IS NULL OR pg_catalog.left(summary,17)<>'Online homework (' OR pg_catalog.length(summary)>1200
    OR pg_catalog.strpos(summary,chr(10))>0 OR pg_catalog.strpos(summary,chr(13))>0
 THEN RAISE EXCEPTION 'Invalid online homework summary'; END IF;
 SELECT * INTO pkg FROM homework_pilot.packages p WHERE p.id=p_package AND p.created_by=who
   AND p.state='published' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'The published homework could not be verified'; END IF;
 SELECT * INTO lesson FROM public.willena_lesson_log_v1 l WHERE l.id=p_lesson AND l.source_key IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Open the original saved lesson'; END IF;
 SELECT c.name INTO class_name FROM public.classes c WHERE c.id=lesson.class_id AND c.status='active';
 IF class_name IS NULL OR lesson.lesson_date IS DISTINCT FROM pkg.lesson_date
    OR pg_catalog.left(pkg.title,pg_catalog.length(class_name||' · Homework · ')) IS DISTINCT FROM (class_name||' · Homework · ')
 THEN RAISE EXCEPTION 'The lesson does not match the published homework'; END IF;
 IF EXISTS (SELECT 1 FROM public.willena_lesson_log_v1 l WHERE l.id<>lesson.id AND p_package=ANY(l.online_homework_package_ids))
 THEN RAISE EXCEPTION 'This homework is already linked to another lesson'; END IF;
 next_homework := coalesce(lesson.homework,'');
 IF NOT EXISTS (SELECT 1 FROM pg_catalog.regexp_split_to_table(next_homework, E'\\r?\\n') AS lines(value) WHERE pg_catalog.btrim(lines.value)=summary) THEN
   next_homework := next_homework || CASE WHEN next_homework='' OR pg_catalog.right(next_homework,1)=chr(10) THEN '' ELSE chr(10) END || summary;
 END IF;
 IF p_package=ANY(lesson.online_homework_package_ids) AND next_homework=coalesce(lesson.homework,'') THEN RETURN lesson.id; END IF;
 IF lesson.updated_at IS DISTINCT FROM p_expected_updated_at THEN RAISE EXCEPTION 'The lesson changed. Refresh it, then retry the link'; END IF;
 IF pg_catalog.length(next_homework)>2000 THEN RAISE EXCEPTION 'The Lesson Log homework box is full'; END IF;
 UPDATE public.willena_lesson_log_v1 SET homework=next_homework,
   online_homework_package_ids=CASE WHEN p_package=ANY(lesson.online_homework_package_ids) THEN lesson.online_homework_package_ids
    ELSE pg_catalog.array_append(lesson.online_homework_package_ids,p_package) END WHERE id=lesson.id;
 RETURN lesson.id;
END;
$link$;
REVOKE ALL ON FUNCTION public.link_pilot_homework_lesson_v1(uuid,uuid,timestamptz,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.link_pilot_homework_lesson_v1(uuid,uuid,timestamptz,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.teacher_homework_preview_live_v1()
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with clock as (select (now() at time zone 'Asia/Seoul')::date as today),
r0 as (select distinct on(c.name,p.id) c.name cls,p.id,coalesce(nullif(btrim(p.english_name),''),nullif(btrim(p.name),''),p.username,'Student') nm,e.started_at from public.class_enrollments e join public.classes c on c.id=e.class_id join public.profiles p on p.id=e.student_id where e.status='active' and c.status='active' and (lower(c.name)<>'test' or exists(select 1 from homework_pilot.access pilot where pilot.user_id=p.id and pilot.kind='student')) and p.role='student' and p.approved and not coalesce(p.is_ghost,false) order by c.name,p.id,e.started_at),
r as materialized (select cls,id,started_at,case when count(*) over(partition by cls,nm)>1 then nm||' ('||row_number() over(partition by cls,nm order by id)||')' else nm end nm from r0),
base as materialized (select h.*,(h.created_at at time zone 'Asia/Seoul')::date ad,(h.due_at at time zone 'Asia/Seoul')::date dd from public.homework_assignments h cross join clock where h.class in(select distinct cls from r) and h.status='active' and h.active is distinct from false  and h.created_at<((clock.today+1)::timestamp at time zone 'Asia/Seoul')),
a as materialized (select distinct on(class,source_type,coalesce(list_key,id::text),ad,dd,list_meta->'required_modes',list_meta->'target_student_ids',list_meta->'fresh_session',list_meta->'target_sentence_ids') * from base where source_type in('vocab_study','sentence_genius','grammar_books') and jsonb_typeof(list_meta->'required_modes')='array' and jsonb_array_length(list_meta->'required_modes')>0 order by class,source_type,coalesce(list_key,id::text),ad,dd,list_meta->'required_modes',list_meta->'target_student_ids',list_meta->'fresh_session',list_meta->'target_sentence_ids',created_at,id),
n0 as (select a.*,case source_type when 'vocab_study' then (select count(distinct t.lexical_entry_id) from public.study_assignment_targets t where t.assignment_id=a.id) when 'sentence_genius' then coalesce(jsonb_array_length(list_meta->'target_sentence_ids'),0) else case when list_meta->>'book_key'='grammar_ten_2' then 8 else 5 end end as per_mode from a),
n as materialized (select n0.*,row_number() over(order by class,created_at,title,id)::integer i from n0 where per_mode>0),
pairs as materialized (select n.*,r.id sid,r.nm from n join r on r.cls=n.class and (r.started_at is null or r.started_at<=n.created_at) where public.homework_recipient_matches_v1(n.list_meta,r.id)),
scores as materialized (select m.i,m.class,m.nm,mode,least(m.per_mode,case m.source_type when 'vocab_study' then (select count(distinct t.lexical_entry_id) from public.study_assignment_targets t where t.assignment_id=m.id and public.vocab_assignment_cell_pass_v2(m.id,m.sid,t.lexical_entry_id,modes.mode)) when 'sentence_genius' then (select count(*) from public.sg_homework_evidence_v1(m.id,m.sid) ev where ev.mode=modes.mode) else coalesce((select max(coalesce(g.correct_count,0)) from public.grammar_book_homework_completions g where g.assignment_id=m.id and g.student_id=m.sid and g.mode=modes.mode),0) end)::integer done from pairs m cross join lateral jsonb_array_elements_text(m.list_meta->'required_modes') modes(mode)),
person_scores as (select class,nm,i,jsonb_object_agg(mode,done) vals,sum(done)::integer done from scores group by 1,2,3),
person as (select class,nm,jsonb_object_agg(i,vals) modes,jsonb_object_agg(i,done) progress from person_scores group by 1,2), linked_work as materialized (
 select m.class,m.nm,m.ad,max(ev.ts) as last_at
 from pairs m
 cross join lateral (
 select max(s.created_at) ts from public.study_attempts s where s.assignment_id=m.id and s.student_id=m.sid and s.is_correct is true and s.created_at>=m.created_at
 union all select max(s.completed_at) from public.sentence_genius_homework_answers s where s.assignment_id=m.id and s.student_id=m.sid and s.completed_at>=m.created_at
 union all select max(g.completed_at) from public.grammar_book_homework_completions g where g.assignment_id=m.id and g.student_id=m.sid and g.completed_at>=m.created_at and coalesce(g.correct_count,0)>0
 ) ev
 group by m.class,m.nm,m.ad
 having max(ev.ts) is not null
), last_work as (
 select class,nm,jsonb_object_agg(16+(ad-clock.today),last_at) as dates from linked_work cross join clock group by class,nm
)

select jsonb_build_object(
'today',(select today from clock),
'lastWork',coalesce((select jsonb_object_agg(class||'|'||nm,dates) from last_work),'{}'::jsonb),
'studentIds',coalesce((select jsonb_object_agg(cls||'|'||nm,id) from r),'{}'::jsonb),
'roster',coalesce((select jsonb_object_agg(cls,names) from (select cls,jsonb_agg(nm order by nm) names from r group by cls)x),'{}'::jsonb),
'assignments',coalesce((select jsonb_agg(jsonb_build_object('id',i,'nativeId',id,'cls',class,'date',16+(ad-clock.today),'due',16+(coalesce(dd,clock.today)-clock.today),'app',case source_type when 'vocab_study' then 'W' when 'sentence_genius' then 'S' else 'G' end,'title',coalesce(title,'Homework'),'total',per_mode*jsonb_array_length(list_meta->'required_modes')) order by i) from n cross join clock),'[]'::jsonb),
'progress',coalesce((select jsonb_object_agg(class||'|'||nm,progress) from person),'{}'::jsonb),
'modeData',coalesce((select jsonb_object_agg(class||'|'||nm,modes) from person),'{}'::jsonb),
'abs',coalesce((select jsonb_object_agg(cls||'|'||nm,dates) from (select r.cls,r.nm,jsonb_agg(distinct (16+(l.session_date-clock.today)) order by (16+(l.session_date-clock.today))) dates from r join public.library_daily_register_v1 l on l.student_id=r.id cross join clock where l.attendance='absent' and l.session_date between clock.today-7 and clock.today group by 1,2)x),'{}'::jsonb),
'makeups',coalesce((select jsonb_object_agg(cls||'|'||nm,items) from (select r.cls,r.nm,jsonb_agg(jsonb_build_object('missed',m.missed_date,'date',m.makeup_date,'status',m.status) order by m.missed_date) items from r join public.class_makeups_v1 m on m.student_id=r.id cross join clock where m.missed_date between clock.today-7 and clock.today group by 1,2)x),'{}'::jsonb),
'unsupported',coalesce((select jsonb_object_agg(class,cnt) from (select class,count(*) cnt from base where id not in(select id from n) and source_type not in('vocab_study','sentence_genius','grammar_books') group by class)x),'{}'::jsonb)
);
$function$;

