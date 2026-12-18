import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST_DIR = resolve(__dirname, '../../../../dist');
const AUDIO_KEYS = [
  'place',
  'square',
  'combo',
  'victory-modal',
  'lose',
  'tap',
  'level-click',
  'dialog-open',
  'star',
] as const;

function ensureDistBuilt(): void {
  const indexHtml = resolve(DIST_DIR, 'index.html');
  if (!existsSync(indexHtml)) {
    execSync('pnpm --filter @fourandsquare/mobile run build', {
      stdio: 'pipe',
      cwd: resolve(__dirname, '../../../../'),
    });
  }
}

function scanDirForString(dir: string, needle: string): string[] {
  const matches: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      matches.push(...scanDirForString(fullPath, needle));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith('.js') || entry.name.endsWith('.html') || entry.name.endsWith('.css'))
    ) {
      const content = readFileSync(fullPath, 'utf8');
      if (content.includes(needle)) {
        matches.push(entry.name);
      }
    }
  }
  return matches;
}

describe('Production Build Artifacts Verification', () => {
  beforeAll(() => {
    ensureDistBuilt();
  });

  it('ensures __FAS_DEBUG__ is absent from the production build output', () => {
    const matches = scanDirForString(DIST_DIR, '__FAS_DEBUG__');
    expect(matches).toEqual([]);
  }, 15_000);

  it('ensures dist/assets contains all hashed audio files', () => {
    const assetsDir = resolve(DIST_DIR, 'assets');
    expect(existsSync(assetsDir)).toBe(true);
    const files = readdirSync(assetsDir);
    for (const key of AUDIO_KEYS) {
      const found = files.some((f) => f.startsWith(`${key}-`) && f.endsWith('.mp3'));
      expect(found, `Expected ${key}-*.mp3 in dist/assets`).toBe(true);
    }
  });
});
