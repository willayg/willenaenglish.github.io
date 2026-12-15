-- Leave old expired sessions closed; convert at most the session currently active.
select pg_advisory_xact_lock(hashtextextended('willena:classwork-pilot:session',0));
CREATE OR REPLACE FUNCTION classwork_pilot.session_action(p_action text, p_session uuid, p_activities jsonb, p_end_minutes integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  uid uuid := auth.uid();
  subject_hash text;
  allowed_role text;
  active_session classwork_pilot.sessions%rowtype;
  ts timestamptz;
  activity jsonb;
  built jsonb := '[]'::jsonb;
  chosen_app text;
  chosen_unit integer;
  activity_id text;
  app_route text;
  app_title text;
  unit_id text;
  unit_title text;
  content_book constant text := '1a591740-46d2-4375-a22e-fb4b5ec6737d';
  empty_state constant jsonb := '{"eligible":false,"role":null,"active":false,"session":null}'::jsonb;
begin
  if uid is null then
    return empty_state;
  end if;

  -- SHA-256 of the three verified auth subjects. Never consult the wider homework pilot.
  subject_hash := encode(sha256(convert_to(uid::text, 'UTF8')), 'hex');
  if subject_hash = '6433e736a9f9169ee0225f16e322b6baeaf61f5ed55e8225fb1225b13d3cb305'
     and exists(select 1 from public.profiles as p where p.id = uid and p.approved and p.is_owner and p.role in ('admin','teacher')) then
    allowed_role := 'teacher';
  elsif subject_hash in (
    '52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7',
    '1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767'
  ) and exists(select 1 from public.profiles as p where p.id = uid and p.approved and p.role = 'student' and lower(p.class) = 'test') then
    allowed_role := 'student';
  else
    return empty_state;
  end if;

  if p_action is null or p_action not in ('state','start','end') then
    raise exception using errcode='22023', message='Invalid Classwork action';
  end if;
  if p_action <> 'state' and allowed_role <> 'teacher' then
    raise exception using errcode='42501', message='Classwork teacher action not allowed';
  end if;
  if p_action <> 'state' and p_session is null then
    raise exception using errcode='22023', message='Classwork session ID is required';
  end if;
  if p_action <> 'state' then
    -- Per-pilot lock held only for infrequent writes, never for student state reads.
    perform pg_advisory_xact_lock(hashtextextended('willena:classwork-pilot:session',0));
  end if;
  ts := clock_timestamp();

  if p_action = 'end' then
    update classwork_pilot.sessions as s set ended_at=ts
    where s.id=p_session and s.owner_id=uid and s.ended_at is null and s.ends_at>ts;
  elsif p_action = 'start'
    and not exists(select 1 from classwork_pilot.sessions as s where s.id=p_session)
    and not exists(select 1 from classwork_pilot.sessions as s where s.owner_id=uid and s.ended_at is null and s.ends_at>ts) then

    if jsonb_typeof(p_activities) is distinct from 'array' then
      raise exception using errcode='22023', message='Choose one to nine Classwork activities';
    end if;
    if jsonb_array_length(p_activities) not between 1 and 9 then
      raise exception using errcode='22023', message='Choose one to nine Classwork activities';
    end if;

    for activity in select value from jsonb_array_elements(p_activities) loop
      if jsonb_typeof(activity) is distinct from 'object' then
        raise exception using errcode='22023', message='Invalid Classwork activity';
      end if;
      if activity - 'app' - 'unit' <> '{}'::jsonb
        or coalesce(activity->>'app','') not in ('word','sentence','grammar')
        or jsonb_typeof(activity->'unit') is distinct from 'number'
        or coalesce(activity->>'unit','') !~ '^[123]$' then
        raise exception using errcode='22023', message='Choose a supported Classwork app and unit';
      end if;

      chosen_app := activity->>'app';
      chosen_unit := (activity->>'unit')::integer;
      activity_id := chosen_app || '-buzz4-u' || chosen_unit;
      if exists(select 1 from jsonb_array_elements(built) as a where a->>'id'=activity_id) then
        raise exception using errcode='22023', message='Classwork activities cannot repeat';
      end if;

      app_route := case chosen_app when 'word' then 'vocab-study' when 'sentence' then 'sentence-genius' else 'grammar-books' end;
      app_title := case chosen_app when 'word' then 'Word Genius' when 'sentence' then 'Sentence Genius' else 'Grammar Genius' end;
      unit_title := case chosen_unit when 1 then 'Healthy Living' when 2 then 'In the Kitchen' else 'Family Life' end;
      unit_id := case
        when chosen_app = 'grammar' then chosen_unit::text
        when chosen_unit = 1 then '299aae24-2332-4ceb-9925-dad232120117'
        when chosen_unit = 2 then 'ee9c152d-9d30-495e-be7f-e3428b95c8eb'
        else '7a18ad6e-79fb-4b35-a484-e708bcf6dffc'
      end;
      built := built || jsonb_build_array(jsonb_build_object(
        'id',activity_id,
        'app',chosen_app,
        'title',app_title,
        'detail','Oxford Buzz 4 · Unit ' || chosen_unit || ' · ' || unit_title,
        'href','/students/' || app_route || '/?book=' || content_book || '&unit=' || unit_id
      ));
    end loop;

    insert into classwork_pilot.sessions(id,owner_id,started_at,ends_at,activities)
    values(p_session,uid,ts,'infinity'::timestamptz,built);
  end if;

  -- Every pilot session is for the two fixed, verified Test students, not for a roster.
  -- There is one teacher and one active session maximum; ended and expired sessions never read out.
  select s.* into active_session from classwork_pilot.sessions as s
  where s.ended_at is null and s.ends_at>ts and (allowed_role='student' or s.owner_id=uid)
  order by s.ends_at desc limit 1;

  return jsonb_build_object(
    'eligible',true,'role',allowed_role,'active',active_session.id is not null,
    'session',case when active_session.id is null then null::jsonb else jsonb_build_object(
      'id',active_session.id,'started_at',active_session.started_at,
      'ends_at',case when isfinite(active_session.ends_at) then active_session.ends_at else null end,
      'manual_end',not isfinite(active_session.ends_at),'activities',active_session.activities
    ) end
  );
end
$function$;
update classwork_pilot.sessions set ends_at='infinity'::timestamptz where ended_at is null and ends_at>clock_timestamp() and isfinite(ends_at);
