-- Agents are an application-level role, never a PostgreSQL administrator.
CREATE OR REPLACE FUNCTION private.current_user_is_willena_agent() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='agents') $$;
REVOKE ALL ON FUNCTION private.current_user_is_willena_agent() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.current_user_is_willena_agent() TO authenticated, service_role;
CREATE POLICY agents_protect_admin_profiles ON public.profiles AS RESTRICTIVE FOR SELECT TO authenticated USING (NOT (SELECT private.current_user_is_willena_agent()) OR (NOT is_owner AND role NOT IN ('admin','owner')));
ALTER TABLE public.willena_staff_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY agents_no_private_calendar ON public.willena_staff_events AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT private.current_user_is_willena_agent())) WITH CHECK (NOT (SELECT private.current_user_is_willena_agent()));
ALTER TABLE public.willena_push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY agents_no_private_calendar ON public.willena_push_subscriptions AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT private.current_user_is_willena_agent())) WITH CHECK (NOT (SELECT private.current_user_is_willena_agent()));
ALTER TABLE public.staff_calendar_google_connection ENABLE ROW LEVEL SECURITY;
CREATE POLICY agents_no_private_calendar ON public.staff_calendar_google_connection AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT private.current_user_is_willena_agent())) WITH CHECK (NOT (SELECT private.current_user_is_willena_agent()));
ALTER TABLE public.willena_calendar_reminder_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY agents_no_private_calendar ON public.willena_calendar_reminder_jobs AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT private.current_user_is_willena_agent())) WITH CHECK (NOT (SELECT private.current_user_is_willena_agent()));
CREATE OR REPLACE FUNCTION private.guard_agent_profile_mutation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN IF private.current_user_is_willena_agent() THEN IF TG_OP='DELETE' THEN IF OLD.role<>'student' OR OLD.is_owner THEN RAISE EXCEPTION 'Staff accounts are protected' USING ERRCODE='42501'; END IF; RETURN OLD; ELSIF TG_OP='INSERT' THEN IF NEW.role<>'student' OR NEW.is_owner THEN RAISE EXCEPTION 'Staff accounts are protected' USING ERRCODE='42501'; END IF; ELSE IF OLD.role<>'student' OR NEW.role<>'student' OR OLD.is_owner OR NEW.is_owner THEN RAISE EXCEPTION 'Staff accounts are protected' USING ERRCODE='42501'; END IF; END IF; END IF; IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF; END $$;
CREATE TRIGGER agents_guard_profile_mutation BEFORE INSERT OR UPDATE OR DELETE ON public.profiles FOR EACH ROW EXECUTE FUNCTION private.guard_agent_profile_mutation();
CREATE OR REPLACE FUNCTION public.is_teacher_or_admin(uid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'auth'
AS $function$
  select exists (
    select 1 from public.profiles p
    where p.id = uid and (lower(p.role) in ('teacher','admin') OR (p.role='agents' AND p.approved IS TRUE))
  );
$function$
;
CREATE OR REPLACE FUNCTION classwork_pilot.real_teacher_class(who uuid, cid uuid, require_enabled boolean DEFAULT true)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 SELECT EXISTS(SELECT 1 FROM homework_pilot.class_rollout r JOIN public.classes c ON c.id=r.class_id JOIN public.profiles p ON p.id=who JOIN homework_pilot.access a ON a.user_id=p.id
 WHERE r.class_id=cid AND c.status='active' AND p.approved AND (not require_enabled OR (r.enabled AND r.classwork_enabled))
 AND ((a.kind='owner' AND p.role='admin' AND p.is_owner AND r.owner_id=who)
 OR (a.kind='teacher' AND p.role in ('teacher','agents') AND EXISTS(SELECT 1 FROM homework_pilot.teacher_class_access g WHERE g.teacher_id=who AND g.class_id=cid))))
$function$
;
CREATE OR REPLACE FUNCTION public.gf_hw_is_teacher()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$select exists(select 1 from public.profiles p where p.id=auth.uid() and (p.role in ('admin','teacher') and coalesce(p.approved,true) or p.role='agents' and p.approved is true))$function$
;
CREATE OR REPLACE FUNCTION private.current_user_is_willena_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and lower(p.role) in ('teacher','admin','agents') and p.approved is true) $function$
;
CREATE OR REPLACE FUNCTION private.willena_staff_permissions_matrix_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if not exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.approved and p.is_owner and p.role='admin') then raise exception 'Owner access required' using errcode='42501'; end if;
 return jsonb_build_object(
 'features',(select jsonb_agg(jsonb_build_object('key',feature,'label',label,'teacher_default',teacher_default,'admin_default',admin_default) order by feature) from private.willena_staff_permission_registry_v1),
 'staff',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'role',p.role,'is_owner',p.is_owner,'levels',(select jsonb_object_agg(r.feature,case when p.is_owner then 2 when p.role='agents' and r.feature in ('staff_management','staff_calendar') then 0 else coalesce(o.level,case when p.role in ('admin','agents') then r.admin_default else r.teacher_default end) end) from private.willena_staff_permission_registry_v1 r left join private.willena_staff_permission_overrides_v1 o on o.profile_id=p.id and o.feature=r.feature)) order by p.is_owner desc,p.name),'[]'::jsonb) from public.profiles p where p.approved and p.role in ('admin','teacher','agents'))
 );
