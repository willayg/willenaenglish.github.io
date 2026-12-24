-- Seasonal practice is isolated from textbook mastery and normal game assignments.
create table if not exists private.bunny_fox_christmas_clears_v1 (
 student_id uuid not null references public.profiles(id) on delete cascade,
 level text not null check(level in ('worlds','tunnels','spelling')),
 session_id text not null unique,
 points integer not null check(points in (16,20,24)),
 stars integer not null check(stars=5),
 cleared_at timestamptz not null default now(),
 primary key(student_id,level)
);
alter table private.bunny_fox_christmas_clears_v1 enable row level security;
revoke all on private.bunny_fox_christmas_clears_v1 from public,anon,authenticated;

create or replace function private.bunny_fox_christmas_v1(p_action text,p_level text,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare
 u uuid:=auth.uid(); expected text[]; claimed text[]; qty integer; pts integer:=0; st integer:=0; energy integer:=0;
 session_key text; done text[]; points_total int; stars_total int; already boolean:=false;
begin
 if u is null then raise exception 'Sign in first' using errcode='42501'; end if;
 if not exists(select 1 from public.profiles where id=u and role='student' and approved is true) then
  return jsonb_build_object('success',true,'eligible',false,'cleared','[]'::jsonb,'points',0,'stars',0,'jelly',0,'total_points',0,'total_stars',0);
 end if;
 if p_action not in ('status','claim') or p_action is null then raise exception 'Invalid action'; end if;
 if p_action='claim' then
  case p_level
   when 'worlds' then
    expected:=array['we decorated the christmas tree.','santa put presents under the tree.','the reindeer are flying over the snow.','let''s build a snowman together!','i hope you have a merry christmas!']; pts:=20;
   when 'tunnels' then expected:=array['sleigh','reindeer','stocking','wreath','carol','chimney','wrap a present','snowflake']; pts:=16;
   when 'spelling' then expected:=array['star','gift','bell','angel','santa','snowman','candle','christmas']; pts:=24;
   else raise exception 'Invalid Christmas level';
  end case;
  qty:=cardinality(expected);
  if jsonb_typeof(p_answers) is distinct from 'array' or octet_length(p_answers::text)>4096 or jsonb_array_length(p_answers)<>qty then raise exception 'Complete every question first'; end if;
  if exists(select 1 from jsonb_array_elements(p_answers) x where jsonb_typeof(x) is distinct from 'string') then raise exception 'Invalid answer'; end if;
  select array_agg(lower(btrim(regexp_replace(x,'\s+',' ','g'))) order by lower(btrim(regexp_replace(x,'\s+',' ','g')))) into claimed from jsonb_array_elements_text(p_answers) x;
  select array_agg(x order by x) into expected from unnest(expected) x;
  if claimed is distinct from expected then raise exception 'Answers do not match the Christmas level'; end if;
  perform pg_advisory_xact_lock(hashtextextended('bunny-fox-christmas-2026:'||u::text,0));
  if exists(select 1 from private.bunny_fox_christmas_clears_v1 where student_id=u and level=p_level) then
   pts:=0;already:=true;
  else
   st:=5;
   session_key:='bunny-fox-christmas-2026:'||gen_random_uuid()::text;
   insert into private.bunny_fox_christmas_clears_v1(student_id,level,session_id,points,stars) values(u,p_level,session_key,pts,st);
   insert into public.progress_sessions(session_id,user_id,mode,list_name,list_size,started_at,ended_at,summary)
     values(session_key,u,'bunny_fox_christmas','Worlds Beyond · Christmas 2026 · '||p_level,qty,now(),now(),
     jsonb_build_object('completed',true,'source','bunny_fox_christmas','level',p_level,'season','2026','stars',st,'accuracy',1,'score',qty,'total',qty,'points_earned',pts,'session_source','student','server_calculated',true));
   insert into public.progress_attempts(user_id,session_id,mode,word,is_correct,points,attempt_index,extra)
     values(u,session_key,'bunny_fox_christmas','Christmas · '||p_level,true,pts,qty,jsonb_build_object('source','bunny_fox_christmas','level',p_level,'season','2026','server_calculated',true));
  end if;
  if (select count(*) from private.bunny_fox_christmas_clears_v1 where student_id=u)=3 then
   insert into public.jelly_energy_events(student_id,event_key,source,points,earned_at,verified_gold)
    values(u,'bunny-fox-christmas-2026:full-clear','bunny_fox_christmas',15,now(),false)
    on conflict(student_id,event_key) do nothing;
   if found then energy:=15; end if;
  end if;
 end if;
 select coalesce(array_agg(level order by level),array[]::text[]),coalesce(sum(points),0),coalesce(sum(stars),0)
  into done,points_total,stars_total from private.bunny_fox_christmas_clears_v1 where student_id=u;
 return jsonb_build_object('success',true,'eligible',true,'cleared',to_jsonb(done),'points',pts,'stars',st,'jelly',energy,'total_points',points_total,'total_stars',stars_total,'new_stars',st,'already',already,
 'all_complete',cardinality(done)=3);
end $$;
create or replace function public.bunny_fox_christmas_v1(p_action text,p_level text default null,p_answers jsonb default null)
returns jsonb language sql set search_path to '' as $$ select private.bunny_fox_christmas_v1(p_action,p_level,p_answers) $$;
revoke all on function private.bunny_fox_christmas_v1(text,text,jsonb) from public,anon;
revoke all on function public.bunny_fox_christmas_v1(text,text,jsonb) from public,anon;
grant execute on function private.bunny_fox_christmas_v1(text,text,jsonb) to authenticated;
grant execute on function public.bunny_fox_christmas_v1(text,text,jsonb) to authenticated;
