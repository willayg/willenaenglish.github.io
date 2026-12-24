-- Christmas 2026 announcement: one claim per eligible student and Korean date.
begin;
create table if not exists private.worlds_beyond_christmas_notice_202612 (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 shown_on date not null
);
alter table private.worlds_beyond_christmas_notice_202612 enable row level security;
revoke all on table private.worlds_beyond_christmas_notice_202612 from public, anon, authenticated;
create or replace function private.claim_worlds_beyond_christmas_notice_at_v1(p_now timestamptz)
returns boolean language plpgsql set search_path='' as $fn$
declare
 uid uuid:=auth.uid();
 local_now timestamp:=p_now at time zone 'Asia/Seoul';
 today date:=local_now::date;
 changed integer;
begin
 if local_now < timestamp '2026-12-24 15:00:00' or local_now >= timestamp '2027-01-01 00:00:00' or uid is null then return false; end if;
 if not exists(select 1 from public.profiles p where p.id=uid and p.role='student' and p.approved is true) then return false; end if;
 insert into private.worlds_beyond_christmas_notice_202612 as seen (user_id,shown_on) values(uid,today)
 on conflict (user_id) do update set shown_on=excluded.shown_on where seen.shown_on<excluded.shown_on;
 get diagnostics changed=row_count;
 return changed=1;
end;
$fn$;
revoke all on function private.claim_worlds_beyond_christmas_notice_at_v1(timestamptz) from public, anon, authenticated;
create or replace function private.claim_worlds_beyond_christmas_notice_v1()
returns boolean language sql security definer set search_path='' as $fn$
 select private.claim_worlds_beyond_christmas_notice_at_v1(now());
$fn$;
revoke all on function private.claim_worlds_beyond_christmas_notice_v1() from public, anon, authenticated;
grant execute on function private.claim_worlds_beyond_christmas_notice_v1() to authenticated;
create or replace function public.claim_worlds_beyond_christmas_notice_v1()
returns boolean language sql set search_path='' as $fn$
 select private.claim_worlds_beyond_christmas_notice_v1();
$fn$;
revoke all on function public.claim_worlds_beyond_christmas_notice_v1() from public, anon, authenticated;
grant execute on function public.claim_worlds_beyond_christmas_notice_v1() to authenticated;
commit;
