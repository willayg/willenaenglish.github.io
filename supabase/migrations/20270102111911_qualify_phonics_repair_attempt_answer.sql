-- Qualify the attempt column because the grader has a local answer variable.
do $fix$
declare body text; src_hash text;
begin
 select pg_get_functiondef(oid),md5(prosrc) into body,src_hash from pg_proc
  where oid='private.phonics_stage_game_v2(text,text,integer,uuid,jsonb)'::regprocedure;
 if src_hash is distinct from '82447701f442c39c207141e17c2ff9a5' then raise exception 'Unexpected repair RPC';end if;
 execute replace(body, 'and word=r.task_key and answer=''t''', 'and word=r.task_key and progress_attempts.answer=''t''');
end $fix$;
