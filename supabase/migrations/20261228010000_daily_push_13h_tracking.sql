-- Independent tracking for the 13:00 local-time Daily Challenge push notification
alter table public.push_subscriptions
  add column if not exists last_daily_notified_date date,
  add column if not exists last_daily_message_key text;

create index if not exists idx_push_subscriptions_enabled_daily_date
  on public.push_subscriptions (last_daily_notified_date)
  where is_enabled;