end $function$
;
CREATE OR REPLACE FUNCTION public.willena_is_approved_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.approved is true
      and lower(p.role) in ('teacher','admin','agents')
  );
$function$
;
CREATE OR REPLACE FUNCTION private.willena_staff_level_v1(p_feature text)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select coalesce((select case when p.is_owner then 2 when p.role='agents' and r.feature in ('staff_management','staff_calendar') then 0 else coalesce(o.level,case when p.role in ('admin','agents') then r.admin_default else r.teacher_default end) end
 from public.profiles p cross join private.willena_staff_permission_registry_v1 r
 left join private.willena_staff_permission_overrides_v1 o on o.profile_id=p.id and o.feature=r.feature
 where p.id=(select auth.uid()) and p.approved and p.role in ('admin','teacher','agents') and r.feature=p_feature),0)::int;
$function$
;
CREATE OR REPLACE FUNCTION private.willena_staff_permission_set_v1(p_profile uuid, p_feature text, p_level integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if not exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.approved and p.is_owner and p.role='admin') then raise exception 'Owner access required' using errcode='42501'; end if;
 if not exists(select 1 from public.profiles p where p.id=p_profile and p.role in ('admin','teacher','agents') and p.approved and not p.is_owner) then raise exception 'Target is not an editable staff account' using errcode='42501'; end if;
 if not exists(select 1 from private.willena_staff_permission_registry_v1 where feature=p_feature) or p_level is null or p_level not between 0 and 2 then raise exception 'Invalid permission'; end if;
 if p_feature in ('staff_management','staff_calendar') and p_level>0 and exists(select 1 from public.profiles where id=p_profile and role='agents') then raise exception 'Protected staff data is not available to agents' using errcode='42501'; end if;
 if p_feature='staff_management' and p_level>0 and not exists(select 1 from public.profiles where id=p_profile and role='admin') then raise exception 'Staff management requires an admin account'; end if;
 insert into private.willena_staff_permission_overrides_v1(profile_id,feature,level,updated_by) values(p_profile,p_feature,p_level,(select auth.uid()))
 on conflict(profile_id,feature) do update set level=excluded.level,updated_by=excluded.updated_by,updated_at=now();
