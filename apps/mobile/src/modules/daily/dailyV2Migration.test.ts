import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const MIGRATION_PATH = resolve(
  process.cwd(),
  '../../supabase/migrations/20261228000000_daily_v2_telemetry.sql',
);

describe('daily_v2_telemetry SQL migration', () => {
  it('adds nullable puzzle_id, family and hint_used columns and service_role report view', () => {
    const sql = readFileSync(MIGRATION_PATH, 'utf8');
    expect(sql).toMatch(/add column if not exists puzzle_id text/i);
    expect(sql).toMatch(/add column if not exists family text/i);
    expect(sql).toMatch(/add column if not exists hint_used boolean/i);
    expect(sql).toMatch(/p_puzzle_id text default null/i);
    expect(sql).toMatch(/p_family text default null/i);
    expect(sql).toMatch(/p_hint_used boolean default null/i);
    expect(sql).toMatch(/create or replace view public\.daily_difficulty_report/i);
    expect(sql).toMatch(
      /revoke all on public\.daily_difficulty_report from public, anon, authenticated/i,
    );
    expect(sql).toMatch(/grant select on public\.daily_difficulty_report to service_role/i);
  });
});
