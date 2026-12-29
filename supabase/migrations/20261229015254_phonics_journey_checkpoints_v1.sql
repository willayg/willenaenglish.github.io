-- Per-account adventure checkpoints. These are practice navigation only.
-- No school reward balance is updated by this function. Lost Isles remains
-- verified by phonics_game_v1, not by client checkpoint claims.
create table if not exists private.phonics_journey_progress_v1 (
 student_id uuid not null references public.profiles(id) on delete cascade,
 realm text not null,
 stage smallint not null check (stage between 1 and 5),
 completed_at timestamptz not null default now(),
 primary key(student_id,realm,stage)
);
alter table private.phonics_journey_progress_v1 enable row level security;
revoke all on private.phonics_journey_progress_v1 from public,anon,authenticated;
create or replace function private.phonics_journey_v1(p_stages text[] default array[]::text[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); p_role text;
 ordered constant text[]:=array['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','lost-isles','tombs','echo-long','whisper','windcliff','alien','echo-review'];
 five constant text[]:=array['short-a','short-e','short-i','short-o','short-u','long-a','long-i','long-o','long-u','whisper','windcliff'];
 r text; n int; max_stage int; completed text[]:=array[]::text[]; checkpoints text[]:=array[]::text[];
begin
 select role into p_role from public.profiles where id=u and approved is true and role in ('student','teacher','admin','agents');
 if not found then raise exception 'Approved Willena account required' using errcode='42501'; end if;
 if coalesce(cardinality(p_stages),0)>150 then raise exception 'Too many checkpoints' using errcode='22023'; end if;
 if p_role<>'student' then return jsonb_build_object('success',true,'account',jsonb_build_object('id',u),'worlds',completed,'stages',checkpoints); end if;
 perform pg_advisory_xact_lock(hashtextextended('phonics-journey-v1:'||u::text,0));
 -- Accept only a contiguous ordered prefix. Existing completed school runs
 -- determine the Lost Isles checkpoint, which cannot be forged via this RPC.
 <<course>>
 foreach r in array ordered loop
  if r='lost-isles' then
   if exists(select 1 from private.phonics_runs_v1 where student_id=u and realm=r and status='complete') then
    completed:=array_append(completed,r);
    for n in 1..5 loop checkpoints:=array_append(checkpoints,r||':'||n); end loop;
    continue;
   else exit course; end if;
  end if;
  max_stage:=case when r=any(five) then 5 when r in ('echo-long','echo-review') then 4 else 1 end;
  for n in 1..max_stage loop
   if not exists(select 1 from private.phonics_journey_progress_v1 where student_id=u and realm=r and stage=n) then
    if (r||':'||n)=any(coalesce(p_stages,array[]::text[])) then
     insert into private.phonics_journey_progress_v1(student_id,realm,stage) values(u,r,n) on conflict do nothing;
    else exit course; end if;
   end if;
   checkpoints:=array_append(checkpoints,r||':'||n);
  end loop;
  completed:=array_append(completed,r);
 end loop course;
 return jsonb_build_object('success',true,'account',jsonb_build_object('id',u),'worlds',completed,'stages',checkpoints);
end;
$$;
revoke all on function private.phonics_journey_v1(text[]) from public,anon,authenticated;
grant execute on function private.phonics_journey_v1(text[]) to authenticated;
create or replace function public.phonics_journey_v1(p_stages text[] default array[]::text[])
returns jsonb language sql security invoker set search_path='' as $$
 select private.phonics_journey_v1(p_stages)
$$;
revoke all on function public.phonics_journey_v1(text[]) from public,anon,authenticated;
grant execute on function public.phonics_journey_v1(text[]) to authenticated;
