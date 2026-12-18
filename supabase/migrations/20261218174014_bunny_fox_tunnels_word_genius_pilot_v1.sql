
create table private.tunnel_quiz_catalog_v1(
 book_id uuid not null,unit_id uuid not null,lexical_id uuid not null,en text not null,ko text not null,
 primary key(book_id,unit_id,lexical_id)
);
alter table private.tunnel_quiz_catalog_v1 enable row level security;
create table private.tunnel_quiz_runs_v1(
 id uuid primary key default gen_random_uuid(),student_id uuid not null,book_id uuid not null,unit_id uuid not null,
 course text not null,questions jsonb not null,started_at timestamptz not null default now(),
 finished_at timestamptz,escaped boolean,replay_rewarded boolean not null default false,result jsonb
);
alter table private.tunnel_quiz_runs_v1 enable row level security;
create index on private.tunnel_quiz_runs_v1(student_id,started_at);
create index on private.tunnel_quiz_runs_v1(student_id,book_id,unit_id) where escaped;
create index on private.tunnel_quiz_runs_v1(student_id,finished_at) where replay_rewarded;
revoke all on private.tunnel_quiz_catalog_v1,private.tunnel_quiz_runs_v1 from public,anon,authenticated;

create function private.tunnel_quiz_access_v1(p_book uuid,p_unit uuid)
returns text language plpgsql stable security invoker set search_path='' as $sql$
declare label text;
begin
 select 'Tunnels · '||a.book_title||' · Unit '||u.unit_number into label
 from public.profiles p
 join public.classes c on lower(btrim(c.name))=lower(btrim(p.class))
 join public.class_book_assignments a on a.class_id=c.id and a.book_id=p_book
 join public.jelly_energy_catalog_units u on u.book_id=a.book_id and u.unit_id=p_unit
 where p.id=auth.uid() and p.approved is true and p.role='student' and lower(btrim(p.class))='test'
 and lower(btrim(p.name)) in ('a','b') and c.status='active' and coalesce(a.status,'active')='active'
 limit 1;
 if label is null then raise exception 'Tunnels rewards are not available for this account or unit' using errcode='42501'; end if;
 return label;
end $sql$;
revoke all on function private.tunnel_quiz_access_v1(uuid,uuid) from public,anon,authenticated;

create function private.tunnel_quiz_start_v1(p_book uuid,p_unit uuid)
returns jsonb language plpgsql security definer set search_path='' as $sql$
declare uid uuid:=auth.uid(); label text; questions jsonb; run uuid;
begin
 label:=private.tunnel_quiz_access_v1(p_book,p_unit);
 perform pg_advisory_xact_lock(hashtextextended('tunnel-quiz:'||uid::text,0));
 if (select count(*) from private.tunnel_quiz_runs_v1 where student_id=uid and started_at>=now()-interval '1 day')>=80
 then raise exception 'Daily tunnel run limit reached'; end if;
 select jsonb_agg(jsonb_build_object('id',pick.lexical_id,'ko',pick.ko,'en',pick.en,'others',others.items))
 into questions
 from (
  select c.* from private.tunnel_quiz_catalog_v1 c where c.book_id=p_book and c.unit_id=p_unit
  order by random() limit 8
 ) pick cross join lateral (
  select jsonb_agg(jsonb_build_object('id',d.lexical_id,'en',d.en)) as items from
  (select c.lexical_id,c.en from private.tunnel_quiz_catalog_v1 c where c.book_id=p_book and c.unit_id=p_unit
   and c.lexical_id<>pick.lexical_id order by random() limit 2) d
 ) others;
 if coalesce(jsonb_array_length(questions),0)<3 then raise exception 'No verified vocabulary for this unit'; end if;
 insert into private.tunnel_quiz_runs_v1(student_id,book_id,unit_id,course,questions)
 values(uid,p_book,p_unit,label,questions) returning id into run;
 return jsonb_build_object('success',true,'run_id',run,'questions',questions);
end $sql$;
revoke all on function private.tunnel_quiz_start_v1(uuid,uuid) from public,anon,authenticated;
grant execute on function private.tunnel_quiz_start_v1(uuid,uuid) to authenticated;
create function public.tunnel_quiz_start_v1(p_book uuid,p_unit uuid)
returns jsonb language sql security invoker set search_path=''
as $sql$ select private.tunnel_quiz_start_v1(p_book,p_unit) $sql$;
revoke all on function public.tunnel_quiz_start_v1(uuid,uuid) from public,anon;
grant execute on function public.tunnel_quiz_start_v1(uuid,uuid) to authenticated;

create function private.tunnel_quiz_finish_v1(p_run uuid,p_answers jsonb,p_escaped boolean)
returns jsonb language plpgsql security definer set search_path='' as $sql$
declare
 uid uuid:=auth.uid(); run private.tunnel_quiz_runs_v1%rowtype;
 mistakes integer:=0; correct_first integer:=0; total integer; pct integer; earned_stars integer:=0;
 first_clear boolean; used integer; replay boolean:=false; replay_star integer:=0; base_points integer:=0; replay_points integer:=0; jelly integer:=0;
 prior_stars integer:=0; out jsonb; answer jsonb; question jsonb; word_id uuid; selected_id text; selected_en text;
 attempt_no integer; correct boolean; counted boolean; pts integer; recorded jsonb; kday date:=(now() at time zone 'Asia/Seoul')::date;
