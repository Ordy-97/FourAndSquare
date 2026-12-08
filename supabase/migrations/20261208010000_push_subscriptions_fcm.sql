-- Migration: 20261208010000_push_subscriptions_fcm.sql
-- Description: Support FCM native Android push tokens alongside Web Push subscriptions

alter table push_subscriptions
  add column if not exists kind text not null default 'webpush',
  add column if not exists fcm_token text;

alter table push_subscriptions
  alter column p256dh drop not null,
  alter column auth drop not null;

alter table push_subscriptions drop constraint if exists push_subscriptions_kind_check;
alter table push_subscriptions
  add constraint push_subscriptions_kind_check check (kind in ('webpush', 'fcm'));

create unique index if not exists idx_push_subscriptions_fcm_token
  on push_subscriptions (fcm_token)
  where fcm_token is not null;
