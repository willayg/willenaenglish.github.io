-- Requires the private active Word Genius bank import recorded in Supabase migration history.
-- Keep supported-unit filtering identical in the picker, authorization and the unlock sequence.
create or replace view private.tunnel_campaign_units_v1 as
select u.book_id,u.unit_id,u.unit_number
from public.jelly_energy_catalog_units u
join private.tunnel_quiz_catalog_v1 w on w.book_id=u.book_id and w.unit_id=u.unit_id
group by u.book_id,u.unit_id,u.unit_number
having count(distinct lower(btrim(w.en))) filter(where btrim(w.ko)<>'' and lower(btrim(w.en)) ~ '^[a-z]+([ -][a-z]+)*$' and length(btrim(w.en))<=80)>=3
   and count(distinct lower(btrim(w.ko))) filter(where btrim(w.en)<>'' and btrim(w.ko)<>'')>=3;
revoke all on private.tunnel_campaign_units_v1 from public, anon, authenticated;

CREATE OR REPLACE FUNCTION private.tunnel_quiz_access_v1(p_book uuid, p_unit uuid)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare label text;
begin
 select 'Tunnels · '||coalesce(nullif(a.book_title,''),'Textbook')||' · Unit '||u.unit_number into label
 from public.profiles p
 join public.classes c on (lower(btrim(c.name))=lower(btrim(p.class)) or lower(btrim(c.display_name))=lower(btrim(p.class)))
 join public.class_book_assignments a on a.class_id=c.id and a.book_id=p_book
 join private.tunnel_campaign_units_v1 u on u.book_id=a.book_id and u.unit_id=p_unit
 where p.id=auth.uid() and p.approved is true and p.role='student'  and c.status='active' and coalesce(a.status,'active')='active'
 limit 1;
 if label is null then raise exception 'Tunnels rewards are not available for this account or unit' using errcode='42501'; end if;
 return label;
end $function$;

CREATE OR REPLACE FUNCTION private.combined_tunnel_progress_v1(p_book uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); epoch timestamptz; q jsonb; s jsonb; qs jsonb; ss jsonb;
begin
 if uid is null then raise exception 'Sign in first' using errcode='42501'; end if;
 if not exists(select 1 from private.tunnel_campaign_units_v1 u where u.book_id=p_book) then raise exception 'Book unavailable'; end if;
 perform private.tunnel_quiz_access_v1(p_book,(select unit_id from private.tunnel_campaign_units_v1 where book_id=p_book order by unit_number limit 1));
 select started_at into epoch from private.tunnel_campaign_epoch_v1;
 select coalesce(jsonb_object_agg(unit_id,best),'{}'),coalesce(jsonb_object_agg(unit_id,stars),'{}') into q,qs from (select unit_id,min((result->>'falls')::int) best,max((result->>'stars')::int) stars from private.tunnel_quiz_runs_v1 where student_id=uid and book_id=p_book and escaped and started_at>=epoch group by unit_id) x;
 select coalesce(jsonb_object_agg(unit_id,best),'{}'),coalesce(jsonb_object_agg(unit_id,stars),'{}') into s,ss from (select unit_id,min((result->>'falls')::int) best,max((result->>'stars')::int) stars from private.spelling_runs_v1 where student_id=uid and book_id=p_book and cleared and started_at>=epoch group by unit_id) x;
 return jsonb_build_object('quiz',q,'spelling',s,'quiz_stars',qs,'spelling_stars',ss);
end $function$;

