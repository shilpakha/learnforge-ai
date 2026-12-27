begin;
create table public.courses (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 created_at timestamptz not null default now(),
 content jsonb not null,
 progress jsonb not null default '{}'
);
create index on public.courses(user_id,created_at desc);
alter table public.courses enable row level security;
revoke all on public.courses from anon, authenticated;
grant select, delete, insert(content), update(progress) on public.courses to authenticated;
create policy own on public.courses for all to authenticated
using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

create table public.daily_usage (
 user_id uuid references auth.users on delete cascade,
 day date default current_date,
 attempts int default 1,
 primary key(user_id,day)
);
alter table public.daily_usage enable row level security;
revoke all on public.daily_usage from anon, authenticated;
create function public.reserve_generation() returns boolean
language plpgsql security definer set search_path='' as $$
begin
 insert into public.daily_usage(user_id) values(auth.uid())
 on conflict(user_id,day) do update set attempts=public.daily_usage.attempts+1
 where public.daily_usage.attempts<3;
 return found;
end;
$$;
revoke all on function public.reserve_generation() from public,anon;
grant execute on function public.reserve_generation() to authenticated;
commit;
