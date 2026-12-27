import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, '../../../../../..');
const MIGRATIONS_DIR = resolve(REPO_ROOT, 'supabase/migrations');
const PUBLIC_DIR = resolve(REPO_ROOT, 'apps/mobile/public');

function loadLatestDeletePlayerDataMigration(): { filename: string; sql: string } {
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();
  let latest: { filename: string; sql: string } | null = null;
  for (const filename of files) {
    const sql = readFileSync(resolve(MIGRATIONS_DIR, filename), 'utf8');
    if (sql.includes('create or replace function public.delete_player_data')) {
      latest = { filename, sql };
    }
  }
  if (!latest) {
    throw new Error('No migration defines public.delete_player_data');
  }
  return latest;
}

describe('RGPD delete_player_data migration', () => {
  const { filename, sql } = loadLatestDeletePlayerDataMigration();

  it('is defined by the latest auth-user deletion migration', () => {
    expect(filename).toBe('20261227000000_delete_player_data_auth_user.sql');
  });

  it('deletes cloud saves, leagues, daily results, analytics, profile, and auth.users in order', () => {
    const leagueMembersIdx = sql.indexOf('delete from public.league_members');
    const playerSavesIdx = sql.indexOf('delete from public.player_saves');
    const playersIdx = sql.indexOf('delete from public.players');
    const authUsersIdx = sql.indexOf('delete from auth.users');

    expect(leagueMembersIdx).toBeGreaterThan(-1);
    expect(playerSavesIdx).toBeGreaterThan(-1);
    expect(playersIdx).toBeGreaterThan(-1);
    expect(authUsersIdx).toBeGreaterThan(-1);
    expect(leagueMembersIdx).toBeLessThan(authUsersIdx);
    expect(playerSavesIdx).toBeLessThan(authUsersIdx);
    expect(playersIdx).toBeLessThan(authUsersIdx);

    expect(sql).toContain(
      'delete from public.league_events where player_id = v_target_auth_user_id',
    );
    expect(sql).toContain('member_count = greatest(0, member_count - 1)');
    expect(sql).toContain('v_league_members_deleted := v_league_members_deleted + 1');
    expect(sql).toContain('delete from public.daily_results where device_id = v_device_id');
    expect(sql).toContain(
      'delete from public.daily_results where auth_user_id = v_target_auth_user_id',
    );
    expect(sql).toContain('delete from public.analytics_events where device_id = v_device_id');
    expect(sql).toContain(
      'delete from public.analytics_events where auth_user_id = v_target_auth_user_id',
    );
    expect(sql).toContain('select auth_user_id into v_target_auth_user_id');
  });

  it('returns deletion counts and restricts execute permission to service_role', () => {
    expect(sql).toContain("'auth_users_deleted', v_auth_users_deleted");
    expect(sql).toContain("'player_saves_deleted', v_account_saves_deleted");
    expect(sql).toContain("'league_members_deleted', v_league_members_deleted");
    expect(sql).toContain("'league_events_deleted', v_league_events_deleted");
    expect(sql).toContain("'players_deleted', v_accounts_deleted");
    expect(sql).toContain('security definer');
    expect(sql).toContain('set search_path = public');
    expect(sql).toContain(
      'revoke all on function public.delete_player_data(text, uuid, uuid) from public, anon, authenticated;',
    );
    expect(sql).toContain(
      'grant execute on function public.delete_player_data(text, uuid, uuid) to service_role;',
    );
  });
});

describe('Privacy policy HTML files (FR & EN)', () => {
  it('updates privacy.html for Google sign-in while keeping the no-ads statement', () => {
    const html = readFileSync(resolve(PUBLIC_DIR, 'privacy.html'), 'utf8');
    expect(html).toContain('27 décembre 2026');
    expect(html).toContain('Compte Google');
    expect(html).toContain(
      'Sans connexion Google, le jeu ne demande ni nom réel ni adresse e-mail.',
    );
    expect(html).toContain("Il n'affiche pas de publicité.");
    expect(html).toContain('Google (connexion facultative)');
    expect(html).toContain('Le compte lié, les sauvegardes en ligne, la participation aux ligues');
  });

  it('updates privacy-en.html for Google sign-in while keeping the no-ads statement', () => {
    const html = readFileSync(resolve(PUBLIC_DIR, 'privacy-en.html'), 'utf8');
    expect(html).toContain('December 27, 2026');
    expect(html).toContain('Google account');
    expect(html).toContain(
      'Without Google sign-in, the game does not ask for your real name or email address.',
    );
    expect(html).toContain('It shows no advertising.');
    expect(html).toContain('Google (optional sign-in)');
    expect(html).toContain('Your linked account, online saves, league participation');
  });
});
