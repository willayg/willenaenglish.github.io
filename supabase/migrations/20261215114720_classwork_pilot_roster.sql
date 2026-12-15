create or replace function public.classwork_pilot_roster_v1(p_session uuid default null) returns jsonb
language plpgsql stable security definer set search_path = pg_catalog
as $$
declare
  uid uuid := auth.uid();
  s classwork_pilot.sessions%rowtype;
  students jsonb;
begin
  if uid is null
    or encode(sha256(convert_to(uid::text,'UTF8')),'hex') <> '6433e736a9f9169ee0225f16e322b6baeaf61f5ed55e8225fb1225b13d3cb305'
    or not exists (select 1 from public.profiles p where p.id=uid and p.approved and p.is_owner and p.role in ('admin','teacher')) then
    raise exception using errcode='42501',message='Classwork teacher access required';
  end if;
  if p_session is not null then
    select * into s from classwork_pilot.sessions where id=p_session and owner_id=uid;
    if not found then raise exception using errcode='22023',message='Classwork session unavailable';end if;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',p.id,'name',coalesce(nullif(btrim(p.english_name),''),nullif(btrim(p.name),''),'Student'),
    'activities',coalesce(a.items,'[]'::jsonb)
  ) order by p.name,p.id),'[]'::jsonb) into students
  from homework_pilot.access h join public.profiles p on p.id=h.user_id
  left join lateral (
    select jsonb_agg(jsonb_build_object('id',ha.id,'app',ha.app,'title',e.item->>'title','detail',ha.title,
      'progress',jsonb_build_object('done',coalesce(pr.data->'done','0'::jsonb),'total',coalesce(pr.data->'total','0'::jsonb)))
      order by e.ordinality) as items
    from jsonb_array_elements(s.activities) with ordinality e(item,ordinality)
    join homework_pilot.activities ha on ha.package_id=s.homework_package_id and ha.id::text=e.item->>'id'
    join homework_pilot.recipients r on r.package_id=ha.package_id and r.student_id=p.id
    cross join lateral (select classwork_pilot.activity_progress(ha.id,p.id,ha.app) as data offset 0) pr
  ) a on true
  where h.kind='student' and p.approved and p.role='student' and lower(p.class)='test'
  and encode(sha256(convert_to(p.id::text,'UTF8')),'hex') in (
    '52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7',
    '1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767');
  return jsonb_build_object('students',students);
end;
$$;
revoke all on function public.classwork_pilot_roster_v1(uuid) from public, anon, authenticated;
grant execute on function public.classwork_pilot_roster_v1(uuid) to authenticated;
