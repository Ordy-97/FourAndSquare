-- Migration: 20261129000000_upgrade_push_notifications.sql
-- Description: Contextual push retention state, local-hour 17:00 scheduling, and hourly pg_cron trigger

alter table push_subscriptions
  add column if not exists device_id text,
  add column if not exists locale text not null default 'fr',
  add column if not exists timezone text not null default 'Europe/Paris',
  add column if not exists utc_offset_minutes integer not null default 60,
  add column if not exists preferred_hour smallint not null default 17,
  add column if not exists is_enabled boolean not null default true,
  add column if not exists last_played_at timestamptz not null default now(),
  add column if not exists last_notified_at timestamptz,
  add column if not exists last_message_key text,
  add column if not exists current_level integer not null default 1,
  add column if not exists win_streak integer not null default 0,
  add column if not exists lives integer not null default 5,
  add column if not exists is_arena_unlocked boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

alter table push_subscriptions drop constraint if exists push_subscriptions_locale_check;
alter table push_subscriptions
  add constraint push_subscriptions_locale_check check (locale in ('fr', 'en'));

alter table push_subscriptions drop constraint if exists push_subscriptions_preferred_hour_check;
alter table push_subscriptions
  add constraint push_subscriptions_preferred_hour_check check (preferred_hour between 0 and 23);

create unique index if not exists idx_push_subscriptions_device_id
  on push_subscriptions (device_id)
  where device_id is not null;

create index if not exists idx_push_subscriptions_enabled_hour
  on push_subscriptions (is_enabled, preferred_hour);

do $$
begin
  create extension if not exists pg_cron;
  create extension if not exists pg_net;

  if exists (select 1 from pg_namespace where nspname = 'cron')
     and exists (select 1 from pg_namespace where nspname = 'net') then
    perform cron.unschedule('fourandsquare_hourly_push_reminders')
    where exists (
      select 1 from cron.job where jobname = 'fourandsquare_hourly_push_reminders'
    );

    perform cron.schedule(
      'fourandsquare_hourly_push_reminders',
      '0 * * * *',
      $cron$
      select net.http_post(
        url := 'https://qsponkntqcoiaofgupfo.supabase.co/functions/v1/send-push',
        headers := '{"Content-Type":"application/json"}'::jsonb,
        body := '{"mode":"scheduled"}'::jsonb
      );
      $cron$
    );
  end if;
exception
  when others then
    raise notice 'Skipping pg_cron/pg_net auto-schedule: %', sqlerrm;
end
$$;
