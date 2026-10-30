import fs from 'node:fs';
import path from 'node:path';

interface LevelStatEntry {
  readonly attempts: number;
  readonly victories: number;
  readonly bestStars: number;
  readonly totalDurationMs: number;
  readonly averageDurationMs: number;
}

interface TesterStats {
  readonly levels: Record<string, LevelStatEntry>;
}

interface LevelAggregate {
  readonly levelId: string;
  readonly testersCount: number;
  readonly firstTryWinRate: number;
  readonly firstTryThreeStarsRate: number;
  readonly medianDurationMs: number;
  readonly avgAttempts: number;
  readonly flags: readonly string[];
}

function resolveFiles(patterns: readonly string[]): string[] {
  const result: string[] = [];
  const baseDirs = [process.cwd(), path.resolve(process.cwd(), '../../')];

  for (const raw of patterns) {
    for (const b of baseDirs) {
      const full = path.resolve(b, raw);
      const dir = path.dirname(full);
      const filePattern = path.basename(full);
      if (!fs.existsSync(dir)) continue;

      if (filePattern.includes('*')) {
        const regex = new RegExp(`^${filePattern.replace(/\*/g, '.*')}$`);
        const files = fs
          .readdirSync(dir)
          .filter((f) => regex.test(f))
          .map((f) => path.join(dir, f));
        result.push(...files);
      } else if (fs.existsSync(full)) {
        result.push(full);
      }
    }
  }
  return Array.from(new Set(result));
}

function computeMedian(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? 0;
  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

function aggregateLevel(levelId: string, entries: readonly LevelStatEntry[]): LevelAggregate {
  const n = entries.length;
  const firstTryWins = entries.filter((e) => e.attempts === 1 && e.victories >= 1).length;
  const firstTry3Stars = entries.filter((e) => e.attempts === 1 && e.bestStars === 3).length;
  const durations = entries.map(
    (e) => e.averageDurationMs || e.totalDurationMs / (e.attempts || 1),
  );
  const totalAttempts = entries.reduce((acc, e) => acc + e.attempts, 0);

  const winRate = n > 0 ? (firstTryWins / n) * 100 : 0;
  const threeStarRate = n > 0 ? (firstTry3Stars / n) * 100 : 0;
  const avgAtt = n > 0 ? totalAttempts / n : 0;

  const flags: string[] = [];
  if (n < 3) flags.push('[DONNÉES INSUFFISANTES]');
  if (winRate > 85 && threeStarRate > 60) flags.push('[TROP FACILE]');
  if (winRate < 35) flags.push('[TROP DIFFICILE]');

  return {
    levelId,
    testersCount: n,
    firstTryWinRate: winRate,
    firstTryThreeStarsRate: threeStarRate,
    medianDurationMs: computeMedian(durations),
    avgAttempts: avgAtt,
    flags,
  };
}

function formatRow(agg: LevelAggregate): string {
  const lvl = agg.levelId.padEnd(10);
  const testers = agg.testersCount.toString().padStart(9);
  const win = `${agg.firstTryWinRate.toFixed(1)}%`.padStart(12);
  const star = `${agg.firstTryThreeStarsRate.toFixed(1)}%`.padStart(10);
  const dur = `${(agg.medianDurationMs / 1000).toFixed(1)}s`.padStart(10);
  const att = agg.avgAttempts.toFixed(2).padStart(10);
  const flagStr = agg.flags.join(' ');
  return `${lvl} ${testers} ${win} ${star} ${dur} ${att}  ${flagStr}`;
}

export function runStatsReport(args: readonly string[]): void {
  const rawArgs = args.length > 0 ? args : ['docs/playtests/*.json'];
  const files = resolveFiles(rawArgs);

  if (files.length === 0) {
    console.error('Aucun fichier de statistiques trouvé pour :', rawArgs.join(' '));
    process.exit(1);
  }

  console.log(`\n=== RAPPORT DES PLAYTESTS (${files.length} fichier(s)) ===`);
  const levelMap = new Map<string, LevelStatEntry[]>();

  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(f, 'utf-8')) as TesterStats;
    for (const [lvlId, stat] of Object.entries(data.levels ?? {})) {
      if (!levelMap.has(lvlId)) levelMap.set(lvlId, []);
      levelMap.get(lvlId)?.push(stat);
    }
  }

  const sortedLevels = Array.from(levelMap.keys()).sort((a, b) => {
    const na = parseInt(a.replace('level-', ''), 10) || 0;
    const nb = parseInt(b.replace('level-', ''), 10) || 0;
    return na - nb;
  });

  console.log('Niveau     Testeurs   Victoire 1er   3★ 1er      Durée med   Tentatives  Drapeaux');
  console.log('-'.repeat(95));

  for (const lvlId of sortedLevels) {
    const entries = levelMap.get(lvlId) ?? [];
    const agg = aggregateLevel(lvlId, entries);
    console.log(formatRow(agg));
  }
  console.log('-'.repeat(95) + '\n');
}

if (process.argv[1]?.endsWith('statsReport.ts') || process.argv[1]?.endsWith('statsReport.js')) {
  runStatsReport(process.argv.slice(2));
}
