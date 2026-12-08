import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const MOBILE_ROOT = resolve(SCRIPT_DIR, '..');
const ANDROID_DIR = resolve(MOBILE_ROOT, 'android');

function resolveWinFallback(
  current: string | undefined,
  localAppData: string | undefined,
  segments: readonly string[],
): string | undefined {
  if (current || process.platform !== 'win32' || !localAppData) return current;
  const candidate = resolve(localAppData, ...segments);
  return existsSync(candidate) ? candidate : undefined;
}

function resolveEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  env.JAVA_HOME = resolveWinFallback(env.JAVA_HOME, env.LOCALAPPDATA, ['jdk-21']);
  env.ANDROID_HOME = resolveWinFallback(env.ANDROID_HOME, env.LOCALAPPDATA, ['Android', 'Sdk']);
  if (process.platform === 'win32' && !env.GRADLE_OPTS?.includes('trustStoreType')) {
    env.GRADLE_OPTS = `${env.GRADLE_OPTS ?? ''} -Djavax.net.ssl.trustStoreType=WINDOWS-ROOT`.trim();
  }
  return env;
}

function runCommand(
  cmd: string,
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
): void {
  const res = spawnSync(cmd, args, {
    cwd,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function main(): void {
  const task = process.argv[2] ?? 'bundleRelease';
  const env = resolveEnv();
  const gradleCmd = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  runCommand(gradleCmd, [task], ANDROID_DIR, env);
}

main();
