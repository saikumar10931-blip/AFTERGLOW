-- Private, per-account connection state. Tokens are encrypted by the application.
create schema if not exists afterglow_private;
revoke all on schema afterglow_private from public, anon, authenticated;
create table if not exists afterglow_private.spotify_connections (
 owner uuid primary key references auth.users(id) on delete cascade,
 connection_id uuid not null,
 tokens text not null,
 shared boolean not null default false,
 reauth boolean not null default false,
 snapshot text,
 snapshot_at bigint not null default 0,
 next_poll_at bigint not null default 0
);
alter table afterglow_private.spotify_connections enable row level security;
revoke all on table afterglow_private.spotify_connections from public, anon, authenticated;
