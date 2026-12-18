-- Migration: 20261216010000_account_rgpd_lockdown_and_purge.sql
-- Description: Lot 6 — Restrict delete_player_data to service_role (drop 2-arg overload)
--              and schedule daily pg_cron purge of abandoned anonymous accounts (> 30 days).

drop function if exists public.delete_player_data(text, uuid);

revoke all on function public.delete_player_data(text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_player_data(text, uuid, uuid) to service_role;

do $$
begin
  create extension if not exists pg_cron;

  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.unschedule('fourandsquare_purge_abandoned_anon_accounts')
    where exists (
      select 1 from cron.job where jobname = 'fourandsquare_purge_abandoned_anon_accounts'
    );

    perform cron.schedule(
      'fourandsquare_purge_abandoned_anon_accounts',
      '15 3 * * *',
      $cron$
      delete from auth.users
      where is_anonymous = true
        and coalesce(last_sign_in_at, created_at) < now() - interval '30 days';
      $cron$
    );
  end if;
exception
  when others then
    raise notice 'Skipping pg_cron abandoned anonymous purge schedule: %', sqlerrm;
end
$$;
