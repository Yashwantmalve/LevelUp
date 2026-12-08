-- Each row belongs to a single authenticated user. The client must supply the
-- user's own UUID; the policies prevent it from accessing any other user's row.
-- This migration is preparation only: it is not applied to a remote project.
create table if not exists public.levelup_user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  revision bigint not null default 0,
  updated_at timestamptz not null default now(),
  constraint levelup_data_object check (jsonb_typeof(data) = 'object')
);

alter table public.levelup_user_data enable row level security;

create policy "Users can read their own LevelUp data"
  on public.levelup_user_data for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own LevelUp data"
  on public.levelup_user_data for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own LevelUp data"
  on public.levelup_user_data for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own LevelUp data"
  on public.levelup_user_data for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.levelup_user_data from anon;
grant select, insert, update, delete on public.levelup_user_data to authenticated;
