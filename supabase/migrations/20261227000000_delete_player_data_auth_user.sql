-- Migration: 20261227000000_delete_player_data_auth_user.sql
-- Description: Complete RGPD delete_player_data to also delete auth.users, daily_results by
--              auth_user_id, resolve auth_user_id from arena_players, and accurately count rows.

create or replace function public.delete_player_data(
  p_device_id text default null,
  p_player_id uuid default null,
  p_auth_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device_id text := nullif(trim(p_device_id), '');
  v_target_player_id uuid := p_player_id;
  v_target_auth_user_id uuid := p_auth_user_id;
  v_step_count integer := 0;
  v_analytics_deleted integer := 0;
  v_feedback_deleted integer := 0;
  v_push_deleted integer := 0;
  v_daily_deleted integer := 0;
  v_chat_deleted integer := 0;
  v_rooms_host_anonymized integer := 0;
  v_rooms_guest_anonymized integer := 0;
  v_players_deleted integer := 0;
  v_account_saves_deleted integer := 0;
  v_accounts_deleted integer := 0;
  v_league_events_deleted integer := 0;
  v_league_members_deleted integer := 0;
  v_auth_users_deleted integer := 0;
  v_group_id uuid;
begin
  if v_device_id is null and p_player_id is null and p_auth_user_id is null then
    raise exception 'AT_LEAST_ONE_IDENTIFIER_REQUIRED';
  end if;

  if v_target_player_id is null and v_target_auth_user_id is not null then
    select id into v_target_player_id
    from public.arena_players
    where auth_user_id = v_target_auth_user_id
    limit 1;
  end if;

  if v_target_auth_user_id is null and v_target_player_id is not null then
    select auth_user_id into v_target_auth_user_id
    from public.arena_players
    where id = v_target_player_id
      and auth_user_id is not null
    limit 1;
  end if;

  if v_device_id is not null then
    delete from public.analytics_events where device_id = v_device_id;
    get diagnostics v_analytics_deleted = row_count;

    delete from public.feedback_entries where device_id = v_device_id;
    get diagnostics v_feedback_deleted = row_count;

    delete from public.push_subscriptions where device_id = v_device_id;
    get diagnostics v_push_deleted = row_count;

    delete from public.daily_results where device_id = v_device_id;
    get diagnostics v_daily_deleted = row_count;
  end if;

  if v_target_player_id is not null then
    delete from public.arena_chat_messages where sender_id = v_target_player_id;
    get diagnostics v_chat_deleted = row_count;

    update public.arena_rooms
    set host_id = null,
        host_pseudo = 'deleted',
        host_avatar = 'deleted',
        status = case when status in ('waiting', 'ready') then 'cancelled' else status end,
        finished_at = case
          when status in ('waiting', 'ready') then coalesce(finished_at, now())
          else finished_at
        end,
        updated_at = now()
    where host_id = v_target_player_id;
    get diagnostics v_rooms_host_anonymized = row_count;

    update public.arena_rooms
    set guest_id = null,
        guest_pseudo = 'deleted',
        guest_avatar = 'deleted',
        updated_at = now()
    where guest_id = v_target_player_id;
    get diagnostics v_rooms_guest_anonymized = row_count;

    delete from public.arena_players where id = v_target_player_id;
    get diagnostics v_players_deleted = row_count;
  end if;

  if v_target_auth_user_id is not null then
    delete from public.analytics_events where auth_user_id = v_target_auth_user_id;
    get diagnostics v_step_count = row_count;
    v_analytics_deleted := v_analytics_deleted + v_step_count;

    delete from public.daily_results where auth_user_id = v_target_auth_user_id;
    get diagnostics v_step_count = row_count;
    v_daily_deleted := v_daily_deleted + v_step_count;

    delete from public.league_events where player_id = v_target_auth_user_id;
    get diagnostics v_league_events_deleted = row_count;

    for v_group_id in
      delete from public.league_members
      where player_id = v_target_auth_user_id
      returning group_id
    loop
      v_league_members_deleted := v_league_members_deleted + 1;
      update public.league_groups
      set member_count = greatest(0, member_count - 1)
      where id = v_group_id;
    end loop;

    delete from public.player_saves where player_id = v_target_auth_user_id;
    get diagnostics v_account_saves_deleted = row_count;

    delete from public.players where id = v_target_auth_user_id;
    get diagnostics v_accounts_deleted = row_count;

    delete from auth.users where id = v_target_auth_user_id;
    get diagnostics v_auth_users_deleted = row_count;
  end if;

  return jsonb_build_object(
    'analytics_events_deleted', v_analytics_deleted,
    'feedback_entries_deleted', v_feedback_deleted,
    'push_subscriptions_deleted', v_push_deleted,
    'daily_results_deleted', v_daily_deleted,
    'arena_chat_messages_deleted', v_chat_deleted,
    'arena_rooms_host_anonymized', v_rooms_host_anonymized,
    'arena_rooms_guest_anonymized', v_rooms_guest_anonymized,
    'arena_players_deleted', v_players_deleted,
    'league_events_deleted', v_league_events_deleted,
    'league_members_deleted', v_league_members_deleted,
    'player_saves_deleted', v_account_saves_deleted,
    'players_deleted', v_accounts_deleted,
    'auth_users_deleted', v_auth_users_deleted
  );
end;
$$;

revoke all on function public.delete_player_data(text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_player_data(text, uuid, uuid) to service_role;
