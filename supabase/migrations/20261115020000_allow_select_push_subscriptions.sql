-- Migration: 20261115020000_allow_select_push_subscriptions.sql
-- Description: Allow select on push_subscriptions for upsert returning representation

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'push_subscriptions'
    and policyname = 'select_own'
  ) then
    create policy "select_own" on push_subscriptions
      for select using (true);
  end if;
end
$$;
