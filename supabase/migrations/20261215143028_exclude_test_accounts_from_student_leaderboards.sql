-- Exclude QA identities before aggregation and rank limits. Preserve viewer permissions and all original attempts.
CREATE OR REPLACE FUNCTION public.get_class_leaderboard_stars(p_class_name text, p_timeframe text DEFAULT 'all'::text, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(user_id uuid, name text, avatar text, class_name text, total_points bigint, total_stars bigint, super_score bigint, rank bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_month_start timestamptz;
begin
  if coalesce(auth.jwt()->>'role','') <> 'service_role' and not exists (
    select 1 from public.profiles pr where pr.id=auth.uid() and pr.approved is true
      and pr.role in ('student','teacher','admin','owner')
  ) then
    raise exception 'authentication_required' using errcode='42501';
  end if;
  if p_timeframe='month' then
    v_month_start := timezone('utc', date_trunc('month', now()));
  else
    v_month_start := null;
  end if;

  return query
  with class_students as (
    select p.id,p.name,p.username,p.avatar
    from public.profiles p
    where p.class=p_class_name
      and p.role='student'
      and p.approved=true
      and coalesce(p.is_ghost,false)=false
      and (p.username is null or length(btrim(p.username))>1)
 and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
  ),
  student_points as (
    select pa.user_id,coalesce(sum(pa.points),0)::bigint as total_points
    from public.progress_attempts pa
    where pa.user_id in (select id from class_students)
      and pa.points is not null
      and (v_month_start is null or pa.created_at>=v_month_start)
    group by pa.user_id
  ),
  session_stars as (
    select ps.user_id,ps.list_name,ps.mode,
      max(public.progress_summary_stars_v1(ps.summary))::bigint as best_stars
    from public.progress_sessions ps
    where ps.user_id in (select id from class_students)
      and ps.ended_at is not null
      and ps.list_name is not null
      and ps.mode is not null
      and (v_month_start is null or ps.ended_at>=v_month_start)
      and (ps.summary->>'completed' is null or (ps.summary->>'completed')::boolean != false)
    group by ps.user_id,ps.list_name,ps.mode
  ),
  student_stars as (
    select ss.user_id,coalesce(sum(ss.best_stars),0)::bigint as total_stars
    from session_stars ss group by ss.user_id
  )
  select
    cs.id,
    coalesce(cs.name,cs.username,'Student')::text,
    cs.avatar::text,
    p_class_name,
    coalesce(sp.total_points,0)::bigint,
    coalesce(sst.total_stars,0)::bigint,
    round((coalesce(sst.total_stars,0)*coalesce(sp.total_points,0))/1000.0)::bigint,
    row_number() over(order by coalesce(sp.total_points,0) desc,coalesce(cs.name,cs.username) asc)::bigint
  from class_students cs
  left join student_points sp on sp.user_id=cs.id
  left join student_stars sst on sst.user_id=cs.id
  order by total_points desc,name asc;
end;
$function$;

CREATE OR REPLACE FUNCTION public.get_global_leaderboard_stars(p_timeframe text DEFAULT 'all'::text, p_user_id uuid DEFAULT NULL::uuid, p_limit integer DEFAULT 20)
 RETURNS TABLE(user_id uuid, name text, avatar text, class_name text, total_points bigint, total_stars bigint, super_score bigint, rank bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_month_start timestamptz;
begin
  if coalesce(auth.jwt()->>'role','') <> 'service_role' and not exists (
    select 1 from public.profiles pr where pr.id=auth.uid() and pr.approved is true
      and pr.role in ('student','teacher','admin','owner')
  ) then
    raise exception 'authentication_required' using errcode='42501';
  end if;
  if p_timeframe='month' then
    v_month_start := timezone('utc', date_trunc('month', now()));
  else
    v_month_start := null;
  end if;

  return query
  with all_students as (
    select p.id,p.name,p.username,p.avatar,p.class
    from public.profiles p
    where p.role='student'
      and p.approved=true
      and coalesce(p.is_ghost,false)=false
      and (p.username is null or length(btrim(p.username))>1)
 and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
  ),
  student_points as (
    select pa.user_id,coalesce(sum(pa.points),0)::bigint as total_points
    from public.progress_attempts pa
    where pa.user_id in (select id from all_students)
      and pa.points is not null
      and (v_month_start is null or pa.created_at>=v_month_start)
    group by pa.user_id
  ),
  session_stars as (
    select ps.user_id,ps.list_name,ps.mode,
      max(public.progress_summary_stars_v1(ps.summary))::bigint as best_stars
    from public.progress_sessions ps
    where ps.user_id in (select id from all_students)
      and ps.ended_at is not null
      and ps.list_name is not null
      and ps.mode is not null
      and (v_month_start is null or ps.ended_at>=v_month_start)
      and (ps.summary->>'completed' is null or (ps.summary->>'completed')::boolean != false)
    group by ps.user_id,ps.list_name,ps.mode
  ),
  student_stars as (
    select ss.user_id,coalesce(sum(ss.best_stars),0)::bigint as total_stars
    from session_stars ss group by ss.user_id
  ),
  ranked as (
    select
      s.id as user_id,
      coalesce(s.name,s.username,'Student')::text as name,
      s.avatar::text as avatar,
      s.class::text as class_name,
      coalesce(sp.total_points,0)::bigint as total_points,
      coalesce(sst.total_stars,0)::bigint as total_stars,
      round((coalesce(sst.total_stars,0)*coalesce(sp.total_points,0))/1000.0)::bigint as super_score,
      row_number() over(order by coalesce(sp.total_points,0) desc,coalesce(s.name,s.username) asc)::bigint as rank
    from all_students s
    left join student_points sp on sp.user_id=s.id
    left join student_stars sst on sst.user_id=s.id
  )
  select *
  from ranked
  where rank<=p_limit or user_id=p_user_id
  order by rank asc;
end;
$function$;

CREATE OR REPLACE FUNCTION public.progress_leaderboard_v1(p_class text DEFAULT NULL::text, p_timeframe text DEFAULT 'all'::text)
 RETURNS TABLE(user_id uuid, name text, username text, avatar text, class_name text, total_points bigint, total_stars integer, super_score bigint, rank bigint)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with eligible as materialized (
    select p.id as user_id,p.name,p.username,p.avatar,p.class
    from public.profiles p
    where p.role='student'
      and p.approved=true
      and coalesce(p.is_ghost,false)=false
      and (p.username is null or length(btrim(p.username))>1)
 and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
      and (p_class is null or p.class=p_class)
  ),
  arcade_points as (
    select a.user_id,coalesce(sum(a.points),0)::bigint points
    from public.progress_attempts a
    join eligible e on e.user_id=a.user_id
    where lower(coalesce(p_timeframe,'all'))<>'month'
       or a.created_at>=date_trunc('month',now())
    group by a.user_id
  ),
  testprep_points as (
    select t.user_id,coalesce(sum(t.points),0)::bigint points
    from public.test_prep_point_events t
    join eligible e on e.user_id=t.user_id
    where lower(coalesce(p_timeframe,'all'))<>'month'
       or t.created_at>=date_trunc('month',now())
    group by t.user_id
  ),
  star_pairs as (
    select s.user_id,s.list_name,s.mode,
           max(public.progress_summary_stars_v1(s.summary))::int best_stars
    from public.progress_sessions s
    join eligible e on e.user_id=s.user_id
    where s.ended_at is not null
      and (lower(coalesce(p_timeframe,'all'))<>'month' or s.ended_at>=date_trunc('month',now()))
      and lower(coalesce(s.summary->>'completed','true'))<>'false'
    group by s.user_id,s.list_name,s.mode
  ),
  star_totals as (
    select user_id,coalesce(sum(best_stars),0)::int stars
    from star_pairs
    group by user_id
  ),
  scored as (
    select e.user_id,e.name,e.username,e.avatar,e.class,
           (coalesce(ap.points,0)+coalesce(tp.points,0))::bigint points,
           coalesce(st.stars,0)::int stars
    from eligible e
    left join arcade_points ap on ap.user_id=e.user_id
    left join testprep_points tp on tp.user_id=e.user_id
    left join star_totals st on st.user_id=e.user_id
  )
  select s.user_id,s.name,s.username,s.avatar,s.class as class_name,
         s.points as total_points,s.stars as total_stars,
         round((s.stars::numeric*s.points::numeric)/1000)::bigint as super_score,
         row_number() over(order by s.points desc,coalesce(s.name,s.username,'Student') asc)::bigint as rank
  from scored s
  order by s.points desc,coalesce(s.name,s.username,'Student') asc;
$function$;

CREATE OR REPLACE FUNCTION public.willena_leaderboard_snapshot_v3(p_timeframe text DEFAULT 'month'::text)
 RETURNS TABLE(user_id uuid, name text, korean_name text, class_name text, avatar text, points bigint, stars bigint, super_score bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with m as (select date_trunc('month',now() at time zone 'Asia/Seoul')::date as month_start),
totals as (
select p.id,coalesce(nullif(p.name,''),nullif(p.username,''),'Student') as name,p.korean_name,p.class,p.avatar,
case when p_timeframe='all' then coalesce(t.all_points,0) when t.month_start=m.month_start then coalesce(t.month_points,0) else 0 end as points,
case when p_timeframe='all' then coalesce(t.all_stars,0) when t.month_start=m.month_start then coalesce(t.month_stars,0) else 0 end as stars
from public.profiles p cross join m left join private.willena_leaderboard_totals_v3 t on t.user_id=p.id
where p.role='student' and p.approved=true and not coalesce(p.is_ghost,false) and (p.username is null or length(btrim(p.username))>1)
 and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$')
select id,name,korean_name,class,avatar,points,stars,round(points::numeric*stars/1000)::bigint from totals
$function$;

CREATE OR REPLACE FUNCTION public.willena_monthly_leaderboard_v2()
 RETURNS TABLE(user_id uuid, name text, korean_name text, class_name text, avatar text, points bigint, stars bigint, super_score bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with bounds as (
 select date_trunc('month',now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul' as start_at
), eligible as materialized (
 select p.id,p.name,p.username,p.korean_name,p.class,p.avatar from public.profiles p
 where p.role='student' and p.approved=true and not coalesce(p.is_ghost,false)
 and (p.username is null or length(btrim(p.username))>1)
 and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
), attempt_points as (
 select a.user_id,sum(a.points)::bigint as points from public.progress_attempts a
 join eligible e on e.id=a.user_id cross join bounds b
 where a.created_at>=b.start_at group by a.user_id
), exam_points as (
 select a.user_id,sum(a.points)::bigint as points from public.test_prep_point_events a
 join eligible e on e.id=a.user_id cross join bounds b
 where a.created_at>=b.start_at group by a.user_id
), session_stars as (
 select s.user_id,sum(public.progress_summary_stars_v1(s.summary))::bigint as stars
 from public.progress_sessions s join eligible e on e.id=s.user_id cross join bounds b
 where s.ended_at>=b.start_at and lower(coalesce(s.summary->>'completed','true'))<>'false'
 group by s.user_id
), totals as (
 select e.id,coalesce(nullif(e.name,''),nullif(e.username,''),'Student') as name,e.korean_name,e.class,e.avatar,
 coalesce(a.points,0)+coalesce(x.points,0) as points,coalesce(s.stars,0) as stars
 from eligible e left join attempt_points a on a.user_id=e.id left join exam_points x on x.user_id=e.id
 left join session_stars s on s.user_id=e.id
)
select id,name,korean_name,class,avatar,points,stars,round(points::numeric*stars/1000)::bigint from totals;
$function$;

CREATE OR REPLACE FUNCTION exam_trap_ch1_internal.leaderboard()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists (
  select 1 from public.exam_trap_ch1_pilot_members m join public.profiles p on p.id=m.student_id
  where m.student_id=auth.uid() and m.enabled and p.approved and p.role='student'
 ) then return jsonb_build_object('allowed',false,'boards','{}'::jsonb); end if;
 with eligible as (
  select p.id as student_id,
   coalesce(nullif(split_part(btrim(p.english_name),' ',1),''),nullif(split_part(btrim(p.name),' ',1),''),'Student') as label
  from public.profiles p
  where p.approved and p.role='student' and not coalesce(p.is_ghost,false)
  and (p.username is null or length(btrim(p.username))>1) and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
 ), best as (
  select distinct on (a.student_id,a.mission_id) a.student_id,a.mission_id,a.adjusted_ms,a.mistakes
  from public.exam_trap_ch1_attempts a join eligible e on e.student_id=a.student_id
  order by a.student_id,a.mission_id,case when a.mission_id='school11' then a.mistakes else 0 end,a.adjusted_ms,a.completed_at,a.attempt_id
 ), entries as (
  select b.mission_id as board,e.label,b.adjusted_ms as time_ms,
    case when b.mission_id='school11' then 15-b.mistakes else null end as exam_correct,
    b.student_id=auth.uid() as is_me,1 as completed
  from best b join eligible e on e.student_id=b.student_id
  union all
  select 'overall',e.label,sum(b.adjusted_ms)::bigint,max(case when b.mission_id='school11' then 15-b.mistakes end),b.student_id=auth.uid(),count(*)::integer
  from best b join eligible e on e.student_id=b.student_id
  group by b.student_id,e.label having count(*)=13
 ), ranked as (
  select *, rank() over (partition by board order by case when board='school11' then exam_correct end desc nulls last,time_ms) as rank
  from entries
 ), boards as (
  select board,jsonb_agg(jsonb_build_object('rank',rank,'name',label,'time_ms',time_ms,'exam_correct',exam_correct,'is_me',is_me) order by rank,label) as rows
  from ranked where rank<=5 group by board
 )
 select jsonb_build_object('allowed',true,'boards',coalesce(jsonb_object_agg(board,rows),'{}'::jsonb)) into result from boards;
 return result;
end $function$;