CREATE OR REPLACE FUNCTION private.check_combined_tunnel_unlock_v1(p_book uuid, p_unit uuid, p_spell boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare progress jsonb; n int;
begin
 perform private.tunnel_quiz_access_v1(p_book,p_unit);
 progress:=private.combined_tunnel_progress_v1(p_book);
 select unit_number into n from private.tunnel_campaign_units_v1 where book_id=p_book and unit_id=p_unit;
 if exists(select 1 from private.tunnel_campaign_units_v1 u where u.book_id=p_book and u.unit_number<n and (not ((progress->'quiz') ? u.unit_id::text) or not ((progress->'spelling') ? u.unit_id::text))) or (p_spell and not ((progress->'quiz') ? p_unit::text)) then raise exception 'Complete the previous campaign stage first' using errcode='42501'; end if;
end $function$;

CREATE OR REPLACE FUNCTION private.spelling_progress_v1(p_book uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); out jsonb;
begin
 if uid is null then raise exception 'Sign in first' using errcode='42501'; end if;
 perform private.tunnel_quiz_access_v1(p_book,(select u.unit_id from private.tunnel_campaign_units_v1 u where u.book_id=p_book order by u.unit_number,u.unit_id limit 1));
 select coalesce(jsonb_object_agg(unit_id,best),'{}'::jsonb) into out from (select unit_id,min((result->>'falls')::int) best from private.spelling_runs_v1 where student_id=uid and book_id=p_book and cleared group by unit_id) s;
 return out;
end $function$;

CREATE OR REPLACE FUNCTION private.bunny_fox_bootstrap_v1(p_book uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); assigned jsonb; books jsonb; selected uuid; levels jsonb; v_role text; v_class text; v_name text; tunnel_books jsonb;
begin
 select p.role,p.class,p.name into v_role,v_class,v_name from public.profiles p where p.id=uid and p.approved is true;
 if uid is null or v_role is null or v_role not in ('student','teacher','admin') then
  return jsonb_build_object('success',false,'code','not_allowed');
 end if;
 if v_role in ('teacher','admin') then
  selected:='8e949813-fa91-4adc-a709-905efc980d8b'::uuid;
  books:=jsonb_build_array(jsonb_build_object('id',selected,'title','Oxford Buzz 6'));
  levels:=private.bunny_fox_campaign_v1(selected)->'levels';
  return jsonb_build_object('success',true,'user_id',uid,'books',books,'book_id',selected,'levels',levels,'staff',true);
 end if;
 if nullif(trim(v_class),'') is null then return jsonb_build_object('success',true,'user_id',uid,'books','[]'::jsonb,'levels','[]'::jsonb); end if;
 assigned:=public.get_study_assignment_for_class(v_class);
 select coalesce(jsonb_agg(jsonb_build_object('id',book_id,'title',title) order by ord),'[]'::jsonb)
 into books from (
  select distinct on (a.item->>'book_id') (a.item->>'book_id')::uuid book_id,coalesce(nullif(a.item->>'book_title',''),'Textbook') title,a.ord
  from jsonb_array_elements(coalesce(assigned->'assignments','[]'::jsonb)) with ordinality a(item,ord)
  where nullif(a.item->>'book_id','') is not null
  and exists(select 1 from public.jelly_energy_catalog_units u where u.book_id=(a.item->>'book_id')::uuid and cardinality(u.sentence_ids)>0)
  order by a.item->>'book_id',a.ord
 ) b;
 select coalesce(jsonb_agg(jsonb_build_object('id',b.book_id,'title',b.title,'unit_ids',b.unit_ids) order by b.title),'[]'::jsonb) into tunnel_books
 from (
  select a.book_id,coalesce(max(nullif(a.book_title,'')),'Textbook') title,array_agg(distinct u.unit_id) unit_ids
  from public.classes c
  join public.class_book_assignments a on a.class_id=c.id and coalesce(a.status,'active')='active'
  join private.tunnel_campaign_units_v1 u on u.book_id=a.book_id
  where c.status='active' and (lower(btrim(c.name))=lower(btrim(v_class)) or lower(btrim(c.display_name))=lower(btrim(v_class)))
  group by a.book_id
 ) b;
 if jsonb_array_length(books)=0 then return jsonb_build_object('success',true,'user_id',uid,'books',books,'tunnel_books',tunnel_books,'levels','[]'::jsonb); end if;
 if p_book is not null and exists(select 1 from jsonb_array_elements(books) b where b->>'id'=p_book::text) then selected:=p_book;
 else selected:=(books->0->>'id')::uuid; end if;
 levels:=private.bunny_fox_campaign_v1(selected)->'levels';
 return jsonb_build_object('success',true,'user_id',uid,'books',books,'book_id',selected,'levels',levels,'tunnel_books',tunnel_books,
   'tunnel_art_preview',lower(btrim(v_class))='test' and lower(btrim(v_name))='b');
end $function$;
