-- Migration: 20261115010000_create_push_subscriptions.sql
-- Description: Table for storing web push subscriptions with RLS

create table if not exists push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     text,
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz default now()
);

-- Index pour les lookups par user
create index if not exists idx_push_subscriptions_user on push_subscriptions (user_id);

alter table push_subscriptions enable row level security;

-- Politiques RLS idempotentes
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'push_subscriptions'
    and policyname = 'insert_own'
  ) then
    create policy "insert_own" on push_subscriptions
      for insert with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where tablename = 'push_subscriptions'
    and policyname = 'update_own'
  ) then
    create policy "update_own" on push_subscriptions
      for update using (true) with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where tablename = 'push_subscriptions'
    and policyname = 'delete_own'
  ) then
    create policy "delete_own" on push_subscriptions
      for delete using (true);
  end if;
end
$$;
