import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MotifId, StarSlotsConfig } from '../src/index.js';
import { MOTIF_IDS } from '../src/index.js';
import { measureMotifRates, pickMotifForLevel } from './assignStarSlotsSim.js';

interface RawChapterFile {
  readonly id: string;
  readonly number: number;
  readonly levels: Array<{
    readonly id: string;
    readonly number: number;
    readonly pacing?: string;
    readonly config: Record<string, unknown>;
  }>;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../../apps/mobile/src/modules/adventure/data');
const MIN_STAR_SLOTS_LEVEL = 3;

function buildChallenge(config: Record<string, unknown>): StarSlotsConfig['challenge'] {
  const stars = config.stars as { metric?: string; three?: number } | undefined;
  if (stars && typeof stars.three === 'number') {
    const metric = stars.metric === 'seconds' || stars.metric === 'margin' ? stars.metric : 'moves';
    return { kind: metric, value: stars.three };
  }
  return { kind: 'noBonus' };
}

function assignForChapter(filePath: string, motifTotals: Record<MotifId, number>): number {
  const chapter = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as RawChapterFile;
  let assigned = 0;
  for (const level of chapter.levels) {
    if (level.number < MIN_STAR_SLOTS_LEVEL) {
      delete level.config.starSlots;
      continue;
    }
    const { wins, rates, cfg } = measureMotifRates(level.config, level.number);
    const motif = pickMotifForLevel(cfg, rates, wins, level.number);
    const challenge = buildChallenge(level.config);
    level.config.starSlots = { motif, challenge };
    motifTotals[motif] += 1;
    assigned += 1;
    console.log(
      `Lvl ${String(level.number).padStart(2)}: motif=${motif.padEnd(8)} (${Math.round(rates[motif] * 100)}%) challenge=${challenge.kind}:${challenge.value ?? '-'}`,
    );
  }
  fs.writeFileSync(filePath, `${JSON.stringify(chapter, null, 2)}\n`, 'utf-8');
  return assigned;
}

function run(): void {
  const motifTotals = Object.fromEntries(MOTIF_IDS.map((id) => [id, 0])) as Record<MotifId, number>;
  let totalAssigned = 0;
  for (let ch = 1; ch <= 8; ch += 1) {
    const filePath = path.join(DATA_DIR, `chapter-${ch}.json`);
    if (fs.existsSync(filePath)) {
      totalAssigned += assignForChapter(filePath, motifTotals);
    }
  }
  console.log(`\nAssigned starSlots to ${totalAssigned} levels.`);
  console.log('Motif distribution:', motifTotals);
}

run();
