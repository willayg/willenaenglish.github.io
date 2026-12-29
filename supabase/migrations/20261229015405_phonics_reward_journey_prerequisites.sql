-- School reward runs must respect the same order as the student journey.
-- Status and submissions for already-issued runs are unaffected.
create or replace function public.phonics_game_v1(
 p_action text,p_realm text default null,p_run uuid default null,p_events jsonb default null,p_restart boolean default false
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare journey jsonb;
begin
 if p_action='start' and p_realm='lost-isles' then
  journey:=private.phonics_journey_v1(array[]::text[]);
  if not (coalesce(journey->'worlds','[]'::jsonb) ? 'bridge') then
   raise exception 'Finish the previous adventures before starting Lost Isles' using errcode='42501';
  end if;
 end if;
 return private.phonics_game_v1(p_action,p_realm,p_run,p_events,p_restart);
end;
$$;
revoke all on function public.phonics_game_v1(text,text,uuid,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.phonics_game_v1(text,text,uuid,jsonb,boolean) to authenticated;
