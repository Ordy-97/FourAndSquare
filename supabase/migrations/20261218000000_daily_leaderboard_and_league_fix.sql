-- Lot 7.1 / Lot 4.1
-- 1) Fix league_get_dashboard: referencing an unassigned PL/pgSQL record raised
--    "record v_group_row is not assigned yet" (HTTP 500) for any player without a group.
-- 2) Unified player identity (single reusable join: players OR arena_players by auth uid).
-- 3) Global Daily Challenge leaderboard (attempts, then total time).

-- ---------------------------------------------------------------------------
-- 2) player_identity: one canonical join used by league AND daily leaderboards
-- ---------------------------------------------------------------------------
create or replace view public.player_identity
with (security_invoker = false) as
select
  au.id as id,
  coalesce(nullif(btrim(p.pseudo), ''), nullif(btrim(ap.pseudo), '')) as pseudo,
  coalesce(nullif(btrim(p.avatar_seed), ''), nullif(btrim(ap.avatar_seed), '')) as avatar_seed,
  coalesce(p.equipped_cosmetics, '{}'::jsonb) as equipped_cosmetics
from (
  select id from public.players
  union
  select auth_user_id from public.arena_players where auth_user_id is not null
) au
left join public.players p on p.id = au.id
left join lateral (
  select a.pseudo, a.avatar_seed
  from public.arena_players a
  where a.auth_user_id = au.id
  order by a.updated_at desc
  limit 1
) ap on true;

revoke all on public.player_identity from public, anon, authenticated;

create or replace view public.player_public
with (security_invoker = false) as
select id, pseudo, avatar_seed, equipped_cosmetics
from public.player_identity;

grant select on public.player_public to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 1) league_get_dashboard without PL/pgSQL record variable
-- ---------------------------------------------------------------------------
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
  v_group_id uuid;
  v_group_number integer;
  v_group_division text;
  v_group_member_count integer;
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
    into v_group_id, v_group_number, v_group_division, v_group_member_count
    from public.league_members lm
    join public.league_groups lg on lg.id = lm.group_id
    where lm.week_id = v_week_id and lm.player_id = v_uid
    limit 1;

    if v_group_id is not null then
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
        where lm.group_id = v_group_id
        limit 20
      ) ranked;
    end if;
  end if;

  if v_group_id is null or coalesce(v_group_member_count, 0) < 8 then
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
      when v_group_id is null then null
      else jsonb_build_object(
        'id', v_group_id,
        'groupNumber', v_group_number,
        'division', v_group_division,
        'memberCount', v_group_member_count,
        'members', v_members
      )
    end,
    'friendsLeaderboard', v_friends,
    'pendingResult', v_pending
  );
end;
$$;

grant execute on function public.league_get_dashboard() to authenticated;

-- ---------------------------------------------------------------------------
-- 3) Daily Challenge global leaderboard
-- ---------------------------------------------------------------------------
alter table public.daily_results
  add column if not exists total_time_ms integer
    check (total_time_ms is null or total_time_ms between 1 and 86400000),
  add column if not exists auth_user_id uuid references auth.users(id) on delete cascade;

create unique index if not exists daily_results_date_auth_user_unique
  on public.daily_results (daily_date, auth_user_id)
  where auth_user_id is not null;

create index if not exists daily_results_leaderboard_idx
  on public.daily_results (daily_date, attempts, total_time_ms)
  where solved and auth_user_id is not null and total_time_ms is not null;

