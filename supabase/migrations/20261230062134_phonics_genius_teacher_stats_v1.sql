create or replace function private.phonics_genius_teacher_stats_v1(p_days integer)
returns jsonb
language plpgsql stable security definer set search_path to ''
as $$
declare cutoff timestamptz; payload jsonb;
begin
 if auth.uid() is null or not private.current_user_is_willena_staff() or coalesce(private.willena_staff_level_v1('genius_analytics'),0)<1 then
  raise exception 'Teacher analytics access required' using errcode='42501';
 end if;
 if p_days is null or p_days not in (0,1,7,30) then raise exception 'Invalid period' using errcode='22023'; end if;
 cutoff := case when p_days=0 then '-infinity'::timestamptz else (((now() at time zone 'Asia/Seoul')::date - (p_days-1))::timestamp at time zone 'Asia/Seoul') end;
 with course as (
  select realm,ord::int,case when realm='lost-isles' then 5 else (select count(*)::int from private.phonics_stage_catalogue_v2 c where c.realm=o.realm) end total
  from unnest(array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','lost-isles','tombs','echo-long','whisper','windcliff','alien','echo-review']) with ordinality o(realm,ord)
 ), roster as (
  select p.id,coalesce(nullif(btrim(p.english_name),''),nullif(btrim(p.name),''),'Student') name,
         coalesce(e.class_name,nullif(btrim(p.class),''),'Unassigned') class_name
  from public.profiles p
  left join lateral (
   select coalesce(nullif(btrim(c.display_name),''),c.name) class_name
   from public.class_enrollments ce join public.classes c on c.id=ce.class_id
   where ce.student_id=p.id and ce.status='active' and c.status='active'
   order by (lower(btrim(c.name))='family') desc,ce.started_at desc nulls last,ce.id limit 1
  ) e on true
  where p.role='student' and p.approved and not coalesce(p.is_ghost,false)
   and private.can_view_family_class(coalesce(p.class,''))
   and private.can_view_family_class(coalesce(e.class_name,''))
   and lower(btrim(coalesce(e.class_name,p.class,''))) not in ('test','test class','load test','qa','qa test','demo','sandbox','playtest')
   and (p.username is null or length(btrim(p.username))>1)
   and lower(btrim(coalesce(p.username,''))) !~ '^(a|b|c|student[ _.-]+[abc]|(test|qa|ghost|load[ _.-]*test|playtest|demo|sandbox|synthetic)([ _.-]*[0-9]+|[ _.-]+(student|user|account|teacher|staff)([ _.-]*[0-9a-z]+)?)?)$'
 ), runs as (
  select r.student_id,r.realm,r.stage::int stage,0::int legacy_stages,r.started_at,r.finished_at,
   greatest(r.started_at,r.finished_at,e.last_at) last_at,
   r.points all_points,
   coalesce(e.points,0)+case when r.correct_count+r.wrong_count=0 and r.points>0 and r.finished_at>=cutoff then r.points else 0 end period_points,
   coalesce(e.correct,0) correct,coalesce(e.wrong,0) wrong,
   (r.correct_count+r.wrong_count=0 and r.points>0 and r.finished_at is not null) manual_credit
  from private.phonics_stage_runs_v2 r join roster p on p.id=r.student_id join course c on c.realm=r.realm
  left join lateral (
   select max(x.created_at) last_at,
    sum(x.points) filter(where x.created_at>=cutoff)::int points,
    count(*) filter(where x.created_at>=cutoff and x.ok)::int correct,
    count(*) filter(where x.created_at>=cutoff and not x.ok)::int wrong
   from private.phonics_stage_events_v2 x where x.run_id=r.id and (x.event->>'demo') is distinct from 'true'
  ) e on true
  union all
  select r.student_id,r.realm,null::int,(select count(*)::int from generate_series(1,5) s where r.row_idx>=(select count(*) from jsonb_array_elements(r.course) cs where (cs->>'stage')::int<s)),r.started_at,case when r.status='complete' then r.ended_at end,
   greatest(r.started_at,r.ended_at,e.last_at),r.points,coalesce(e.points,0),coalesce(e.correct,0),coalesce(e.wrong,0),false
  from private.phonics_runs_v1 r join roster p on p.id=r.student_id join course c on c.realm=r.realm
  left join lateral (
   select max(x.created_at) last_at,sum(x.points) filter(where x.created_at>=cutoff)::int points,
    count(*) filter(where x.created_at>=cutoff and x.correct)::int correct,
    count(*) filter(where x.created_at>=cutoff and not x.correct)::int wrong
   from private.phonics_events_v1 x where x.run_id=r.id
  ) e on true
  where r.realm='lost-isles'
 ), activity as (
  select student_id,realm,max(last_at) last_at,sum(period_points) points,sum(all_points) all_points,sum(correct) correct,sum(wrong) wrong,
   count(*) filter(where last_at>=cutoff) runs,count(*) filter(where finished_at>=cutoff) clears,bool_or(manual_credit) manual_credit,
   case when realm='lost-isles' then greatest(max(legacy_stages),case when bool_or(finished_at is not null) then 5 else 0 end) else count(distinct stage) filter(where finished_at is not null)::int end run_stages
  from runs group by student_id,realm
 ), checkpoints as (
  select j.student_id,j.realm,count(distinct j.stage)::int stages,max(j.completed_at) last_at from private.phonics_journey_progress_v1 j join roster p on p.id=j.student_id
  join course c on c.realm=j.realm and j.stage between 1 and c.total group by j.student_id,j.realm
 ), best as (
  select b.student_id,b.realm,b.stars::int stars from private.phonics_stage_best_v2 b join roster p on p.id=b.student_id
  union all select student_id,realm,max(stars)::int from private.phonics_runs_v1 where realm='lost-isles' and status='complete' group by student_id,realm
 ), active_students as (
  select student_id from activity group by student_id having max(last_at)>=cutoff
  union select student_id from checkpoints group by student_id having max(last_at)>=cutoff
 ), details as (
  select p.id,p.name,p.class_name,c.realm,c.ord,c.total,least(c.total,greatest(coalesce(j.stages,0),coalesce(a.run_stages,0))) stages,
    coalesce(b.stars,0) stars,coalesce(a.points,0) points,coalesce(a.all_points,0) all_points,coalesce(a.correct,0) correct,coalesce(a.wrong,0) wrong,
    coalesce(a.runs,0) runs,coalesce(a.clears,0) clears,coalesce(a.manual_credit,false) manual_credit,greatest(j.last_at,a.last_at) last_at
  from roster p join active_students s on s.student_id=p.id cross join course c
  left join activity a on a.student_id=p.id and a.realm=c.realm
  left join checkpoints j on j.student_id=p.id and j.realm=c.realm
  left join best b on b.student_id=p.id and b.realm=c.realm
 ), by_student as (
  select id,name,class_name,max(last_at) last_at,
   jsonb_agg(jsonb_build_object('realm',realm,'stages',stages,'total',total,'stars',stars,'points',points,'allPoints',all_points,'correct',correct,'wrong',wrong,'runs',runs,'clears',clears,'manualCredit',manual_credit,'lastAt',last_at) order by ord) units,
   sum(points) points,sum(correct) correct,sum(wrong) wrong,sum(stars) stars,sum(stages) stages,sum(total) total,
   count(*) filter(where stages=total) completed,
   min(ord) filter(where stages<total) next_ord
  from details group by id,name,class_name
 )
 select coalesce(jsonb_agg(jsonb_build_object('name',s.name,'className',s.class_name,'lastAt',s.last_at,'units',s.units,'points',s.points,'correct',s.correct,'wrong',s.wrong,'stars',s.stars,'stages',s.stages,'total',s.total,'completed',s.completed,'nextRealm',c.realm) order by s.last_at desc,s.name,s.id),'[]'::jsonb) into payload
 from by_student s left join course c on c.ord=s.next_ord;
 return payload;
end $$;
create or replace function public.phonics_genius_teacher_stats_v1(p_days integer default 0)
returns jsonb language sql stable set search_path to ''
as $$ select private.phonics_genius_teacher_stats_v1(p_days) $$;
revoke all on function private.phonics_genius_teacher_stats_v1(integer) from public,anon;
revoke all on function public.phonics_genius_teacher_stats_v1(integer) from public,anon;
grant execute on function private.phonics_genius_teacher_stats_v1(integer) to authenticated;
grant execute on function public.phonics_genius_teacher_stats_v1(integer) to authenticated,service_role;
