-- Staff-only, on-demand activity report. No changes to game writes or rewards.
create or replace function private.worlds_beyond_teacher_stats_v1(p_days integer)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $function$
declare cutoff timestamptz; payload jsonb;
begin
 if auth.uid() is null or not private.current_user_is_willena_staff() or coalesce(private.willena_staff_level_v1('genius_analytics'),0)<1 then
  raise exception 'Teacher analytics access required' using errcode='42501';
 end if;
 if p_days is null or p_days not in (1,7,30) then
  raise exception 'Select Today, Last 7 days or Last 30 days' using errcode='22023';
 end if;
 cutoff := (((now() at time zone 'Asia/Seoul')::date - (p_days-1))::timestamp at time zone 'Asia/Seoul');
 with roster as (
 select p.id,coalesce(nullif(p.name,''),nullif(p.username,''),'Student') name,coalesce(nullif(btrim(p.class),''),'Unassigned') class_name
 from public.profiles p where p.role='student' and p.approved and not coalesce(p.is_ghost,false)
 and (p.username is null or length(btrim(p.username))>1)
 and lower(btrim(coalesce(p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
 and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'

 ), event as (
  select s.user_id student_id,'worlds'::text mode,
   s.summary->>'book_id' book_id,s.summary->>'unit_id' unit_id,
   case when s.mode='bunny_fox_replay' or s.summary->>'source'='bunny_fox_replay' then 'Replay' else s.list_name end label,
   s.ended_at played_at,true cleared,s.summary->>'stars' stars
  from public.progress_sessions s join roster r on r.id=s.user_id
  where s.ended_at>=cutoff and s.summary->>'source' in ('bunny_fox','bunny_fox_replay')
    and s.summary->>'completed'='true'
  union all
  select q.student_id,'quiz',q.book_id::text,q.unit_id::text,q.course,coalesce(q.finished_at,q.started_at),coalesce(q.escaped,false),q.result->>'stars'
  from private.tunnel_quiz_runs_v1 q join roster r on r.id=q.student_id
  where q.started_at>=cutoff
  union all
  select q.student_id,'spelling',q.book_id::text,q.unit_id::text,null,coalesce(q.finished_at,q.started_at),coalesce(q.cleared,false),q.result->>'stars'
  from private.spelling_runs_v1 q join roster r on r.id=q.student_id
  where q.started_at>=cutoff
 ), by_unit as (
  select student_id,mode,book_id,unit_id,max(label) label,count(*) runs,count(*) filter(where cleared) clears,
    max(case when cleared and stars ~ '^[0-5]$' then stars::int end) best_stars,max(played_at) last_at
  from event group by 1,2,3,4
 ), books as (
  select distinct on(a.book_id) a.book_id,a.book_title from public.class_book_assignments a
  join (select distinct book_id from by_unit where book_id is not null) k on k.book_id=a.book_id::text
  where nullif(btrim(a.book_title),'') is not null
  order by a.book_id,coalesce(a.status,'active')='active' desc,a.started_at desc nulls last,a.created_at desc
 ), by_student as (
  select g.student_id,jsonb_agg(jsonb_build_object('mode',g.mode,
   'book',coalesce(b.book_title,regexp_replace(nullif(g.label,''),'^(Sentence Genius|Tunnels) · | · Unit [0-9]+$','','g'),'Textbook'),
   'unit',u.unit_number,'runs',g.runs,'clears',g.clears,'bestStars',g.best_stars,'lastAt',g.last_at)
   order by g.last_at desc,g.mode,g.book_id,g.unit_id) units,max(g.last_at) last_at
  from by_unit g left join books b on b.book_id::text=g.book_id
  left join public.jelly_energy_catalog_units u on u.unit_id::text=g.unit_id and u.book_id::text=g.book_id
  group by g.student_id
 )
 select coalesce(jsonb_agg(jsonb_build_object('name',r.name,'className',r.class_name,'units',s.units)
   order by s.last_at desc,r.name,r.id),'[]'::jsonb) into payload
 from by_student s join roster r on r.id=s.student_id;
 return payload;
end $function$;
revoke all on function private.worlds_beyond_teacher_stats_v1(integer) from public, anon;
grant execute on function private.worlds_beyond_teacher_stats_v1(integer) to authenticated;
create or replace function public.worlds_beyond_teacher_stats_v1(p_days integer default 1)
returns jsonb language sql stable security invoker set search_path = ''
as $function$ select private.worlds_beyond_teacher_stats_v1(p_days) $function$;
revoke all on function public.worlds_beyond_teacher_stats_v1(integer) from public, anon;
grant execute on function public.worlds_beyond_teacher_stats_v1(integer) to authenticated;