-- Idempotent submit for signed-in AND signed-out players. First result per device/day
-- wins; a later call only fills auth_user_id / total_time_ms when they were missing.
create or replace function public.daily_submit_result(
  p_date date,
  p_device_id text,
  p_moves integer,
  p_stars integer,
  p_attempts integer,
  p_total_time_ms integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_time integer;
  v_link uuid := v_uid;
begin
  if p_date is null or p_date < v_today - 1 or p_date > v_today + 1 then
    raise exception 'INVALID_DATE';
  end if;
  if p_device_id is null or length(p_device_id) < 8 or length(p_device_id) > 128 then
    raise exception 'INVALID_DEVICE';
  end if;
  if p_moves is null or p_moves not between 1 and 500
     or p_stars is null or p_stars not between 1 and 3
     or p_attempts is null or p_attempts not between 1 and 500 then
    raise exception 'INVALID_RESULT';
  end if;

  v_time := case when p_total_time_ms between 1 and 86400000 then p_total_time_ms else null end;

  if v_uid is not null and exists (
    select 1 from public.daily_results
    where daily_date = p_date and auth_user_id = v_uid and device_id <> p_device_id
  ) then
    v_link := null;
  end if;

  insert into public.daily_results (
    daily_date, device_id, solved, moves, stars, attempts, total_time_ms, auth_user_id
  )
  values (p_date, p_device_id, true, p_moves, p_stars, p_attempts, v_time, v_link)
  on conflict (daily_date, device_id) do update set
    auth_user_id = coalesce(public.daily_results.auth_user_id, excluded.auth_user_id),
    total_time_ms = coalesce(public.daily_results.total_time_ms, excluded.total_time_ms);

  return jsonb_build_object('ok', true, 'ranked', v_link is not null and v_time is not null);
end;
$$;

revoke all on function public.daily_submit_result(date, text, integer, integer, integer, integer)
  from public;
grant execute on function public.daily_submit_result(date, text, integer, integer, integer, integer)
  to anon, authenticated;

-- Ranking logic: fewer attempts first, then lower cumulated solving time, then earliest.
create or replace function public.daily_get_leaderboard(
  p_date date default null,
  p_limit integer default 50
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_date date := coalesce(p_date, (now() at time zone 'utc')::date);
  v_uid uuid := auth.uid();
  v_limit integer := least(greatest(coalesce(p_limit, 50), 1), 100);
  v_total integer := 0;
  v_entries jsonb := '[]'::jsonb;
  v_me jsonb := null;
  v_has_pseudo boolean := false;
begin
  select
    count(*)::integer,
    coalesce(jsonb_agg(s.entry order by s.rnk) filter (where s.rnk <= v_limit), '[]'::jsonb),
    (array_agg(s.entry) filter (where s.is_me))[1]
  into v_total, v_entries, v_me
  from (
    select
      r.rnk,
      coalesce(r.auth_user_id = v_uid, false) as is_me,
      jsonb_build_object(
        'rank', r.rnk,
        'pseudo', pi.pseudo,
        'avatarSeed', pi.avatar_seed,
        'attempts', r.attempts,
        'totalTimeMs', r.total_time_ms,
        'moves', r.moves,
        'stars', r.stars,
        'isMe', coalesce(r.auth_user_id = v_uid, false)
      ) as entry
    from (
      select
        dr.auth_user_id, dr.attempts, dr.total_time_ms, dr.moves, dr.stars,
        row_number() over (
          order by dr.attempts asc, dr.total_time_ms asc, dr.created_at asc, dr.id asc
        ) as rnk
      from public.daily_results dr
      where dr.daily_date = v_date
        and dr.solved
        and dr.auth_user_id is not null
        and dr.total_time_ms is not null
    ) r
    left join public.player_identity pi on pi.id = r.auth_user_id
  ) s;

  if v_uid is not null then
    select coalesce((select pi.pseudo is not null from public.player_identity pi where pi.id = v_uid), false)
    into v_has_pseudo;
  end if;

  return jsonb_build_object(
    'date', v_date,
    'totalCount', coalesce(v_total, 0),
    'entries', v_entries,
    'me', v_me,
    'signedIn', v_uid is not null,
    'hasPseudo', v_has_pseudo,
    'serverNow', now()
  );
end;
$$;

revoke all on function public.daily_get_leaderboard(date, integer) from public;
grant execute on function public.daily_get_leaderboard(date, integer) to anon, authenticated;
