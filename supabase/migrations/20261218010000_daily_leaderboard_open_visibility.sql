-- Open daily_get_leaderboard to all solved results (including guest/legacy same-day
-- rows without auth_user_id or total_time_ms), match isMe by auth_user_id OR device_id,
-- and include equippedCosmetics from player_identity.

drop function if exists public.daily_get_leaderboard(date, integer);

create or replace function public.daily_get_leaderboard(
  p_date date default null,
  p_limit integer default 50,
  p_device_id text default null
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
  v_device text := case when p_device_id is not null and length(p_device_id) >= 8 then p_device_id else null end;
  v_total integer := 0;
  v_entries jsonb := '[]'::jsonb;
  v_me jsonb := null;
  v_has_pseudo boolean := false;
begin
  select
    count(*)::integer,
    coalesce(jsonb_agg(s.entry order by s.rnk) filter (where s.rnk <= v_limit), '[]'::jsonb),
    (array_agg(s.entry order by s.rnk) filter (where s.is_me))[1]
  into v_total, v_entries, v_me
  from (
    select
      r.rnk,
      r.is_me,
      jsonb_build_object(
        'rank', r.rnk,
        'pseudo', pi.pseudo,
        'avatarSeed', pi.avatar_seed,
        'equippedCosmetics', coalesce(pi.equipped_cosmetics, '{}'::jsonb),
        'attempts', r.attempts,
        'totalTimeMs', coalesce(r.total_time_ms, 0),
        'moves', r.moves,
        'stars', r.stars,
        'isMe', r.is_me
      ) as entry
    from (
      select
        dr.auth_user_id,
        dr.attempts,
        dr.total_time_ms,
        dr.moves,
        dr.stars,
        coalesce(
          (v_uid is not null and dr.auth_user_id = v_uid)
          or (v_device is not null and dr.device_id = v_device),
          false
        ) as is_me,
        row_number() over (
          order by
            dr.attempts asc,
            (dr.total_time_ms is null) asc,
            coalesce(dr.total_time_ms, 2147483647) asc,
            dr.created_at asc,
            dr.id asc
        ) as rnk
      from public.daily_results dr
      where dr.daily_date = v_date
        and dr.solved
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

revoke all on function public.daily_get_leaderboard(date, integer, text) from public;
grant execute on function public.daily_get_leaderboard(date, integer, text) to anon, authenticated;
