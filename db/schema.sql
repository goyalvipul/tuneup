create table if not exists public.tuneup_catalog (id integer primary key check(id=1), data jsonb not null);
create table if not exists public.tuneup_daily (day date not null default current_date, artist text not null, release text not null, platform text not null, hits bigint not null default 1, primary key(day,artist,release,platform));
alter table public.tuneup_catalog enable row level security;
alter table public.tuneup_daily enable row level security;
revoke all on public.tuneup_catalog, public.tuneup_daily from anon, authenticated;
grant select, insert, update on public.tuneup_catalog to service_role;
grant select, insert, update on public.tuneup_daily to service_role;
create or replace function public.tuneup_count(a text,r text,p text) returns void language sql set search_path = public as $$
 insert into public.tuneup_daily(artist,release,platform) values(a,r,p) on conflict(day,artist,release,platform) do update set hits=tuneup_daily.hits+1;
$$;
create or replace function public.tuneup_stats() returns table(artist text,release text,platform text,hits bigint) language sql set search_path=public as $$
 select d.artist,d.release,d.platform,sum(d.hits)::bigint from public.tuneup_daily d where d.day>=current_date-29 group by d.artist,d.release,d.platform order by 4 desc;
$$;
revoke execute on function public.tuneup_count(text,text,text), public.tuneup_stats() from public, anon, authenticated;
grant execute on function public.tuneup_count(text,text,text), public.tuneup_stats() to service_role;
