-- Migration: 20261217000000_league_system.sql
-- Description: Lot 7 — Weekly division leagues (tables, RLS, atomic RPCs, pg_cron close, RGPD extension)

alter table public.players
  add column if not exists league_division text not null default 'point'
    check (league_division in ('point', 'segment', 'coin', 'carre', 'grille', 'maitre')),
  add column if not exists league_unlocked_divisions text[] not null default '{}'::text[];

create table if not exists public.league_weeks (
  id uuid primary key default gen_random_uuid(),
  week_key text not null unique,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.league_groups (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.league_weeks(id) on delete cascade,
  division text not null check (division in ('point', 'segment', 'coin', 'carre', 'grille', 'maitre')),
  group_number integer not null check (group_number >= 1),
  member_count integer not null default 0 check (member_count >= 0 and member_count <= 20),
  created_at timestamptz not null default now(),
  unique (week_id, division, group_number)
);

create index if not exists idx_league_groups_lookup
  on public.league_groups (week_id, division, member_count, group_number);

create table if not exists public.league_members (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.league_weeks(id) on delete cascade,
  group_id uuid not null references public.league_groups(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  division text not null check (division in ('point', 'segment', 'coin', 'carre', 'grille', 'maitre')),
  points integer not null default 0 check (points >= 0),
  last_points_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  final_rank integer,
  outcome text check (outcome is null or outcome in ('promoted', 'stayed', 'relegated')),
  next_division text check (
    next_division is null or next_division in ('point', 'segment', 'coin', 'carre', 'grille', 'maitre')
  ),
  reward_coins integer not null default 0 check (reward_coins >= 0),
  reward_cosmetic_ids jsonb not null default '[]'::jsonb,
  result_seen_at timestamptz,
  unique (week_id, player_id)
);

create index if not exists idx_league_members_group_rank
  on public.league_members (group_id, points desc, last_points_at asc, joined_at asc);

create index if not exists idx_league_members_player_unseen
  on public.league_members (player_id, week_id)
  where result_seen_at is null;

create table if not exists public.league_events (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  week_id uuid not null references public.league_weeks(id) on delete cascade,
  action_type text not null check (
    action_type in (
      'adventure_win',
      'daily_win',
      'friendly_win',
      'friendly_loss',
      'arena_win',
      'arena_loss',
      'salon_ai_win',
      'expedition_stage',
      'carnet_tier'
    )
  ),
  points integer not null check (points >= 0),
  client_event_id text not null,
  room_id uuid,
  paris_day date not null,
  created_at timestamptz not null default now(),
  unique (player_id, client_event_id)
);

create index if not exists idx_league_events_caps
  on public.league_events (player_id, paris_day, created_at desc);

create or replace function public.is_in_league_group(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.league_members
    where group_id = p_group_id
      and player_id = auth.uid()
  );
$$;

alter table public.league_weeks enable row level security;
alter table public.league_groups enable row level security;
alter table public.league_members enable row level security;
alter table public.league_events enable row level security;

drop policy if exists "league_weeks_select_auth" on public.league_weeks;
create policy "league_weeks_select_auth"
  on public.league_weeks for select
  to authenticated
  using (true);

drop policy if exists "league_groups_select_member" on public.league_groups;
create policy "league_groups_select_member"
  on public.league_groups for select
  to authenticated
  using (public.is_in_league_group(id));

drop policy if exists "league_members_select_group" on public.league_members;
create policy "league_members_select_group"
  on public.league_members for select
  to authenticated
  using (public.is_in_league_group(group_id));

drop policy if exists "league_events_select_own" on public.league_events;
create policy "league_events_select_own"
  on public.league_events for select
  to authenticated
  using (auth.uid() = player_id);

create or replace function public.get_paris_week_bounds(p_ts timestamptz default now())
returns table (
  week_key text,
  starts_at timestamptz,
  ends_at timestamptz,
  paris_day date
)
language plpgsql
stable
set search_path = public
as $$
declare
  v_local timestamp := timezone('Europe/Paris', p_ts);
  v_monday timestamp := date_trunc('week', v_local);
begin
  return query select
    to_char(v_local, 'IYYY-"W"IW'),
    (v_monday at time zone 'Europe/Paris'),
    ((v_monday + interval '7 days') at time zone 'Europe/Paris'),
    v_local::date;
end;
$$;

create or replace function public.league_apply_event_tx(
  p_player_id uuid,
  p_action_type text,
  p_base_points integer,
  p_client_event_id text,
  p_expected_week_key text default null,
  p_room_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_week_key text;
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_paris_day date;
  v_week_id uuid;
  v_week_status text;
  v_division text;
  v_unlocked text[];
  v_existing_points integer;
  v_daily_points integer;
  v_salon_ai_count integer;
  v_hourly_points integer;
  v_hourly_events integer;
  v_awarded integer;
  v_member_id uuid;
  v_group_id uuid;
  v_next_group_num integer;
  v_total_points integer;
  v_joined_new boolean := false;
begin
  if p_player_id is null or nullif(trim(p_client_event_id), '') is null then
    raise exception 'INVALID_LEAGUE_EVENT_INPUT';
  end if;

  insert into public.players (id) values (p_player_id) on conflict (id) do nothing;

  select league_division, league_unlocked_divisions
  into v_division, v_unlocked
  from public.players
  where id = p_player_id
  for update;

  select b.week_key, b.starts_at, b.ends_at, b.paris_day
  into v_week_key, v_starts_at, v_ends_at, v_paris_day
  from public.get_paris_week_bounds(v_now) b;

  if p_expected_week_key is not null and nullif(trim(p_expected_week_key), '') is not null
     and p_expected_week_key <> v_week_key then
    return jsonb_build_object(
      'ok', false,
      'reason', 'week_closed',
      'weekKey', v_week_key
    );
  end if;

  insert into public.league_weeks (week_key, starts_at, ends_at, status)
  values (v_week_key, v_starts_at, v_ends_at, 'open')
  on conflict (week_key) do nothing;

  select id, status into v_week_id, v_week_status
  from public.league_weeks
  where week_key = v_week_key
  for share;

  if v_week_status <> 'open' then
    return jsonb_build_object(
      'ok', false,
      'reason', 'week_closed',
      'weekKey', v_week_key
    );
  end if;

  select points into v_existing_points
  from public.league_events
  where player_id = p_player_id and client_event_id = p_client_event_id;

  if found then
    select points, group_id into v_total_points, v_group_id
    from public.league_members
    where week_id = v_week_id and player_id = p_player_id;

    return jsonb_build_object(
      'ok', true,
      'duplicate', true,
      'joinedNewGroup', false,
      'weekKey', v_week_key,
      'division', v_division,
      'awardedPoints', v_existing_points,
      'totalPoints', coalesce(v_total_points, 0),
      'groupId', v_group_id
    );
  end if;

  select coalesce(sum(points), 0),
         coalesce(count(*) filter (where action_type = 'salon_ai_win'), 0)
  into v_daily_points, v_salon_ai_count
  from public.league_events
  where player_id = p_player_id and paris_day = v_paris_day;

  select coalesce(sum(points), 0), count(*)
  into v_hourly_points, v_hourly_events
  from public.league_events
  where player_id = p_player_id and created_at >= v_now - interval '1 hour';

  if v_hourly_events >= 30 then
    v_awarded := 0;
  elsif p_action_type = 'salon_ai_win' and v_salon_ai_count >= 10 then
    v_awarded := 0;
  else
    v_awarded := least(
      greatest(0, p_base_points),
      greatest(0, 300 - v_daily_points),
      greatest(0, 150 - v_hourly_points)
    );
  end if;

  select id, group_id, points into v_member_id, v_group_id, v_total_points
  from public.league_members
  where week_id = v_week_id and player_id = p_player_id
  for update;

  if v_member_id is null then
    perform pg_advisory_xact_lock(hashtext(v_week_id::text || ':' || v_division));

    select id into v_group_id
    from public.league_groups
    where week_id = v_week_id and division = v_division and member_count < 20
    order by group_number asc
    limit 1
    for update;

    if v_group_id is null then
      select coalesce(max(group_number), 0) + 1 into v_next_group_num
      from public.league_groups
      where week_id = v_week_id and division = v_division;

      insert into public.league_groups (week_id, division, group_number, member_count)
      values (v_week_id, v_division, v_next_group_num, 0)
      returning id into v_group_id;
    end if;

    insert into public.league_members (
      week_id, group_id, player_id, division, points, last_points_at, joined_at
    )
    values (v_week_id, v_group_id, p_player_id, v_division, 0, v_now, v_now)
    returning id, points into v_member_id, v_total_points;

    update public.league_groups
    set member_count = member_count + 1
    where id = v_group_id;

    if v_division = 'point' and not ('point' = any(v_unlocked)) then
      update public.players
      set league_unlocked_divisions = array_append(league_unlocked_divisions, 'point')
      where id = p_player_id;
    end if;

    v_joined_new := true;
  end if;

  insert into public.league_events (
    player_id, week_id, action_type, points, client_event_id, room_id, paris_day, created_at
  )
  values (
    p_player_id, v_week_id, p_action_type, v_awarded, p_client_event_id, p_room_id, v_paris_day, v_now
  );

  update public.league_members
  set points = points + v_awarded,
      last_points_at = case when v_awarded > 0 then v_now else last_points_at end
  where id = v_member_id
  returning points into v_total_points;

  return jsonb_build_object(
    'ok', true,
    'duplicate', false,
    'joinedNewGroup', v_joined_new,
    'weekKey', v_week_key,
    'division', v_division,
    'awardedPoints', v_awarded,
    'totalPoints', v_total_points,
    'groupId', v_group_id
  );
end;
$$;

revoke all on function public.league_apply_event_tx(uuid, text, integer, text, text, uuid) from public, anon, authenticated;
grant execute on function public.league_apply_event_tx(uuid, text, integer, text, text, uuid) to service_role;

create or replace function public.close_expired_league_weeks(p_force_week_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_divs text[] := array['point', 'segment', 'coin', 'carre', 'grille', 'maitre'];
  v_top3_coins integer[] := array[150, 100, 60];
  v_week record;
  v_group record;
  v_member record;
  v_rank integer;
  v_div_idx integer;
  v_promo_count integer;
  v_releg_count integer;
  v_outcome text;
  v_next_div text;
  v_coins integer;
  v_cosmetics jsonb;
  v_unlocked text[];
  v_closed_count integer := 0;
begin
  for v_week in
    select id
    from public.league_weeks
    where status = 'open'
      and (
        (p_force_week_id is null and ends_at <= now())
        or (p_force_week_id is not null and id = p_force_week_id)
      )
    order by starts_at asc
    for update skip locked
  loop
    for v_group in
      select id, division, member_count
      from public.league_groups
      where week_id = v_week.id
      for update
    loop
      v_div_idx := array_position(v_divs, v_group.division);
      v_promo_count := case
        when v_group.division = 'maitre' then 0
        when v_group.division = 'grille' then 3
        else 5
      end;
      v_releg_count := case when v_group.division = 'point' then 0 else 3 end;
      v_rank := 0;

      for v_member in
        select id, player_id, points
        from public.league_members
        where group_id = v_group.id
        order by points desc, last_points_at asc, joined_at asc, player_id asc
      loop
        v_rank := v_rank + 1;

        if v_group.member_count < 8 then
          if v_promo_count > 0 and v_member.points >= 100 then
            v_outcome := 'promoted';
          else
            v_outcome := 'stayed';
          end if;
        else
          if v_promo_count > 0 and v_rank <= v_promo_count and v_member.points > 0 then
            v_outcome := 'promoted';
          elsif v_releg_count > 0 and v_rank > (v_group.member_count - v_releg_count) then
            v_outcome := 'relegated';
          else
            v_outcome := 'stayed';
          end if;
        end if;

        if v_outcome = 'promoted' then
          v_next_div := v_divs[least(6, v_div_idx + 1)];
        elsif v_outcome = 'relegated' then
          v_next_div := v_divs[greatest(1, v_div_idx - 1)];
        else
          v_next_div := v_group.division;
        end if;

        v_coins := case
          when v_member.points > 0 and v_rank <= 3 then v_top3_coins[v_rank]
          else 0
        end;

        select league_unlocked_divisions into v_unlocked
        from public.players
        where id = v_member.player_id
        for update;

        v_cosmetics := '[]'::jsonb;
        if not (v_next_div = any(coalesce(v_unlocked, '{}'::text[]))) then
          v_cosmetics := v_cosmetics || to_jsonb('frame_league_' || v_next_div);
          if v_next_div = 'maitre' then
            v_cosmetics := v_cosmetics || to_jsonb('badge_league_maitre');
          end if;
          v_unlocked := array_append(coalesce(v_unlocked, '{}'::text[]), v_next_div);
        end if;

        update public.players
        set league_division = v_next_div,
            league_unlocked_divisions = v_unlocked
        where id = v_member.player_id;

        update public.league_members
        set final_rank = v_rank,
            outcome = v_outcome,
            next_division = v_next_div,
            reward_coins = v_coins,
            reward_cosmetic_ids = v_cosmetics
        where id = v_member.id;
      end loop;
    end loop;

    update public.league_weeks
    set status = 'closed',
        closed_at = now()
    where id = v_week.id;

    v_closed_count := v_closed_count + 1;
  end loop;

  return jsonb_build_object('closedWeeks', v_closed_count);
end;
$$;

revoke all on function public.close_expired_league_weeks(uuid) from public, anon, authenticated;
grant execute on function public.close_expired_league_weeks(uuid) to service_role;

create or replace function public.league_get_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_week_key text;
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_week_id uuid;
  v_division text := 'point';
  v_unlocked text[] := '{}'::text[];
  v_has_played boolean := false;
  v_group_row record;
  v_members jsonb := '[]'::jsonb;
  v_friends jsonb := '[]'::jsonb;
  v_pending jsonb := null;
begin
  if v_uid is null then
    raise exception 'UNAUTHORIZED';
  end if;

  select league_division, league_unlocked_divisions
  into v_division, v_unlocked
  from public.players
  where id = v_uid;

  v_division := coalesce(v_division, 'point');
  v_unlocked := coalesce(v_unlocked, '{}'::text[]);

  select b.week_key, b.starts_at, b.ends_at
  into v_week_key, v_starts_at, v_ends_at
  from public.get_paris_week_bounds(v_now) b;

  select id into v_week_id from public.league_weeks where week_key = v_week_key;

  select exists (
    select 1 from public.league_members where player_id = v_uid
  ) into v_has_played;

  if v_week_id is not null then
    select lg.id, lg.group_number, lg.division, lg.member_count
    into v_group_row
    from public.league_members lm
    join public.league_groups lg on lg.id = lm.group_id
    where lm.week_id = v_week_id and lm.player_id = v_uid
    limit 1;

    if v_group_row.id is not null then
      select coalesce(jsonb_agg(row_json order by rn), '[]'::jsonb)
      into v_members
      from (
        select
          row_number() over (order by lm.points desc, lm.last_points_at asc, lm.joined_at asc, lm.player_id asc) as rn,
          jsonb_build_object(
            'playerId', lm.player_id,
            'pseudo', pp.pseudo,
            'avatarSeed', pp.avatar_seed,
            'equippedCosmetics', coalesce(pp.equipped_cosmetics, '{}'::jsonb),
            'points', lm.points,
            'rank', row_number() over (order by lm.points desc, lm.last_points_at asc, lm.joined_at asc, lm.player_id asc)
          ) as row_json
        from public.league_members lm
        left join public.player_public pp on pp.id = lm.player_id
        where lm.group_id = v_group_row.id
        limit 20
      ) ranked;
    end if;
  end if;

  if v_group_row.id is null or v_group_row.member_count < 8 then
    with recent_friendly_opponents as (
      select distinct
        case
          when ap_host.auth_user_id = v_uid then ap_guest.auth_user_id
          else ap_host.auth_user_id
        end as friend_auth_id
      from public.arena_rooms ar
      join public.arena_players ap_host on ap_host.id = ar.host_id
      join public.arena_players ap_guest on ap_guest.id = ar.guest_id
      where ar.stake_tier = 'friendly'
        and ar.status = 'finished'
        and ar.finished_at >= v_now - interval '30 days'
        and (ap_host.auth_user_id = v_uid or ap_guest.auth_user_id = v_uid)
    ),
    friend_pool as (
      select friend_auth_id as pid from recent_friendly_opponents where friend_auth_id is not null
      union
      select v_uid as pid
    )
    select coalesce(jsonb_agg(row_json order by rn), '[]'::jsonb)
    into v_friends
    from (
      select
        row_number() over (
          order by coalesce(lm.points, 0) desc, coalesce(lm.last_points_at, v_now) asc, fp.pid asc
        ) as rn,
        jsonb_build_object(
          'playerId', fp.pid,
          'pseudo', pp.pseudo,
          'avatarSeed', pp.avatar_seed,
          'equippedCosmetics', coalesce(pp.equipped_cosmetics, '{}'::jsonb),
          'points', coalesce(lm.points, 0),
          'rank', row_number() over (
            order by coalesce(lm.points, 0) desc, coalesce(lm.last_points_at, v_now) asc, fp.pid asc
          )
        ) as row_json
      from friend_pool fp
      left join public.player_public pp on pp.id = fp.pid
      left join public.league_members lm on lm.week_id = v_week_id and lm.player_id = fp.pid
      limit 20
    ) f_ranked;
  end if;

  select jsonb_build_object(
    'memberId', lm.id,
    'weekKey', lw.week_key,
    'division', lm.division,
    'nextDivision', lm.next_division,
    'finalRank', lm.final_rank,
    'outcome', lm.outcome,
    'rewardCoins', lm.reward_coins,
    'rewardCosmeticIds', lm.reward_cosmetic_ids
  )
  into v_pending
  from public.league_members lm
  join public.league_weeks lw on lw.id = lm.week_id
  where lm.player_id = v_uid
    and lw.status = 'closed'
    and lm.outcome is not null
    and lm.result_seen_at is null
  order by lw.ends_at desc
  limit 1;

  return jsonb_build_object(
    'division', v_division,
    'unlockedDivisions', to_jsonb(v_unlocked),
    'hasPlayedWeek', v_has_played,
    'serverNow', v_now,
    'week', jsonb_build_object(
      'weekKey', v_week_key,
      'startsAt', v_starts_at,
      'endsAt', v_ends_at
    ),
    'group', case
      when v_group_row.id is null then null
      else jsonb_build_object(
        'id', v_group_row.id,
        'groupNumber', v_group_row.group_number,
        'division', v_group_row.division,
        'memberCount', v_group_row.member_count,
        'members', v_members
      )
    end,
    'friendsLeaderboard', v_friends,
    'pendingResult', v_pending
  );
end;
$$;

grant execute on function public.league_get_dashboard() to authenticated;

create or replace function public.league_ack_result(p_member_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or p_member_id is null then return false; end if;
  update public.league_members
  set result_seen_at = now()
  where id = p_member_id
    and player_id = v_uid
    and result_seen_at is null;
  return true;
end;
$$;

grant execute on function public.league_ack_result(uuid) to authenticated;

do $$
begin
  create extension if not exists pg_cron;

  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.unschedule('fourandsquare_close_league_weeks')
    where exists (
      select 1 from cron.job where jobname = 'fourandsquare_close_league_weeks'
    );

    perform cron.schedule(
      'fourandsquare_close_league_weeks',
      '*/5 * * * 0,1',
      $cron$select public.close_expired_league_weeks();$cron$
    );
  end if;
exception
  when others then
    raise notice 'Skipping pg_cron league close schedule: %', sqlerrm;
end
$$;

-- Extend RGPD delete_player_data to league tables (preserving service_role-only ACL)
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
  v_group_id uuid;
begin
  if v_device_id is null and p_player_id is null and p_auth_user_id is null then
    raise exception 'AT_LEAST_ONE_IDENTIFIER_REQUIRED';
  end if;

  if v_target_player_id is null and p_auth_user_id is not null then
    select id into v_target_player_id
    from public.arena_players
    where auth_user_id = p_auth_user_id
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

  if p_auth_user_id is not null then
    delete from public.analytics_events where auth_user_id = p_auth_user_id;

    delete from public.league_events where player_id = p_auth_user_id;
    get diagnostics v_league_events_deleted = row_count;

    for v_group_id in
      delete from public.league_members
      where player_id = p_auth_user_id
      returning group_id
    loop
      update public.league_groups
      set member_count = greatest(0, member_count - 1)
      where id = v_group_id;
    end loop;
    get diagnostics v_league_members_deleted = row_count;

    delete from public.player_saves where player_id = p_auth_user_id;
    get diagnostics v_account_saves_deleted = row_count;

    delete from public.players where id = p_auth_user_id;
    get diagnostics v_accounts_deleted = row_count;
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
    'players_deleted', v_accounts_deleted
  );
end;
$$;

revoke all on function public.delete_player_data(text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_player_data(text, uuid, uuid) to service_role;
