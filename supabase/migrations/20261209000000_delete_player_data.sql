-- Migration: 20261209000000_delete_player_data.sql
-- Description: RGPD deletion/anonymization RPC delete_player_data(device_id, player_id) restricted to service_role

alter table public.arena_rooms alter column host_id drop not null;

alter table public.arena_rooms drop constraint if exists arena_rooms_host_id_fkey;
alter table public.arena_rooms
  add constraint arena_rooms_host_id_fkey
  foreign key (host_id) references public.arena_players(id) on delete set null;

alter table public.arena_rooms drop constraint if exists arena_rooms_guest_id_fkey;
alter table public.arena_rooms
  add constraint arena_rooms_guest_id_fkey
  foreign key (guest_id) references public.arena_players(id) on delete set null;

alter table public.arena_chat_messages drop constraint if exists arena_chat_messages_sender_id_fkey;
alter table public.arena_chat_messages
  add constraint arena_chat_messages_sender_id_fkey
  foreign key (sender_id) references public.arena_players(id) on delete cascade;

create or replace function public.delete_player_data(
  p_device_id text default null,
  p_player_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device_id text := nullif(trim(p_device_id), '');
  v_analytics_deleted integer := 0;
  v_feedback_deleted integer := 0;
  v_push_deleted integer := 0;
  v_daily_deleted integer := 0;
  v_chat_deleted integer := 0;
  v_rooms_host_anonymized integer := 0;
  v_rooms_guest_anonymized integer := 0;
  v_players_deleted integer := 0;
begin
  if v_device_id is null and p_player_id is null then
    raise exception 'AT_LEAST_ONE_IDENTIFIER_REQUIRED';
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

  if p_player_id is not null then
    delete from public.arena_chat_messages where sender_id = p_player_id;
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
    where host_id = p_player_id;
    get diagnostics v_rooms_host_anonymized = row_count;

    update public.arena_rooms
    set guest_id = null,
        guest_pseudo = 'deleted',
        guest_avatar = 'deleted',
        updated_at = now()
    where guest_id = p_player_id;
    get diagnostics v_rooms_guest_anonymized = row_count;

    delete from public.arena_players where id = p_player_id;
    get diagnostics v_players_deleted = row_count;
  end if;

  return jsonb_build_object(
    'analytics_events_deleted', v_analytics_deleted,
    'feedback_entries_deleted', v_feedback_deleted,
    'push_subscriptions_deleted', v_push_deleted,
    'daily_results_deleted', v_daily_deleted,
    'arena_chat_messages_deleted', v_chat_deleted,
    'arena_rooms_host_anonymized', v_rooms_host_anonymized,
    'arena_rooms_guest_anonymized', v_rooms_guest_anonymized,
    'arena_players_deleted', v_players_deleted
  );
end;
$$;

revoke all on function public.delete_player_data(text, uuid) from public, anon, authenticated;
grant execute on function public.delete_player_data(text, uuid) to service_role;
