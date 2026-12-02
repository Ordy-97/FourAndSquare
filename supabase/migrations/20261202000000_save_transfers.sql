-- Migration: 20261202000000_save_transfers.sql
-- Description: Ephemeral single-use PWA save transfers with hourly rate-limit tracking and pg_cron purge

create table if not exists public.save_transfers (
  id           uuid primary key default gen_random_uuid(),
  code_hash    text not null unique,
  device_hash  text not null,
  payload      jsonb not null,
  payload_size integer not null check (payload_size > 0 and payload_size <= 65536),
  expires_at   timestamptz not null,
  consumed_at  timestamptz,
  created_at   timestamptz not null default now()
);

create index if not exists idx_save_transfers_expires_at
  on public.save_transfers (expires_at);

create index if not exists idx_save_transfers_device_created
  on public.save_transfers (device_hash, created_at desc);

alter table public.save_transfers enable row level security;

create table if not exists public.save_transfer_attempts (
  id          uuid primary key default gen_random_uuid(),
  device_hash text not null,
  action      text not null check (action in ('create', 'redeem')),
  created_at  timestamptz not null default now()
);

create index if not exists idx_save_transfer_attempts_lookup
  on public.save_transfer_attempts (device_hash, action, created_at desc);

alter table public.save_transfer_attempts enable row level security;

do $$
begin
  create extension if not exists pg_cron;

  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.unschedule('fourandsquare_purge_expired_save_transfers')
    where exists (
      select 1 from cron.job where jobname = 'fourandsquare_purge_expired_save_transfers'
    );

    perform cron.schedule(
      'fourandsquare_purge_expired_save_transfers',
      '15 * * * *',
      $cron$
      delete from public.save_transfers
      where expires_at < now()
         or (consumed_at is not null and consumed_at < now() - interval '1 hour');
      delete from public.save_transfer_attempts
      where created_at < now() - interval '2 hours';
      $cron$
    );
  end if;
exception
  when others then
    raise notice 'Skipping pg_cron save_transfers purge schedule: %', sqlerrm;
end
$$;
