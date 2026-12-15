-- Include assignments completed early in the teacher's Lesson Log review count.
-- Keep the existing RPC signature, access checks, grants, and all other actions.
do $migration$
declare
  target_function regprocedure := 'public.homework_pilot_v1(text,jsonb)'::regprocedure;
  current_definition text;
  old_predicate constant text := $old$'needs_review',count(*) filter(where state='published' and due_at<=now() and reviewed_at is null)$old$;
  new_predicate constant text := $new$'needs_review',count(*) filter(where state='published' and (complete or due_at<=now()) and reviewed_at is null)$new$;
  old_count integer;
  new_count integer;
begin
  current_definition := pg_get_functiondef(target_function);
  old_count := (length(current_definition)-length(replace(current_definition,old_predicate,'')))/length(old_predicate);
  new_count := (length(current_definition)-length(replace(current_definition,new_predicate,'')))/length(new_predicate);
  if old_count=0 and new_count=1 then
    return;
  end if;
  if old_count<>1 or new_count<>0 then
    raise exception 'Unexpected homework_pilot_v1 review badge definition';
  end if;
  execute replace(current_definition,old_predicate,new_predicate);
end
$migration$;
