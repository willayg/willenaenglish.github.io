-- Event days skip the rotation only. Dismissal checkmarks stay on the device.
create table private.library_lineup_deferrals_v1 (
  event_date date not null,
  slot_minute integer not null check (slot_minute between 0 and 1439),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key(event_date,slot_minute)
);
alter table private.library_lineup_deferrals_v1 enable row level security;
revoke all on private.library_lineup_deferrals_v1 from public, anon, authenticated;
create function private.library_lineup_events_v1(p_action text, p_date date, p_slot integer)
returns jsonb language plpgsql security definer set search_path='' as $f$
declare
  access_level integer := private.willena_staff_level_v1('library');
  today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if auth.uid() is null or coalesce(access_level,0)<1 then
    raise exception 'Library access required' using errcode='42501';
  end if;
  if p_action in ('defer','restore') then
    if access_level<2 then raise exception 'Library edit access required' using errcode='42501'; end if;
    if p_date is null or p_date<today or p_date>today+365 or (p_slot is not null and p_slot not between 0 and 1439) then
      raise exception 'Invalid event date or time' using errcode='22023';
    end if;
    perform pg_advisory_xact_lock(618239,p_date-date '2000-01-01');
    if p_action='defer' then
      if not exists(select from public.library_session_schedule_v1 s where extract(isodow from p_date)::int=any(s.weekdays) and
          (p_slot is null or floor(extract(epoch from s.start_time)/60)::int=p_slot)) then
        raise exception 'No scheduled session' using errcode='22023';
      end if;
      insert into private.library_lineup_deferrals_v1(event_date,slot_minute)
      select distinct p_date,floor(extract(epoch from s.start_time)/60)::int from public.library_session_schedule_v1 s
      where extract(isodow from p_date)::int=any(s.weekdays)
        and (p_slot is null or floor(extract(epoch from s.start_time)/60)::int=p_slot)
      on conflict do nothing;
    else
      delete from private.library_lineup_deferrals_v1 e where e.event_date=p_date and (p_slot is null or e.slot_minute=p_slot);
    end if;
  elsif p_action is distinct from 'list' then
    raise exception 'Unknown lineup action' using errcode='22023';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('date',event_date,'slot',slot_minute) order by event_date,slot_minute),'[]'::jsonb)
          from private.library_lineup_deferrals_v1);
end
$f$;
create function public.library_lineup_events_v1(p_action text default 'list', p_date date default null, p_slot integer default null)
returns jsonb language sql security invoker set search_path='' as $f$
  select private.library_lineup_events_v1(p_action,p_date,p_slot)
$f$;
revoke execute on function private.library_lineup_events_v1(text,date,integer),public.library_lineup_events_v1(text,date,integer) from public,anon;
grant execute on function private.library_lineup_events_v1(text,date,integer),public.library_lineup_events_v1(text,date,integer) to authenticated;
