-- Run once in a NEW Supabase project's SQL editor. Safe to rerun.
begin;
create table if not exists public.profiles (
 owner uuid primary key references auth.users(id) on delete cascade,
 handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9_-]{2,23}$'),
 data text not null,
 plan text not null default 'free' check (plan in ('free','pro')),
 published integer not null default 0 check (published in (0,1)),
 updated bigint not null
);
create table if not exists public.events (
 id uuid primary key default gen_random_uuid(),
 handle text not null references public.profiles(handle) on update cascade on delete cascade,
 kind text not null check (kind in ('view','click')),
 day date not null
);
create index if not exists events_handle_kind_idx on public.events(handle,kind);
create table if not exists public.interests (owner uuid primary key references auth.users(id) on delete cascade, requested bigint not null);
create table if not exists public.beta_memberships(owner uuid primary key references auth.users(id) on delete cascade, activated bigint not null);
create table if not exists public.engagement_overrides (owner uuid primary key references auth.users(id) on delete cascade, min_views integer not null default 0 check (min_views between 0 and 1000000000),min_likes integer not null default 0 check (min_likes between 0 and 1000000000),updated bigint not null);
create table if not exists public.profile_likes (owner uuid not null references auth.users(id) on delete cascade,actor text not null,created bigint not null,primary key(owner,actor));
create table if not exists public.profile_presence(owner uuid not null references auth.users(id) on delete cascade, session text not null,last_seen bigint not null,primary key(owner,session));
create index if not exists presence_owner_seen_idx on public.profile_presence(owner,last_seen);
create index if not exists presence_seen_idx on public.profile_presence(last_seen);
create table if not exists public.media(key uuid primary key,owner uuid not null references auth.users(id) on delete cascade,path text not null unique,kind text not null check (kind in ('avatar','background','music','video')),created bigint not null);
create index if not exists media_owner_created_idx on public.media(owner,created);
-- Access only through authenticated server routes. No browser PostgREST table grants.
do $$ declare t text; begin
 foreach t in array array['profiles','events','interests','beta_memberships','engagement_overrides','profile_likes','profile_presence','media'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on table public.%I from anon, authenticated',t);
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('profile-media','profile-media',false,8000000,array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/wav','audio/ogg','audio/mp4','video/mp4','video/webm'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
commit;
