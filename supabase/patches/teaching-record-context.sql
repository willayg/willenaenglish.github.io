-- Read-only schedule context for both teaching interfaces. Existing lesson rows
-- remain the source of truth for plans, completed lessons and homework links.
create or replace function private.willena_teaching_context_v2(p_date date)
returns jsonb
language plpgsql stable security definer
set search_path to ''
as $function$
declare
  payload jsonb;
  day_info jsonb;
  class_days jsonb;
  closed_day boolean;
begin
  -- The existing context validates the date and approved staff identity.
  payload := private.willena_lesson_log_context_v1(p_date);
  select jsonb_build_object('kind', d.kind, 'title', d.title, 'suspend_all', d.suspend_all)
    into day_info from public.willena_day_overrides_v1 d
    where d.day_date = p_date;
  select exists (
    select 1 from public.willena_scheduler_settings_v1 s
    where p_date = any(s.closed_dates)
  ) into closed_day;

  select coalesce(jsonb_object_agg(c.id::text,
    jsonb_build_object('kind', state.kind, 'title', state.title,
      'start_time', case when (payload->>'schedule_access')::boolean then state.start_time else null end,
      'duration_minutes', case when (payload->>'schedule_access')::boolean then state.duration_minutes else null end)),
    '{}'::jsonb)
  into class_days
  from public.classes c
  left join lateral (
    select o.start_time, o.duration_minutes
    from private.willena_one_off_classes_v1 o
    where o.class_id = c.id and o.lesson_date = p_date and o.cancelled_at is null
    order by o.start_time limit 1
  ) once on true
  left join lateral (
    select g.title, g.start_time, g.duration_minutes
    from public.willena_event_groups_v1 g
    where g.day_date = p_date and exists (
      select 1 from unnest(g.class_names) n where lower(n) = lower(c.name)
    ) order by g.start_time limit 1
  ) grp on true
  cross join lateral (
    select
      case
        when once.start_time is not null then 'lesson'
        when grp.title is not null then 'event'
        when day_info->>'kind' is not null and day_info->>'kind' <> 'event'
          then case when day_info->>'kind' = 'holiday' then 'holiday' else 'closed' end
        when closed_day then 'closed'
        when coalesce((day_info->>'suspend_all')::boolean, false) then 'event'
        when private.willena_regular_class_on_v1(p_date, c.name) then 'lesson'
        when exists (select 1 from private.willena_one_off_classes_v1 o
          where o.class_id = c.id and o.lesson_date = p_date and o.cancelled_at is not null)
          then 'cancelled'
        else 'unscheduled'
      end as kind,
      case
        when once.start_time is not null then null
        when grp.title is not null then grp.title
        when day_info->>'title' is not null then day_info->>'title'
        when closed_day then 'Academy closed'
        else null
      end as title,
      coalesce(once.start_time, grp.start_time) as start_time,
      coalesce(once.duration_minutes, grp.duration_minutes) as duration_minutes
  ) state
  where (payload->'classes') @> jsonb_build_array(jsonb_build_object('id', c.id));

  return payload || jsonb_build_object('class_days', class_days,
    'day', coalesce(day_info, case when closed_day then
      jsonb_build_object('kind', 'closed', 'title', 'Academy closed', 'suspend_all', true)
      else null end));
end;
$function$;

create or replace function public.willena_teaching_context_v2(p_date date)
returns jsonb language sql stable
set search_path to ''
as $function$ select private.willena_teaching_context_v2(p_date); $function$;

revoke all on function private.willena_teaching_context_v2(date) from public, anon;
revoke all on function public.willena_teaching_context_v2(date) from public, anon;
grant execute on function private.willena_teaching_context_v2(date) to authenticated;
grant execute on function public.willena_teaching_context_v2(date) to authenticated;