begin
 if uid is null or p_run is null then raise exception 'Sign in first' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended('tunnel-quiz:'||uid::text,0));
 select * into run from private.tunnel_quiz_runs_v1 where id=p_run and student_id=uid for update;
 if not found then raise exception 'Tunnel run not found' using errcode='42501'; end if;
 perform private.tunnel_quiz_access_v1(run.book_id,run.unit_id);
 if run.result is not null then return run.result; end if;
 total:=jsonb_array_length(run.questions);
 if p_escaped is null or jsonb_typeof(p_answers) is distinct from 'array' then raise exception 'Invalid tunnel results'; end if;
 if jsonb_array_length(p_answers) not between 1 and total+3 or octet_length(p_answers::text)>4096 or run.started_at<now()-interval '7 days' then raise exception 'Invalid tunnel results'; end if;
 if exists(select 1 from jsonb_array_elements(p_answers) x where jsonb_typeof(x)<>'object' or length(coalesce(x->>'id',''))<>36 or not (x?'choice')) then raise exception 'Invalid answer';end if;
 if exists(select 1 from public.progress_sessions s where s.session_id=p_run::text) then raise exception 'Run already used'; end if;
 select not exists(select 1 from private.tunnel_quiz_runs_v1 r where r.student_id=uid and r.book_id=run.book_id and r.unit_id=run.unit_id and r.escaped)
 into first_clear;
 select count(*) into used from private.tunnel_quiz_runs_v1 r where r.student_id=uid and r.replay_rewarded and r.finished_at >= (kday::timestamp at time zone 'Asia/Seoul');
 replay:=p_escaped and not first_clear and used<3;
 for answer in select e from jsonb_array_elements(p_answers) e loop
  select q into question from jsonb_array_elements(run.questions) q where q->>'id'=answer->>'id';
  if question is null then raise exception 'Answer is not part of the issued quiz'; end if;
  selected_id:=answer->>'choice';
  correct:=coalesce(selected_id=question->>'id',false);
  selected_en:=null;
  if correct then selected_en:=question->>'en';
  elsif selected_id is not null then
   select e->>'en' into selected_en from jsonb_array_elements(question->'others') e where e->>'id'=selected_id;
   if selected_en is null then raise exception 'Invalid choice'; end if;
  end if;
  if not correct then mistakes:=mistakes+1;end if;
 end loop;
 if exists(
  select 1 from (
   select elem->>'id' as id,count(*) filter(where elem->>'choice'=elem->>'id') as hits,
    max(ord) as last_try,max(ord) filter(where elem->>'choice'=elem->>'id') as hit_at
   from jsonb_array_elements(p_answers) with ordinality e(elem,ord) group by 1
  ) grouped where hits>1 or (hits=1 and last_try<>hit_at) or (p_escaped and hits<>1)
 ) or (p_escaped and (mistakes>2 or (select count(distinct e->>'id') from jsonb_array_elements(p_answers) e)<>total))
 or (not p_escaped and (mistakes<>3 or (p_answers->-1)->>'choice'=(p_answers->-1)->>'id')) then
   raise exception 'Invalid clear or retry sequence';
 end if;
 for answer in select e from jsonb_array_elements(p_answers) e loop
  select q into question from jsonb_array_elements(run.questions) q where q->>'id'=answer->>'id';
  word_id:=(question->>'id')::uuid;selected_id:=answer->>'choice';correct:=coalesce(selected_id=question->>'id',false);
  select count(*)+1 into attempt_no from public.study_attempts a where a.session_id=p_run and a.mastery_content_id=word_id;
  if correct and attempt_no=1 then correct_first:=correct_first+1; end if;
  selected_en:=null;
  if correct then selected_en:=question->>'en';
  elsif selected_id is not null then select e->>'en' into selected_en from jsonb_array_elements(question->'others') e where e->>'id'=selected_id;
  end if;
  select exists(select 1 from public.student_content_mastery a where a.student_id=uid and a.book_id=run.book_id and a.unit_id=run.unit_id and a.skill='vocabulary' and a.content_type='lexical_entry' and a.content_id=word_id and a.correct_attempts>0 and a.progress_version='study-v1') into counted;
  pts:=case when correct and p_escaped and not counted then 2 else 0 end;
  if correct and attempt_no=1 and counted and replay then pts:=1;replay_points:=replay_points+1; else base_points:=base_points+pts; end if;
  recorded:=public.record_study_attempt_v1(uid,jsonb_build_object(
   'session_id',p_run,'client_attempt_id',gen_random_uuid(),'book_id',run.book_id,'unit_id',run.unit_id,
   'skill','vocabulary','response_type','multiple_choice','content_type','lexical_entry','content_id',word_id,
   'mastery_content_type','lexical_entry','mastery_content_id',word_id,'activity_id','word-genius-tunnels-'||word_id,
   'stimulus_snapshot',jsonb_build_object('type','text','prompt',question->>'ko'),
   'student_answer',coalesce(selected_en,''),'correct_answer',question->>'en','is_correct',correct,
   'score',case when correct then 1 else 0 end,'attempt_number',attempt_no,'retry_count',attempt_no-1,
   'study_context','current','scoring_version','activity-v1','progress_version','study-v1',
   'metadata',jsonb_build_object('source_app','bunny_fox_tunnels','recorded_from','bunny-fox-tunnels',
   'vocab_study',true,'vocab_mode','quiz','lexical_entry_id',word_id,'session_source','student','points_override',pts)
  ));
  if not coalesce((recorded->>'success')::boolean,false) or (recorded->>'points_awarded')::int is distinct from pts then raise exception 'Word Genius progress could not be recorded'; end if;
 end loop;
 pct:=round(100.0*correct_first/total);
 if p_escaped then
  earned_stars:=case when pct>=100 then 5 when pct>=90 then 4 when pct>=80 then 3 when pct>=70 then 2 when pct>=60 then 1 else 0 end;
  select coalesce(max((s.summary->>'stars')::int),0) into prior_stars from public.progress_sessions s
  where s.user_id=uid and s.mode='bunny_fox_tunnel' and s.list_name=run.course and s.summary->>'stars'~'^[0-5]$';
  if first_clear or replay then
   jelly:=case when first_clear then 5 else 1 end;
   insert into public.jelly_energy_events(student_id,event_key,source,points,earned_at)
   values(uid,case when first_clear then 'bunny-fox-tunnel:'||run.book_id||':'||run.unit_id else 'bunny-fox-tunnel-replay:'||p_run end,'bunny_fox_tunnels',jelly,now())
   on conflict(student_id,event_key) do nothing;
   if not found then jelly:=0;end if;
  end if;
  if replay and mistakes=0 then
   replay_star:=1;
   insert into public.progress_sessions(session_id,user_id,mode,list_name,list_size,started_at,ended_at,summary)
   values(gen_random_uuid()::text,uid,'bunny_fox_tunnel_replay','Tunnels · Replay '||kday||' · '||(used+1),total,run.started_at,now(),
   jsonb_build_object('completed',true,'stars',1,'source','bunny_fox_tunnels','run_id',p_run));
  end if;
 end if;
 out:=jsonb_build_object('success',true,'escaped',p_escaped,'points',base_points+replay_points,'stars',earned_stars,'new_stars',greatest(0,earned_stars-prior_stars)+replay_star,'replay_star',replay_star,'jelly',jelly,'perfect',correct_first,'played',total,'falls',mistakes,'percent',pct);
 insert into public.progress_sessions(session_id,user_id,mode,list_name,list_size,started_at,ended_at,summary)
 values(p_run::text,uid,'bunny_fox_tunnel',run.course,total,run.started_at,now(),jsonb_build_object('completed',p_escaped,'stars',earned_stars,'source','bunny_fox_tunnels','book_id',run.book_id,'unit_id',run.unit_id,'vocab_mode','quiz','accuracy',correct_first::numeric/total,'points_earned',base_points+replay_points,'session_source','student'));
 update private.tunnel_quiz_runs_v1 set result=out,finished_at=now(),escaped=p_escaped,replay_rewarded=replay where id=p_run;
 return out;
