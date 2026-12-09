import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type BumpKind = 'patch' | 'minor' | 'major';

interface PackageJson {
  version: string;
}

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const MOBILE_ROOT = resolve(SCRIPT_DIR, '..');
const PKG_PATH = resolve(MOBILE_ROOT, 'package.json');
const ANDROID_DIR = resolve(MOBILE_ROOT, 'android');
const VERSION_PROPS_PATH = resolve(ANDROID_DIR, 'version.properties');

function parseSemver(version: string): [number, number, number] {
  const clean = version.split('-')[0] ?? '0.1.0';
  const parts = clean.split('.').map((n) => Number.parseInt(n, 10));
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function bumpSemver(version: string, kind: BumpKind): string {
  const [major, minor, patch] = parseSemver(version);
  if (kind === 'major') return `${major + 1}.0.0`;
  if (kind === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export function computeVersionCode(version: string): number {
  const [major, minor, patch] = parseSemver(version);
  return Math.max(1, major * 10000 + minor * 100 + patch);
}

function readBumpArg(): BumpKind | null {
  const arg = process.argv.find((a) => a.startsWith('--bump='));
  if (!arg) return null;
  const val = arg.slice('--bump='.length);
  if (val === 'patch' || val === 'minor' || val === 'major') return val;
  throw new Error(`Unsupported bump kind: ${val}`);
}

function main(): void {
  const pkgRaw = readFileSync(PKG_PATH, 'utf8');
  const pkg = JSON.parse(pkgRaw) as PackageJson;
  const bump = readBumpArg();
  const nextVersion = bump ? bumpSemver(pkg.version, bump) : pkg.version;

  if (bump && nextVersion !== pkg.version) {
    const updated = pkgRaw.replace(`"version": "${pkg.version}"`, `"version": "${nextVersion}"`);
    writeFileSync(PKG_PATH, updated, 'utf8');
  }

  const versionCode = computeVersionCode(nextVersion);
  if (existsSync(ANDROID_DIR)) {
    const props = [
      '# Auto-generated from apps/mobile/package.json by scripts/syncAndroidVersion.ts',
      `VERSION_CODE=${versionCode}`,
      `VERSION_NAME=${nextVersion}`,
      '',
    ].join('\n');
    writeFileSync(VERSION_PROPS_PATH, props, 'utf8');
  }

  console.log(`Android version synced: ${nextVersion} (versionCode=${versionCode})`);
}

main();