end $function$
;
CREATE OR REPLACE FUNCTION public.willena_calendar_staff_recipients()
 RETURNS TABLE(id uuid, display_name text, is_self boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select p.id, coalesce(nullif(trim(p.name),''),nullif(trim(p.username),''),'Staff member')::text, p.id=auth.uid()
 from public.profiles p
 where auth.uid() is not null and (public.willena_is_approved_staff() AND NOT private.current_user_is_willena_agent())
 and p.approved is true and lower(p.role) in ('teacher','admin')
 order by (p.id=auth.uid()) desc, coalesce(nullif(trim(p.name),''),nullif(trim(p.username),''),'Staff member');
$function$
;
CREATE OR REPLACE FUNCTION public.willena_claim_calendar_push(p_event_id uuid)
 RETURNS TABLE(endpoint text, p256dh text, auth_secret text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_event record;
begin
 if auth.uid() is null or (public.willena_is_approved_staff() AND NOT private.current_user_is_willena_agent()) is distinct from true then
  raise exception 'Approved staff required' using errcode='42501';
 end if;
 select e.id,e.updated_at,e.notification_claimed_at,e.created_by,e.notify_recipient_ids into v_event
 from public.willena_staff_events e where e.id=p_event_id for update;
 if not found then return; end if;
 if v_event.created_by is distinct from auth.uid() then
  raise exception 'Only event creator may send its notification' using errcode='42501';
 end if;
 if v_event.notification_claimed_at is not null and v_event.notification_claimed_at >= v_event.updated_at then return; end if;
 update public.willena_staff_events set notification_claimed_at=now() where id=p_event_id;
 return query select s.endpoint,s.p256dh,s.auth_secret from public.willena_push_subscriptions s
 join public.profiles p on p.id=s.user_id and p.approved is true and lower(p.role) in ('teacher','admin')
 where v_event.notify_recipient_ids is null or s.user_id=any(v_event.notify_recipient_ids)
 order by s.updated_at desc limit 300;
end; $function$
;
CREATE OR REPLACE FUNCTION public.willena_google_calendar_connection_get()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare x record;
begin
 if not (public.willena_is_approved_staff() AND NOT private.current_user_is_willena_agent()) then raise exception 'Staff access required' using errcode='42501'; end if;
 select calendar_id,refresh_cipher,refresh_iv into x from public.staff_calendar_google_connection where id=1;
 if not found then return null; end if;
 return jsonb_build_object('calendar_id',x.calendar_id,'refresh_cipher',x.refresh_cipher,'refresh_iv',x.refresh_iv);
end; $function$
;
CREATE OR REPLACE FUNCTION public.willena_push_register(p_endpoint text, p_p256dh text, p_auth_secret text, p_device_label text DEFAULT ''::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or not (public.willena_is_approved_staff() AND NOT private.current_user_is_willena_agent()) then
  raise exception 'Approved staff access required' using errcode='42501';
 end if;
 if length(coalesce(p_endpoint,'')) not between 20 and 1500
   or left(p_endpoint,8)<>'https://'
   or length(coalesce(p_p256dh,'')) not between 80 and 160
   or length(coalesce(p_auth_secret,'')) not between 16 and 60
   or length(coalesce(p_device_label,''))>180 then
  raise exception 'Invalid push subscription';
 end if;
 insert into public.willena_push_subscriptions(endpoint,user_id,p256dh,auth_secret,device_label,updated_at)
 values(p_endpoint,auth.uid(),p_p256dh,p_auth_secret,coalesce(p_device_label,''),now())
 on conflict(endpoint) do update set
  user_id=excluded.user_id,p256dh=excluded.p256dh,auth_secret=excluded.auth_secret,
  device_label=excluded.device_label,updated_at=now();
 return true;
end; $function$
;
DO $migration$ DECLARE x record; d text; BEGIN
FOR x IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND (p.proname LIKE 'teacher_curriculum_%' OR p.proname LIKE 'teacher_%homework%progress%' OR p.proname LIKE 'teacher_%vocab%' OR p.proname LIKE 'teacher_free_talking_%' OR p.proname LIKE 'writing_genius_teacher_%' OR p.proname LIKE 'test_prep_teacher_%' OR p.proname LIKE 'sg_homework_%' OR p.proname LIKE 'sg_teacher_%' OR p.proname IN ('get_sentence_genius_teacher_classes','teacher_class_student_roster_v1','teacher_homework_detail_v1','teacher_homework_staff_names_v1','teacher_assigned_books_for_class_v1','teacher_student_curriculum_supplement_v1','teacher_word_genius_unit_progress_v1','teacher_creative_writing_progress_v1','genius_teacher_snapshot_read_v1','test_prep_assignment_results_v1','test_prep_group_matrix_v1','test_prep_plan_stats_v1','writing_genius_draft_assessment_v1','teacher_jelly_claim_counts_v1','teacher_unit_jelly_get_v1','teacher_unit_jelly_set_v1','jelly_energy_evidence_v1','jelly_energy_scope_v1','jelly_energy_redeem_v1')) LOOP
d:=pg_get_functiondef(x.oid);
d:=replace(replace(replace(replace(d, '(''teacher'',''admin'')','(''teacher'',''admin'',''agents'')'),'(''admin'',''teacher'')','(''admin'',''teacher'',''agents'')'),'(''teacher'', ''admin'')','(''teacher'', ''admin'', ''agents'')'),'(''admin'', ''teacher'')','(''admin'', ''teacher'', ''agents'')');
IF d<>pg_get_functiondef(x.oid) THEN EXECUTE d;
END IF;
END LOOP;
FOR x IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE (n.nspname='public' AND p.proname IN ('homework_pilot_v1','link_pilot_homework_lesson_v1')) OR (n.nspname='classwork_pilot' AND p.proname='assignment_action') LOOP
d:=replace(pg_get_functiondef(x.oid),'p.role=''teacher''','p.role in (''teacher'',''agents'')'); IF d<>pg_get_functiondef(x.oid) THEN EXECUTE d; END IF;
END LOOP;
END $migration$;
-- Only extend existing operational staff policies; do not extend general admin policies.
DO $migration$ DECLARE x record; q text; w text; d text; BEGIN
FOR x IN SELECT * FROM pg_policies WHERE schemaname='public' AND tablename IN ('class_visibility','free_talking_conversation_progress','free_talking_daily_sessions','free_talking_hybrid_transcripts','grammar_book_homework_completions','homework_assignments','journal_entries','journal_sentences','journal_speech_attempts','report_card_student_comments','sentence_genius_homework','sentence_genius_homework_answers','special_class_applications','special_class_programs','student_daily_stats','student_response_time_snapshots','talk_progress','talk_sessions','teacher_homework_completion_reviews','teacher_homework_notification_tests','teacher_homework_personal_reviews','test_prep_grammar_target_rules','test_prep_question_state','test_prep_tasks','user_daily_plays','writing_genius_entries') LOOP
q:=replace(replace(x.qual,'ARRAY[''teacher''::text, ''admin''::text','ARRAY[''teacher''::text, ''admin''::text, ''agents''::text'),'ARRAY[''admin''::text, ''teacher''::text','ARRAY[''admin''::text, ''teacher''::text, ''agents''::text');
w:=replace(replace(x.with_check,'ARRAY[''teacher''::text, ''admin''::text','ARRAY[''teacher''::text, ''admin''::text, ''agents''::text'),'ARRAY[''admin''::text, ''teacher''::text','ARRAY[''admin''::text, ''teacher''::text, ''agents''::text');
IF q IS DISTINCT FROM x.qual OR w IS DISTINCT FROM x.with_check THEN
d:=format('ALTER POLICY %I ON %I.%I',x.policyname,x.schemaname,x.tablename);
IF q IS NOT NULL THEN d:=d||' USING ('||q||')'; END IF;
IF w IS NOT NULL THEN d:=d||' WITH CHECK ('||w||')'; END IF;
EXECUTE d;
IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname=x.schemaname AND tablename=x.tablename AND policyname='agents_require_approval') THEN EXECUTE format('CREATE POLICY agents_require_approval ON %I.%I AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT private.current_user_is_willena_agent()) OR (SELECT private.current_user_is_willena_staff())) WITH CHECK (NOT (SELECT private.current_user_is_willena_agent()) OR (SELECT private.current_user_is_willena_staff()))',x.schemaname,x.tablename); END IF;
END IF;
END LOOP;
END $migration$;
-- Keep real-class delegation separate from owner/test-account impersonation.
DO $$ BEGIN
IF (SELECT count(*) FROM public.profiles WHERE lower(username) IN ('gpt','muse') AND role='teacher' AND approved IS TRUE AND NOT is_owner)<>2 THEN RAISE EXCEPTION 'Expected exactly two approved agent accounts'; END IF;
END $$;
INSERT INTO homework_pilot.access(user_id,kind) SELECT id,'teacher' FROM public.profiles WHERE lower(username) IN ('gpt','muse') AND role='teacher' AND approved IS TRUE AND NOT is_owner ON CONFLICT DO NOTHING;
INSERT INTO homework_pilot.teacher_class_access(teacher_id,class_id) SELECT p.id,r.class_id FROM public.profiles p CROSS JOIN homework_pilot.class_rollout r JOIN public.classes c ON c.id=r.class_id WHERE lower(p.username) IN ('gpt','muse') AND p.role='teacher' AND p.approved IS TRUE AND NOT p.is_owner AND c.status='active' ON CONFLICT DO NOTHING;
UPDATE public.profiles SET role='agents' WHERE lower(username) IN ('gpt','muse') AND role='teacher' AND approved IS TRUE AND NOT is_owner;
