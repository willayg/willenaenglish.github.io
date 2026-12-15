create or replace function private.willena_test_one_off_owner_v1() returns boolean
language sql stable security definer set search_path=''
as $$
 select exists(select 1 from public.profiles p where p.id=(select auth.uid())
  and p.is_owner and p.approved and p.role in ('teacher','admin')
  and encode(sha256(convert_to(p.id::text,'UTF8')),'hex')='6433e736a9f9169ee0225f16e322b6baeaf61f5ed55e8225fb1225b13d3cb305')
$$;
revoke all on function private.willena_test_one_off_owner_v1() from public, anon, authenticated;

CREATE OR REPLACE FUNCTION private.willena_one_off_class_action_v1(p_action text, p_slot uuid, p_date date, p_class_id uuid, p_time time without time zone, p_duration integer, p_teacher_id uuid, p_title text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid:=auth.uid(); v_class_name text; req_from numeric; req_to numeric; found_id uuid; title_text text:=btrim(coalesce(p_title,''));
begin
 if me is null or not public.willena_is_approved_staff() or coalesce(private.willena_staff_level_v1('scheduler'),0)<2 then
  raise exception 'You do not have permission to edit the schedule' using errcode='42501';
 end if;
 if p_action='cancel' then
  if not private.willena_test_one_off_owner_v1() and exists(
   select 1 from private.willena_one_off_classes_v1 o join public.classes c on c.id=o.class_id
   where o.id=p_slot and lower(btrim(c.name))='test') then
   raise exception 'Only Will can remove a Test one-off class' using errcode='42501';
  end if;
  update private.willena_one_off_classes_v1 set cancelled_at=coalesce(cancelled_at,now()) where id=p_slot returning id into found_id;
  if found_id is null then raise exception 'One-off class not found' using errcode='22023'; end if;
  return found_id;
 end if;
 if p_action is distinct from 'add' or p_slot is null or p_date is null or p_date < date '2000-01-01' or p_date > date '2100-01-01'
   or p_time is null or extract(second from p_time)<>0 or p_duration is null or p_duration not between 5 and 360
   or char_length(title_text)>120 then
  raise exception 'Choose a date, start time, class, teacher and duration of 5–360 minutes' using errcode='22023';
 end if;
 req_from:=extract(epoch from p_time); req_to:=req_from+p_duration*60;
 if req_to>86400 then raise exception 'The class cannot run into the next date' using errcode='22023';end if;
 select c.name into v_class_name from public.classes c where c.id=p_class_id and c.status='active'
;
 if lower(btrim(v_class_name))='test' then
  if not private.willena_test_one_off_owner_v1() then
   raise exception 'Only Will can schedule a Test one-off class' using errcode='42501';
  end if;
  if p_teacher_id is distinct from me then
   raise exception 'Test one-off classes must be assigned to your own account' using errcode='22023';
  end if;
 end if;
 if v_class_name is null or (lower(btrim(v_class_name))<>'test' and not exists(select 1 from public.willena_teaching_line_classes_v1 x where lower(x.class_name)=lower(v_class_name))) then
  raise exception 'Choose an active class from the Lesson Log' using errcode='22023';
 end if;
 if not exists(select 1 from public.profiles p where p.id=p_teacher_id and p.approved and lower(p.role) in ('teacher','admin')) then
  raise exception 'Choose an approved teacher' using errcode='22023';
 end if;
 perform pg_advisory_xact_lock(hashtextextended('willena:one-off-class:'||p_date::text,0));
 select id into found_id from private.willena_one_off_classes_v1 o where o.id=p_slot and o.created_by=me and o.lesson_date=p_date and o.class_id=p_class_id and o.start_time=p_time
  and o.duration_minutes=p_duration and o.teacher_id=p_teacher_id and o.title=title_text and o.cancelled_at is null;
 if found_id is not null then return found_id; end if;
 if exists(select 1 from public.willena_teaching_line_classes_v1 x where lower(x.class_name)=lower(v_class_name) and private.willena_regular_class_on_v1(p_date,x.class_name))
  or exists(select 1 from private.willena_one_off_classes_v1 o where o.lesson_date=p_date and o.class_id=p_class_id and o.cancelled_at is null) then
  raise exception 'This class already has a scheduled lesson that day. The existing lesson was not changed.' using errcode='P0001';
 end if;
 if exists(select 1 from public.library_session_schedule_v1 l join public.willena_teaching_line_classes_v1 x using(class_name)
   where private.willena_regular_class_on_v1(p_date,x.class_name)
    and private.willena_line_teacher_v2(x.line_id,p_date)=p_teacher_id
    and req_from<(extract(epoch from l.start_time)+(l.duration_minutes+x.teaching_minutes)*60)
    and req_to>(extract(epoch from l.start_time)+l.duration_minutes*60))
  or exists(select 1 from private.willena_one_off_classes_v1 o where o.lesson_date=p_date and o.teacher_id=p_teacher_id and o.cancelled_at is null
    and req_from<extract(epoch from o.start_time)+o.duration_minutes*60 and req_to>extract(epoch from o.start_time))
  or exists(select 1 from public.willena_makeup_sessions_v1 m where m.session_date=p_date and m.teacher_id=p_teacher_id and m.status<>'cancelled'
    and req_from<extract(epoch from m.start_time)+m.duration_minutes*60 and req_to>extract(epoch from m.start_time))
  or exists(select 1 from public.willena_event_groups_v1 g where g.day_date=p_date and
    (p_teacher_id=any(g.staff_ids) or exists(select 1 from unnest(g.class_names) n where lower(n)=lower(v_class_name)))
    and req_from<extract(epoch from g.start_time)+g.duration_minutes*60 and req_to>extract(epoch from g.start_time)) then
  raise exception 'This overlaps an existing class, special event or booking. Choose a different time or teacher.' using errcode='P0001';
 end if;
 insert into private.willena_one_off_classes_v1(id,class_id,lesson_date,start_time,duration_minutes,teacher_id,title,created_by)
 values(p_slot,p_class_id,p_date,p_time,p_duration,p_teacher_id,title_text,me) returning id into found_id;
 return found_id;
end $function$;

CREATE OR REPLACE FUNCTION private.willena_one_off_classes_between_v1(p_from date, p_to date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or not public.willena_is_approved_staff() or coalesce(private.willena_staff_level_v1('scheduler'),0)<1 then
  raise exception 'Scheduler access denied' using errcode='42501';
 end if;
 if p_from is null or p_to is null or p_from < date '2000-01-01' or p_to > date '2100-01-01' or p_to < p_from or p_to-p_from>62 then
  raise exception 'Choose a valid schedule date range' using errcode='22023';
 end if;
 return coalesce((
  select jsonb_agg(jsonb_build_object('id',o.id,'class_id',o.class_id,'class_name',c.name,
   'lesson_date',o.lesson_date,'start_time',o.start_time,'duration_minutes',o.duration_minutes,
   'teacher_id',o.teacher_id,'title',o.title,'one_off',true) order by o.lesson_date,o.start_time,c.name)
  from private.willena_one_off_classes_v1 o join public.classes c on c.id=o.class_id
  where o.cancelled_at is null and c.status='active' and o.lesson_date between p_from and p_to
   and (lower(btrim(c.name))<>'test' or (select private.willena_test_one_off_owner_v1()))
 ),'[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION private.willena_lesson_log_context_v1(p_date date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare self_id uuid:=auth.uid(); schedule_allowed boolean; one_offs jsonb:='[]'::jsonb; payload jsonb;
begin
 if self_id is null or not public.willena_is_approved_staff() then raise exception 'Approved staff only' using errcode='42501'; end if;
 if p_date is null or p_date < date '2000-01-01' or p_date > date '2100-01-01' then raise exception 'Invalid lesson date' using errcode='22023';end if;
 schedule_allowed:=private.willena_staff_level_v1('scheduler')>=1;
 select jsonb_build_object(
 'self', (select jsonb_build_object('id',p.id,'name',coalesce(nullif(p.name,''),p.username,'Teacher')) from public.profiles p where p.id=self_id),
 'classes',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'display_name',c.display_name,'line',l.label,'books',coalesce((select jsonb_agg(jsonb_build_object('id',b.id,'title',b.book_title,'subject',b.subject) order by b.book_title) from public.class_book_assignments b where b.class_id=c.id and b.status='active'),'[]'::jsonb)) order by l.position,c.sort_order,c.name) from public.classes c join public.willena_teaching_line_classes_v1 lc on lower(lc.class_name)=lower(c.name) join public.willena_teaching_lines_v1 l on l.id=lc.line_id where c.status='active'),'[]'::jsonb),
 'staff',case when schedule_allowed then coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(nullif(p.name,''),p.username,'Teacher')) order by p.name) from public.profiles p where p.approved and lower(p.role) in ('teacher','admin')),'[]'::jsonb) else '[]'::jsonb end,
 'schedule_access',schedule_allowed,
 'rotation_confirmed',case when schedule_allowed then (select rotation_confirmed from public.willena_scheduler_settings_v1 where id=1) else false end,
 'day',case when schedule_allowed then (select jsonb_build_object('title',d.title,'kind',d.kind,'suspend_all',d.suspend_all) from public.willena_day_overrides_v1 d where d.day_date=p_date) else null end,
 'schedule',case when schedule_allowed then coalesce((select jsonb_agg(jsonb_build_object('class_name',l.class_name,'teacher_id',private.willena_line_teacher_v2(c.line_id,p_date),'start_time',l.start_time+make_interval(mins=>l.duration_minutes),'duration_minutes',c.teaching_minutes) order by l.start_time,l.class_name) from public.library_session_schedule_v1 l join public.willena_teaching_line_classes_v1 c using(class_name) where private.willena_regular_class_on_v1(p_date,l.class_name)),'[]'::jsonb) else '[]'::jsonb end
 ) into payload;
 if schedule_allowed then one_offs:=private.willena_one_off_classes_between_v1(p_date,p_date); end if;
 if schedule_allowed and private.willena_test_one_off_owner_v1() then
  payload:=jsonb_set(payload,'{classes}',(payload->'classes')||coalesce((select jsonb_agg(
   jsonb_build_object('id',c.id,'name',c.name,'display_name',c.display_name,'line','Test',
   'books',coalesce((select jsonb_agg(jsonb_build_object('id',b.id,'title',b.book_title,'subject',b.subject) order by b.book_title)
     from public.class_book_assignments b where b.class_id=c.id and b.status='active'),'[]'::jsonb))
   order by c.sort_order,c.name) from public.classes c
   where c.status='active' and lower(btrim(c.name))='test'
    and not exists(select 1 from public.willena_teaching_line_classes_v1 lc where lower(lc.class_name)=lower(c.name))),'[]'::jsonb));
  payload:=payload||jsonb_build_object('can_schedule_test_one_off',true);
 end if;
 return jsonb_set(payload,'{schedule}',(payload->'schedule')||one_offs)||
 jsonb_build_object('schedule_edit',schedule_allowed and private.willena_staff_level_v1('scheduler')>=2);
end $function$;