end $sql$;
revoke all on function private.tunnel_quiz_finish_v1(uuid,jsonb,boolean) from public,anon,authenticated;
grant execute on function private.tunnel_quiz_finish_v1(uuid,jsonb,boolean) to authenticated;
create function public.tunnel_quiz_finish_v1(p_run uuid,p_answers jsonb,p_escaped boolean)
returns jsonb language sql security invoker set search_path=''
as $sql$ select private.tunnel_quiz_finish_v1(p_run,p_answers,p_escaped) $sql$;
revoke all on function public.tunnel_quiz_finish_v1(uuid,jsonb,boolean) from public,anon;
grant execute on function public.tunnel_quiz_finish_v1(uuid,jsonb,boolean) to authenticated;
insert into private.tunnel_quiz_catalog_v1(book_id,unit_id,lexical_id,en,ko) values
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','008c6619-f955-467e-9e56-c1b64694e324','supplies','준비물'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','20b4712d-827e-42c1-963c-b754833c30ee','measure','측정하다'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','4086ac96-3c34-4c82-979c-67fa2a97535b','cardboard','판지'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','43f15666-8204-485f-b189-6da060bab9a0','flour','밀가루'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','5012b92a-213f-4769-9d3a-c678b2bd2fe5','half cup','반 컵'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','63feb11d-8619-44d6-8d9c-017faaa9cb07','pour','붓다'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','66ba39d4-bbf5-42bb-a421-9c4a1765c4cc','quarter cup','4분의 1컵'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','8d063355-c916-4acc-ad80-f0abe3efdd10','salt','소금'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','baf69d73-7909-4341-87fe-786586bf45c2','mix','섞다'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','ccf40466-2e13-4d8a-83a5-d3f36b0e8385','water','물'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','cfbb904a-ddcf-4d90-ab0c-28b616a11084','teaspoon','작은술'),
('c437909b-f399-468a-bc31-996147d82fd8','1af78b5d-cb6f-4365-86fb-7c603148fa2c','ece45833-f6e5-4796-a4ac-920120774d8c','make a model','모형을 만들다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','33d0bd5d-f6e1-404f-8736-c5b572673273','uncomfortable','불편한'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','384c1c3d-73b5-47f3-90b6-5bfa07db62b3','collect leaves','나뭇잎을 모으다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','406e43fb-b03b-46f6-a0e1-09a2c6664a44','tent','텐트'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','45df7239-81d0-4f38-8ecb-c992d19a22ee','creep','살금살금 움직이다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','489425d3-a6c4-4a75-a9cc-465520f13300','explore a cave','동굴을 탐험하다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','4e04fbec-035d-4250-8b8b-2138fa323ca5','camping','캠핑'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','7a285184-b4ba-492f-b33c-e8d8581680d3','make a campfire','모닥불을 피우다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','7e46feb0-02d5-4269-8263-eebb7373b339','climb a mountain','산에 오르다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','8f0c4ace-ea34-44bf-be5c-f3469fa3fd30','comfortable','편안한'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','8f62ee0b-495d-49cc-a6b8-bd1ae6106bf3','roast marshmallows','마시멜로를 굽다'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','b83555ec-2e7e-4785-8c96-681ba40514e3','campsite','캠핑장'),
('c437909b-f399-468a-bc31-996147d82fd8','25821e19-6474-46e7-aa63-e57242f39a21','bf1cb843-0845-4723-b4ff-f75520f00dcd','forest','숲'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','30f15873-cca6-4354-a3a0-5b5f6db5fa9a','go on a safari','사파리에 가다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','4b4c7ff9-ad28-4556-abd0-b61685b375ec','New Zealand','뉴질랜드'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','6afd1c9e-ae8a-4e70-9bd2-a6f219a5f320','Australia','호주'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','7e46feb0-02d5-4269-8263-eebb7373b339','climb a mountain','산에 오르다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','9dc91c66-143d-40a9-ba99-20687d2ca74f','explore','탐험하다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','bd3324d3-041f-4ef4-a933-99a016e39667','Italy','이탈리아'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','c403fef2-2804-4d88-81be-122d42f6d579','take photos','사진을 찍다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','db4b215d-ca71-4a4c-ae60-719d1f8977d7','experience','경험; 경험하다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','dd0eebf3-842f-4528-85f0-cbbf43f061d9','ride a camel','낙타를 타다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','ed2c8f2f-3174-4c16-bce0-46aba7079395','travel','여행하다'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','f5b8826a-7643-48e1-a280-6fa2cd5c12c6','South America','남아메리카'),
('c437909b-f399-468a-bc31-996147d82fd8','7abc5d1f-15ed-4fca-ba73-7fba4b013cc2','fa521803-231a-4dd0-95c0-55750064cb07','ever','한 번이라도'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','099cdcdc-8733-46d9-bf8b-8193cf2db5d3','send an email','이메일을 보내다'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','26e69978-0f35-4375-a2d6-e71074672869','wind turbine','풍력 터빈'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','5aa7ff92-e62a-4963-bf0e-02bc1fcd56db','download','다운로드하다'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','716c3146-4ee4-4ff7-9f7b-1f2c67f62163','energy','에너지'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','7b0e5b19-fa49-45ad-8966-5d2c78c13b3a','computer','컴퓨터'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','8388be26-fae1-42ad-b5a0-2c18b8fdc65d','website','웹사이트'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','a4d7a0d0-4540-481d-8d9f-f3c2c414427b','upload the photos','사진을 업로드하다'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','af263cdd-f13c-4d16-8d29-71f330772afa','computer game','컴퓨터 게임'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','be31e9b0-adaa-49d9-8748-462e38e86618','turn on','켜다'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','c7fd5cdf-aae4-4e4c-8d87-a049361a76b1','solar panel','태양광 패널'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','c918e2e7-c723-4de1-9571-c3d4864063c1','write an email','이메일을 쓰다'),
('c437909b-f399-468a-bc31-996147d82fd8','7b9a977f-a045-4917-a5cc-43010e4edaff','e27bc5ce-db26-466c-89ee-f0a61407bbfb','turn off','~을 끄다'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','06b80c65-b606-44cb-9b77-a7d09cc0356f','ride a roller coaster','롤러코스터를 타다'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','17dfba7d-ccd0-4813-a187-1ea17430d39a','act in a play','연극에 출연하다'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','25185b0c-3005-49f4-94d9-b4633a2a6041','vacation','방학, 휴가'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','27d9726e-1d71-4536-867b-a9b1811cbcaa','dangerous','위험한'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','4dce501f-592f-4816-8223-32093080dda2','stay up late','늦게까지 깨어 있다'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','61225c70-9db7-47cb-bd2c-5e5b67067746','win a competition','대회에서 우승하다'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','7ac3b164-d93c-4bbd-acbf-7824f0848012','thrilled','아주 흥분한'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','bd192354-b9e1-488e-a19d-fcad27c3bf82','read a lot of books','책을 많이 읽다'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','d9ce8f51-75c9-4aa3-9ee5-843759d8b68a','scared','겁먹은'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','e4902591-b394-4bda-87d5-d7e51b1c5cbd','wild','야생의'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','f5b8826a-7643-48e1-a280-6fa2cd5c12c6','South America','남아메리카'),
('c437909b-f399-468a-bc31-996147d82fd8','96266565-d2bf-472f-811e-23c90f7ce182','f7568da9-7a76-4ed6-b128-347c2116343e','excited','신이 난'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','3d414c11-27ed-4ce7-8007-c43c5d7927a9','patient','참을성 있는'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','5b1de288-1297-42f0-913e-0e0b4391858c','health','건강'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','67ebee58-ba77-4c6a-b3ba-56ef54b60f1c','toothbrush','칫솔'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','6d81bfd6-28ee-40e5-96ef-5baff08d23af','practice','연습하다'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','70700c63-59e1-47aa-8972-80b80f6416e2','walk slowly','천천히 걷다'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','900c5ef9-7cad-4034-9acf-4feb442adeb4','study carefully','주의 깊게 공부하다'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','9a5a626c-acd2-4ba4-b4e2-71eedbee0039','responsible','책임감 있는'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','b47dd36b-c09c-44e3-938a-d77b48ddd44a','successful','성공한'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','cc8d29a4-1de3-4f61-bb48-afb5470c8d0a','listen carefully','주의 깊게 듣다'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','cdac375a-db46-456d-86ef-bb0bedd752d6','speak clearly','분명하게 말하다'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','fda930b7-5c66-4513-baa4-487dd8dec509','slowly','천천히'),
('c437909b-f399-468a-bc31-996147d82fd8','98288f05-6aec-433c-aaca-c7e530a82da2','ff7de4e4-0141-4417-995f-df1c5c9f0a7c','work quickly','빨리 일하다'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','1df494fa-4361-4bc8-983c-f18b7f8990a4','rainforest','열대 우림'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','27d9726e-1d71-4536-867b-a9b1811cbcaa','dangerous','위험한'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','3c9a9f6c-0b3b-4452-a08f-11e51d7087b5','expensive','비싼'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','4caa4b2a-83b8-41c5-b900-61e78ec1c802','species','종'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','5dba761d-01b6-4d52-ab57-13fb57dc7b79','rare','희귀한'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','6f5600b8-4a15-4349-85bf-bc856240d600','energetic','활기찬'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','8d404907-f76a-435c-aabf-b1a0648ce715','anaconda','아나콘다'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','8f0c4ace-ea34-44bf-be5c-f3469fa3fd30','comfortable','편안한'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','a6464f06-5360-4558-9c07-687661efff72','sloth','나무늘보'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','aaa089cd-fb2c-499a-8b2f-4291ff3181ba','interesting','흥미로운'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','bf1cb843-0845-4723-b4ff-f75520f00dcd','forest','숲'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','f54bb5a3-d03c-440e-b0c2-43b8318b1a1a','wildlife','야생 동물'),
('c437909b-f399-468a-bc31-996147d82fd8','b25772f0-81f2-430d-bc0e-467c3a406793','f71000cf-ff66-4b90-b4f8-ce2b0cba87fd','cheetah','치타'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','173dabef-df69-4e0d-9d9c-0b76984bc3e9','party','파티'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','2c7742c2-1ca5-40b5-bc16-bc03f2cf246a','decorate','장식하다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','32504410-da25-481c-bcf4-56c1c231c098','future','미래'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','36782e32-7e69-4423-9c90-8d248aa858e2','surprise','놀라게 하다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','3ee654bb-3a36-4c80-b6c4-5936018d9176','will','~할것이다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','5bb2433a-b73a-485d-a808-45e6649e5ba7','buy balloons','풍선을 사다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','6eccdd11-0660-4e16-9879-fe44ee15ad44','write invitations','초대장을 쓰다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','8040a861-bf4b-42af-9060-a2795de47397','play the music','음악을 틀다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','d087241f-4be3-490c-ad6d-eced70b19d16','make decorations','장식품을 만들다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','dfb70de7-92fa-43c8-8e31-c4f0ff7869de','prepare','준비하다, 마련하다'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','e0251c46-91c9-406c-ba79-c34fa3f1d340','tomorrow','내일'),
('c437909b-f399-468a-bc31-996147d82fd8','f00f485a-58e8-4d0c-9a3e-ae9895c4ca9e','fe55313b-8e2e-41a3-90e7-58427ac4e27d','order pizzas','피자를 주문하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','0088a533-9f7e-4853-bfdb-e8c36146e0b3','paint pictures','그림을 그리다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','229b988f-3194-4aee-8d0a-0f0fd69b7099','bake cupcakes','컵케이크를 굽다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','26dd2e05-2f4d-48f9-b9ee-36e8b2689967','ride a bike','자전거를 타다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','39e3f871-400c-4f95-8862-b08897fdcc23','bounce','튀기다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','47f38d59-f272-42fd-96b0-5db6ad4fdfb1','do gymnastics','체조를 하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','4e5a33ce-7fc0-44de-9d74-05877c05dbba','kick','차다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','5517891d-7a2f-44b9-84cb-9c1808dda995','skateboard','스케이트보드'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','6835151e-8649-485c-b78a-afba9579992f','play the keyboard','키보드를 연주하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','6a36b18c-d47f-4ed6-b2d2-315d317586b8','costumes','의상'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','7ea441d3-0f4b-4365-9cc7-984b4b73a763','juggle','저글링하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','85f9eb79-eb6a-40de-a4cc-fbe4166a8a32','celebration','축하, 행사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','8c9cdd71-3331-4e3c-95fa-2e1130217c11','dancers','댄서들'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','8c9e85b2-9276-4512-989e-2883978ad649','jump rope','줄넘기하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','a6ae9b64-acf5-4ff3-b61a-0d3156ab61c0','hop','깡충 뛰다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','a7ad182e-7e36-4d5e-b79b-c710294d0d50','throw','던지다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','d06c5568-1d6c-43e7-b62e-5f664b05d508','children','아이들'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','0114e103-3232-4790-a19c-ada6a63be052','f85c8e05-f913-4a04-bd04-fc48edc96145','rollerblade','인라인스케이트를 타다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','1367427f-6fd9-4361-b615-75f279e3f17c','cafe','cafe'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','2367533b-be59-4040-ba51-6191965224bb','foggy','안개 낀'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','30a38da0-2598-4f20-bab1-f9faa81c2ee3','snowy','눈 오는'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','48a5bd52-e180-4d2d-b04d-98b2a0bb5869','skate park','스케이트 공원'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','57b66b32-c101-4c2c-bc5c-49803ac5d479','slide','미끄럼틀'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','5f4e36b2-02d1-43dd-bce2-b4ede20ca83e','splash','물을 튀기다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','6769c443-494b-484b-8abf-30d0487d5c54','water park','워터파크'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','6e4c2d82-ff7d-45f1-91ea-076a6208402b','wildlife park','야생동물 공원'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','6e4cf715-746e-4543-bc33-fae586a22d6b','sunny','맑은'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','77ff0525-08b5-4cf4-9668-43016cfa6375','windy','바람 부는'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','8c7c7603-2012-49ff-8175-501784f66ec7','adventure playground','모험 놀이터'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','9ada030a-a0a2-4b0f-8760-723906b22848','castle','성'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','9ef64e10-13a7-4617-8756-36c509372d11','dive','다이빙하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','c2305955-1edb-4e60-9ad5-1fa376abc326','fair','공정한'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','cb5aa6f6-3cd9-4ba7-8477-4658b64773ca','rainy','비 오는'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','d4e806b2-d9bd-43fe-9aae-c7c40877efbd','swimming pool','수영장'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','e01969b9-823c-4af5-9c33-12aa9b06b474','cloudy','흐린'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','37d213a4-e2dc-4b42-9d23-fc3a8fc3b90b','fbdf73c3-2762-4451-842c-ec5f07c3c0a9','bowling alley','볼링장'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','0baa925a-1e72-44c6-9967-e81da97f99ce','fast','빠른'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','16322186-cf09-441d-b886-c47c34b7700f','tall','키가 큰'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','2583d119-c7f1-4f18-92a8-6a4a8a43c594','long hair','긴 머리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','40f6cd3f-bb0c-448a-8e8f-937104684be6','curly hair','곱슬머리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','4b547fb1-07d3-4834-b413-9de332991738','cricket team','크리켓 팀'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','5542432b-2962-4cc6-8d52-d0c4522ea533','short hair','짧은 머리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','5bc98612-9484-4621-87ee-6e2c3e1f4857','strong','강한'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','8aeb0312-943f-4531-a18d-d8b6d39764be','freckles','주근깨'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','8b4720fa-2652-4bcb-b284-57294a1e9fd4','straight hair','직모'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','8deaadbd-a535-4db8-b0e1-bbffc3ba21e9','brave','용감한'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','a2ae7bce-73be-4c23-9ac3-39b1248761ea','young','어린'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','a2c7d030-a940-48c7-bbf2-02d970efa0eb','dark hair','검은 머리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','bc9ad6ed-0dc4-4666-80cc-4863a28db735','glasses','안경'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','bfe390cf-d4ab-45f8-a9b0-310770c82e75','gardening club','원예 동아리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','c989413c-c258-4ddb-9350-4f0e3dc6e372','music club','음악 동아리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','eea088a8-65f8-4b1b-adcc-c9849a6674a5','cooking club','요리 동아리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','f547688b-1e02-4cab-939d-915916c28fe9','light hair','밝은 색 머리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3d8e7fd1-4308-4512-a049-79e476557a03','f8e7ebf1-7b8e-4fdd-b1c7-9881e484148b','funny','재미있는'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','0e875fd9-528b-4ad7-a95a-08976dc1d873','farmer','농부'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','0e8df040-c89b-4438-bdc2-54a925a9777f','take a shower','샤워하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','160d0b28-d9bc-4dd3-9e68-2ba55b63cb38','one o''clock','1시'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','2fdbd969-3036-40e2-b2c5-1d877666d519','go to school','학교에 가다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','3530338e-b642-4fd5-889b-9d578fa2c053','one thirty','1시 30분'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','46e4692c-a681-43ff-a24f-28e63f27683c','taxi driver','택시 기사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','47fb9d2a-7325-4fe6-b215-3c3f985efe5b','one fifteen','1시 15분'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','5a9d2331-83d7-48bd-8773-54a43c5bef9b','brush my teeth','이를 닦다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','617c56d2-92ac-42d7-92da-06c6affc1c8a','one twenty','1시 20분'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','6f4d58cc-2c43-4540-b9f8-b652564d128e','go to bed','잠자리에 들다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','7856af94-6ea7-4a34-991d-168e34f3a1fa','dentist','치과 의사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','7c4a6b48-cd3f-4b13-9acb-0f0df480b27c','get up','일어나다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','7fc672d0-2afa-457e-8bff-2f8fecffdaa4','one forty-five','1시 45분'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','9a9d3093-f8d4-481e-b99b-bc3ae52e1b30','get dressed','옷을 입다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','bae04ded-8a0d-489c-9a95-2334d1e1fdbd','police officer','경찰관'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','e1014c91-d358-45af-93d0-3144fc97d1c2','brush my hair','머리를 빗다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','e12b1c4b-41fb-4eae-99ff-3801de711da2','one fifty','1시 50분'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','3e8fff3e-37bc-44ed-b382-57f58fe64cca','ebfb9fec-baed-41bd-b0fc-2f17e161376a','do my homework','숙제하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','05462507-6416-473d-af32-9f17364f1160','picnic area','피크닉 장소'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','1bcfc7f3-5b96-4703-af7c-c003d8074ed3','path','길; 오솔길'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','1f7e46de-ef5c-4d67-bd7b-4dacce1931fb','river','강'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','24fdc25a-0c2f-4cd7-bf20-1b08b8430253','waterfall','폭포'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','3452a764-33fa-4de8-9123-fba84981dbef','coast','해안'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','49948e99-c797-4f0b-aa92-2ca928e1bb40','bridge','다리'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','4ded9d96-f065-4659-94b3-2e1b369fbed8','huge','거대한'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','556e9cc3-411d-4801-8a80-d6e8fd02adb9','parking lot','주차장'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','6e856a85-a67f-4fb1-999e-b100a57df312','muddy','진흙투성이의'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','92c4475b-60e5-40ea-81bc-90098cc3f19b','cave','동굴'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','b23f2a9c-c038-49dd-a53e-abb0f4271101','rock','바위'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','b90f5543-bb68-4585-a166-55de48505ee4','flat','평평한'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','bb33ec0d-014f-41ec-b9d1-3c6e446e845a','island','섬'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','bf1cb843-0845-4723-b4ff-f75520f00dcd','forest','숲'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','cf10588b-93e0-435b-a40b-61d7c03c6a5e','steep','가파른; 비탈진'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','d49e984e-abd0-474c-8027-a3ff50e442f3','cliff','절벽'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','e0738471-6235-432c-bef1-74589290af92','narrow','좁은'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','a8be5342-a1ad-4a82-899b-e75f594aefca','e99a19f7-f700-437d-a73f-f5e6335c9101','wide','넓은'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','007f4617-0054-49a7-a0c9-b56aba2f4e83','drive','운전하다, 질주하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','0bf24d2e-f564-49af-8bcc-b844131ed8c5','exciting','신나는'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','27d9726e-1d71-4536-867b-a9b1811cbcaa','dangerous','위험한'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','477150c4-9b26-4275-b7a0-929f1fda5c50','coach','코치'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','4a0a5bd8-e612-4da2-a574-c0797b5965c3','sell things','물건을 팔다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','555a86a0-ced9-49d7-92a6-c9c811bcb4c4','chef','셰프'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','5879d5fb-26fc-4e0b-88a6-d7c12ca9828d','cook food','음식을 요리하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','64e61631-b3a3-42d8-bbbb-e7621764a26f','work outside','야외에서 일하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','6819f548-4bd1-4435-b676-0a29a7dd4361','vet','수의사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','6cc4178c-6cbf-4bea-9e36-297551fe4e17','pilot','조종사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','a9b8d299-44a1-4684-8f38-23d00f4d8162','ambulance driver','구급차 운전사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','aaa089cd-fb2c-499a-8b2f-4291ff3181ba','interesting','흥미로운'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','aed96bd2-5c70-4e9e-9489-513661dba304','scientist','과학자'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','b27ce926-0266-4099-a9ae-0cceca83a15d','help people','사람들을 돕다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','b979e109-d6e8-423e-9160-9064fe00a03c','doctor','의사'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','c0cf03b3-ebbc-4a7c-96af-69c052e8231a','salesperson','판매원'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','edf3d0ad-480b-4cbd-b236-cd28d1bbe83a','safe','안전한; (야구) 세이프'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','d3686f97-1ac3-4b8d-93c6-1a5cc4a9ad06','f86bc804-331f-413b-9f0c-6cce9e63d90c','work with animals','동물들과 일하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','0c6947fe-5c02-4551-ba58-5bf7cfb91ec6','shelf','선반'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','1006a672-4edd-4594-8408-df38b33ec166','roof','지붕'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','11ad2b62-22c3-48e6-a564-4e52a194dc58','fireplace','벽난로'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','19b2de9e-9223-4c04-9f19-9da70d59d17f','knife','칼'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','1e6ba7b0-f8ee-4fe5-8dd0-c45fde9180fb','coffee table','커피 테이블'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','3e8c0dbd-41b9-4156-8774-2bdaf77902b6','stairs','계단'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','49a8011a-0489-4bad-826d-3423f1551522','fork','포크'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','4e84a4e0-5b58-485e-8618-37b9d0b761c1','furniture','가구'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','6c0b831a-3778-4727-9258-0c8e1fd9b6ef','painting','그림, 회화'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','792a4c38-01ee-4cfa-8760-75954a61fad1','kitchen','부엌'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','8cdce0cf-5115-4606-8224-8284ca7282eb','glass','유리잔'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','8e1371ea-d05b-48e9-9864-c86621a9b357','spoon','숟가락'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','9498f379-cdff-40ce-bc80-14c702c4d97c','armchair','안락의자'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','a9b599b1-50ec-48b7-9369-7e48d64c34e6','plate','접시'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','b89e5a66-7aed-429c-9c26-8b9c083f0807','vase','꽃병'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','d150834a-d72b-47f7-9d49-0ff9bec47f4a','rug','러그'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','ea82ed91-a7a6-4562-a120-a72e0fa8ab31','curtains','커튼'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','deb97e65-a6e3-4a2d-987d-732f22ec0745','eeb124af-16f4-4235-ae2c-8d7cbb9f384d','chimney','굴뚝'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','006259ae-2683-4e04-b228-4c3813e2357d','tower','탑'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','084be78d-5adb-48b5-9537-873fe5d359a9','eat out','외식하다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','0e687242-7fc0-4795-9680-1788d93b5fe2','meet friends','친구를 만나다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','1ea14e99-ef82-438a-824b-bac51040a4a7','recreation center','레크리에이션 센터'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','253aaf00-4ce4-4d70-b80b-cd3e5f1fd9cd','library','도서관'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','28403512-ea4c-4c9b-ae9c-a84a1b7be47b','museum','박물관'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','57efc154-3e3f-4fb0-bccb-a8c02c5d4b41','palace','궁전'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','6b135172-0a95-4a40-9ee5-fe27173e3b40','catch a train','기차를 타다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','6ba6d1ce-6c89-442a-8637-5f7534b95ae6','statue','조각상'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','6d7a37a3-458e-4bc7-aae9-cf3267b51129','movie theater','영화관'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','7b4ee14a-64e3-4d6b-93f7-87dfff9a8792','go shopping','쇼핑하러 가다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','803708ca-1004-4739-bf96-14d4e2537012','restaurant','식당'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','8bb602e9-54e5-4a7c-9b82-ed2c2bebac46','station','역'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','8c539b94-b131-4ae7-aa17-b0a252b17dfa','capital city','수도'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','aadf09b1-93a3-41f5-a2d9-b39993a2b28d','watch a movie','영화를 보다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','bb66b39a-4955-43cc-90e8-5d0f672e3f74','college','대학교'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','c403fef2-2804-4d88-81be-122d42f6d579','take photos','사진을 찍다'),
('23e0ff51-d41c-4a28-bf2f-8d51e320b5d6','e89a8987-5844-4c80-8d4b-5e9547883436','cbbafec7-eafb-4429-97e8-a5a1db5795c1','mall','쇼핑몰'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','10b366a4-9c33-4240-841a-560395ef0bf1','stretch','스트레칭하다, 늘이다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','12458d97-5430-4a09-8d6e-ff54202e7ca8','make a nest','둥지를 만들다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','1c40a6a3-50e2-410f-8ebf-9a63d12aceeb','octopus','문어'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','1df494fa-4361-4bc8-983c-f18b7f8990a4','rainforest','열대 우림'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','453190b0-a17e-4265-93f5-e96ebfd89357','sleep','수면, 잠'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','47c6a61d-a17c-491f-9d4a-727f0382d4a4','eagle','독수리'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','4f1f75a8-1ad8-44d2-bcff-af78b66c51dd','toucan','큰부리새'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','6ae3e767-5e67-4309-9cec-aa3302d0a312','crawl','기다.'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','8fbc2608-6224-44bd-ba88-8f2778911333','chew','씹다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','95b0e948-f7f6-4847-a85c-3735ee7b4a87','beaver','비버'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','9ef64e10-13a7-4617-8756-36c509372d11','dive','다이빙하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','a08edf22-835f-4986-9d89-300e763d07e4','lion','사자'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','a19b4844-d039-45a5-b2f6-8635b3549f1b','reptiles','파충류'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','a6464f06-5360-4558-9c07-687661efff72','sloth','나무늘보'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','bbd85cbe-7e6e-4d83-bc2e-796afb5cea2e','mammals','포유류'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','d1cb744d-eadf-4607-8b98-952d22d71e38','fur','털'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','d936b456-52e8-4f7a-ab7d-21ed67c62ccf','roar','포효하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','e4dff873-fba8-4a54-8713-ad8b40a4d1cd','leap','뛰어오르다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','e9608164-eb5b-45e9-ba41-638cb3cf24cf','sailfish','돛새치'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','eca88069-07ec-42e3-8fc7-65e71e6af5f8','giant tortoise','큰 육지거북'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','f2a65cd4-6be6-4ec6-98b4-36019bf4bbc0','butterfly','나비'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','06a64196-42ea-484e-a7bc-c662baffb70f','f71000cf-ff66-4b90-b4f8-ce2b0cba87fd','cheetah','치타'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','073dd438-fe86-441c-9902-e432ac78a8da','eat vegetables','채소를 먹다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','0cfe93a8-4466-440c-b199-cd52aab360a9','quick','빠른'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','1cf0144d-5120-4245-b2c3-57bffa37ac26','eat fruit','과일을 먹다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','2eb699b4-e47d-4872-b855-16c705969ca6','go fishing','낚시하러 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','30216f51-27e8-4cc8-9ba2-1d835429af6f','do art','미술 활동을 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','3543901d-d04c-47f7-9d33-d8827d00048b','play volleyball','배구를 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','41093112-7763-455e-bb7d-5ffc0328e87c','wash your hands','손을 씻다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','4ba0f3f6-8f4f-4ae7-a15e-f51d5eee1ed9','go to the dentist','치과에 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','671db858-044d-4a61-a001-31a88d99e1bc','play video games','비디오 게임을 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','69e7ed86-3e8f-4019-a1b6-243e933bc24b','exercise','운동하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','737dd1a4-81dd-4ea8-a0ba-85607c1a9997','go to bed early','일찍 자다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','86d19f18-a8f5-4a8f-922e-4f4eab5809a6','careful','조심하는'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','b365562e-a62a-4c94-8464-f58137546d93','play outside','밖에서 놀다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','b86ebd23-140e-48a1-8502-9b298a4884bb','go swimming','수영하러 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','b89e24be-4e8e-4f41-b79c-c25a5fe07f6a','do karate','가라테를 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','e45e819f-512f-450b-a27c-a5b533d4bfd2','slow','느린'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','eec43d29-3863-4eab-ae22-91fe9ba275c5','drink water','물을 마시다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','299aae24-2332-4ceb-9925-dad232120117','fc203627-420d-44b7-8db9-532956efb682','high','높게'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','0ee531a3-8fe4-40d4-95fe-125a1ff815d4','load the dishwasher','식기세척기에 그릇을 넣다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','122a98e4-7bb8-41ed-a445-34bbebea1b74','cook the dinner','저녁 식사를 만들다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','17af8ac7-11bf-4470-b4d6-b63539e70ac8','wash the car','차를 씻다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','2c7742c2-1ca5-40b5-bc16-bc03f2cf246a','decorate','장식하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','3a7e9d02-df45-4194-8ff8-150f69574ff8','clear the table','식탁을 치우다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','46c09c16-8938-4b44-8752-6ec4911c7486','invite guests','손님을 초대하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','60290fd9-e8b4-4449-89d3-1f679f58f925','prepare food','음식을 준비하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','8a42c70c-bf3a-40eb-8bcc-8676870bd7d3','daughter','딸'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','8bdf549d-f5a2-4027-bbe0-99567426ccf4','set the table','식탁을 차리다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','a186d8ad-8a45-4d96-984d-a0022c49364a','clean my room','내 방을 청소하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','a5eee0fd-c00b-4203-b2bb-bc5752c030b8','grandparents','조부모님'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','b7f4f83e-c757-4eb5-bcd9-eb7d4ae9633e','son','아들'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','c64104d2-dee5-4358-8789-d77b3e22b30c','dress up','차려입다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','de36cc23-52b9-483d-aef0-df66e2b0f07e','parents','부모님'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','f1f9f8b9-5df7-41a7-b25c-7ccb253a96b2','vacuum the floor','바닥을 진공청소기로 청소하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','f4c03d37-e419-4f58-a73f-a9b449309a57','clean up','청소하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','f6532447-1d3c-426f-b07e-7457fffbfbca','wash the dishes','설거지하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7a18ad6e-79fb-4b35-a484-e708bcf6dffc','ffdc473a-dec8-4d50-8165-ec4662448cb6','water the plants','식물에 물을 주다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','0aeeafb6-9ddf-4f10-9d23-4c6b646790e5','lamp','램프'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','0b2e0b37-6353-4b8e-bc39-518d9cec6b62','phone','전화기'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','1264d33b-2577-494a-8791-5d82f26ddc66','theater','극장'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','1a95f0e2-f6e3-4b27-9976-e563ae17b810','coins','동전'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','2f05b899-332c-4a29-a2ba-a1a73d7ecbf9','bowl','그릇'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','3e90d483-f71e-496a-acb6-a41702df0feb','gate','문'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','41bba8a5-46ff-4bb4-a458-7c7f0a401f9e','market','시장'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','53b92bc3-079a-4fa1-9fa3-c9b4d10ec849','cup','컵'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','54790b7a-9ed0-431c-8197-62742970da79','comb','빗'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','55738b28-0b3d-47a9-8f19-0c95e68b12cd','wood','나무'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','7e3a4fcc-e233-4931-a6ec-035e20998a83','stone','돌'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','8194d74b-78c2-40e7-9b2d-76f2a8ab689b','fan','팬; 부채, 선풍기'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','83bd3b7e-e8ff-45bc-8920-0810a18a78e8','town hall','시청'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','8905fcc4-c2a4-4e57-8fed-e616f01b071d','street','거리, 도로'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','8c864f2b-c861-4613-8694-f070f5ab43a6','clay','점토'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','91a69adb-f755-4cd2-b6b0-66e596bc2099','walls','벽'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','a476322e-b447-44bd-be6d-8c79d2ae11fe','wool','양모'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','7d373116-5f2b-4ade-b9a5-9c7a7ac134b9','c1fa6c8b-51f2-460e-8af3-ab1a8b92ecc3','helmet','헬멧'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','03549416-a8d9-4ae7-ae84-eeb45f370cd6','have a barbecue','바비큐를 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','248ee5c2-a33f-42ca-8aa7-3f69b0985b47','go to the beach','해변에 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','2b23ba16-7154-4956-86f9-bcbf7bd2b1a8','swimsuit','수영복'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','2f669041-beee-4afc-912c-883764c76e95','visit a castle','성을 방문하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','307c4a8b-fbee-4733-b823-e4125162c6eb','see a show','공연을 보다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','48b8befe-f975-465b-ba27-25d84b2d793d','towel','수건'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','533fab26-2fa5-4f79-b8e2-c272e4b11b13','cottage','오두막집'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','616ad3d2-c6d5-47d6-86f3-68eafcc3ea9a','take a boat trip','배 여행을 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','6cfbeae0-0dcd-402c-9995-83981650920e','sunscreen','자외선 차단제'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','787f2c98-e9c2-44f2-9f4c-60757204d8f1','backpack','배낭'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','79abff1d-ee86-4040-b34f-ab6c195f5c4f','go snorkeling','스노클링하러 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','97baccf9-71b3-4f7a-8289-8f595348314f','go sightseeing','관광하러 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','9cf37663-6362-4941-8fb1-fef8294501e7','canal boat','운하 보트'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','b18bdc6b-ec97-4fd9-9489-30a578e60efe','go hiking','하이킹을 가다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','b7d7de28-8da2-4b86-b9c2-0d350f3ac5ee','raincoat','우비'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','b83555ec-2e7e-4785-8c96-681ba40514e3','campsite','캠핑장'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','bc8bd060-9bba-4ef7-83e6-ce5366f2b33c','camera','카메라'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','944de42e-4984-42b0-8b16-6bab4021fc6a','ec81ad84-2741-4d44-b98b-e6524c0f832d','camper','캠핑카'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','05bf96af-6d99-4a48-b424-c376f0d346ec','news','뉴스'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','0a7e64b0-0ed9-460b-86cb-98b39c68eec3','make lemonade','레모네이드를 만들다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','1ec4960b-ac1a-4928-a59e-bca92769a2c0','documentary','다큐멘터리'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','25baa703-467a-41c0-a865-7b524bb1adbc','easy','쉬운'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','41ef4bff-10c2-4783-9018-acca37fc8790','comedy','코미디'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','4b253617-2000-46d9-b8cb-37f6ac52f949','sports program','스포츠 프로그램'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','80cbeb7f-f8cd-43cd-b5b9-b3ab2fc6335e','fold','접다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','8103a426-d310-460c-9d43-4e6d98536450','difficult','어려운'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','92e35926-b9a1-4e2b-8e77-532dbd4c006a','game show','퀴즈 쇼'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','938a5c50-d51b-4661-849d-b2f7443ed115','crane','두루미'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','99025edf-ccb3-4d0c-a2dc-3637f494914b','cartoon','만화'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','a7458cdd-9f1c-4e7a-9f87-c084f3788f88','do a puzzle','퍼즐을 맞추다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','aa3f5a21-3f22-4ceb-b1de-2b49e13d2c70','make a bracelet','팔찌를 만들다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','bf3f1610-e235-4b57-890b-38b6c948a85f','drama','드라마'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','c98729a3-fd15-49a9-8731-3f0e01f3bc1a','have a party','파티를 하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','d923159d-ed05-4d7f-a22c-f332b042d141','make a card','카드를 만들다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','da795231-8cff-49ad-a2f8-f621ae80785e','nature show','자연 프로그램'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','e231b085-1017-43f5-9f06-a7d124f937bc','go for a walk','산책하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','e5e2c402-58b8-4a45-8fd6-6f63f0c4abca','talk show','토크 쇼'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','e93ded07-7d63-42fb-a135-92f691338bd3','cooking show','요리 프로그램'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','ece45833-f6e5-4796-a4ac-920120774d8c','make a model','모형을 만들다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a921c7ed-4381-4188-b77c-67e049248f3f','f4483543-16ec-494b-9cff-b12c396343d4','send messages','메시지를 보내다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','0b4b297e-7e16-402f-9cc1-eb07e82b042f','be kind','친절하게 대하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','1127049f-2fde-4ed7-b12e-d4fcd62a1e74','by car','자동차로'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','77681797-3121-4d2e-a02c-bb9322c52daa','share','공유하다, 나누다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','785e16f8-c467-4a75-ae40-330997cad566','hallway','복도'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','7c418705-c2c0-4ed9-9032-18a5783ed2cf','teachers'' lounge','교무실'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','8560b5e7-98f2-46da-8476-a43df335a8ec','computer room','컴퓨터실'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','8a37be52-dca1-4a47-9363-74c34a0c6501','listen in class','수업 시간에 듣다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','8b8bf38d-3e2e-4894-88e1-44bddad33c18','by school bus','통학버스로'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','a09214a1-2e2e-43fb-8de0-6f207452d935','art room','미술실'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','a672dd2a-e083-4807-a338-2e6b5bda62f0','run inside','실내에서 뛰다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','bf0cccf9-f91a-49ac-88c9-c3f9a56425cd','on foot','걸어서'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','ce3f7f9e-0c2b-4b05-bba6-90f80e151e61','on public transportation','대중교통으로'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','d0618dc4-643a-4eab-8198-401fcbce3631','shout','소리 지르다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','d69357a9-5eda-499a-b222-098f99003f03','music room','음악실'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','e971f404-f3e7-452d-90e3-d21db3491a21','be on time','시간을 지키다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','f47348a3-508d-49e7-b453-2223e351ac73','field','필드'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','f9174308-54a2-47c2-9142-152865a7c8ba','gym','체육관'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','a92e5ee5-e0d5-48e4-9884-9e32d7e8324e','fe24176d-04a5-4625-9f3f-34701ba1a1f3','cafeteria','급식실'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','1dad0506-2af5-4c1d-8a2e-c303c611308f','tomatoes','토마토'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','20b4712d-827e-42c1-963c-b754833c30ee','measure','측정하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','3c3fb594-c44b-444b-b115-cc6206bc24f1','oil','기름'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','43f15666-8204-485f-b189-6da060bab9a0','flour','밀가루'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','5a9275e6-24e5-43c0-879f-2bcb0be741d8','butter','버터'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','63feb11d-8619-44d6-8d9c-017faaa9cb07','pour','붓다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','8095bb6f-deb5-4d31-b3d1-8bed76c539a4','chili peppers','고추'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','84292d96-c76c-432d-b5aa-0be79acbc342','spices','향신료'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','848e0cc6-b351-4341-a512-8333d6673509','onions','양파'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','9210ed1a-7460-469b-a5e5-a30f6fa4db40','milk','우유'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','92c262ee-c18e-464a-8e8a-5182ac6966d3','serve','제공하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','98a0a82d-0943-4cb9-a5d2-0a3cb288127d','mushrooms','버섯'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','a14a33f8-7313-4acf-9fec-5a774bdc5eec','chop','잘게 썰다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','a25c0f39-53d2-430f-85b0-38b67ecd9bf7','garlic','마늘'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','b6e02769-9b73-4511-938f-3ff964f67fe9','add','더하다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','baf69d73-7909-4341-87fe-786586bf45c2','mix','섞다'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','f1a3c13e-ad2e-4644-86c9-d0fa717b5d25','shrimp','새우'),
('1a591740-46d2-4375-a22e-fb4b5ec6737d','ee9c152d-9d30-495e-be7f-e3428b95c8eb','f693fccf-90f0-4e79-947d-8a979f22d6f4','sugar','설탕');
