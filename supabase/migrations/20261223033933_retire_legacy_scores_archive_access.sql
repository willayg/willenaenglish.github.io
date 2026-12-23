-- Archive: retired 2025 games; keep historical rows and owner access.
alter table public."Scores" enable row level security;
drop policy if exists "Allow Insert For All" on public."Scores";
drop policy if exists "Allow select for all" on public."Scores";
revoke all privileges on table public."Scores" from public, anon, authenticated, service_role;
revoke execute on function public.get_high_scores(text) from public, anon, authenticated, service_role;
do $$
begin
  if exists (
    select 1 from (values ('anon'),('authenticated'),('service_role')) as r(role)
    where has_table_privilege(r.role,'public."Scores"','SELECT')
       or has_table_privilege(r.role,'public."Scores"','INSERT')
       or has_function_privilege(r.role,'public.get_high_scores(text)','EXECUTE')
  ) then raise exception 'retired score access still granted'; end if;
end $$;

-- Rollback only if legacy game service is intentionally reinstated:
-- grant all privileges on table public."Scores" to anon, authenticated, service_role;
-- grant execute on function public.get_high_scores(text) to public, anon, authenticated, service_role;
-- create policy "Allow Insert For All" on public."Scores" for insert to public with check (true);
-- create policy "Allow select for all" on public."Scores" for select to public using (true);
