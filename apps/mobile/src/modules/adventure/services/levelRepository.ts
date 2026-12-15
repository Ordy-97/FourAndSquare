import { ZodError } from 'zod';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { DEFAULT_CHAPTERS_RAW } from '../data/index.js';
import { applyLot5OverridesToChapter } from '../data/lot5LevelOverrides.js';
import { chapterSchema } from '../model/schema.js';
import type { AdventureLevel, Chapter } from '../model/types.js';

export interface LevelRepository {
  getChapters(): Promise<readonly Chapter[]>;
  getChapter(chapterId: string): Promise<Chapter | null>;
  getLevel(levelId: string): Promise<AdventureLevel | null>;
  getAllLevels(): Promise<readonly AdventureLevel[]>;
}

export function validateChapterJson(raw: unknown): Chapter {
  try {
    return chapterSchema.parse(raw);
  } catch (error: unknown) {
    if (
      error instanceof ZodError ||
      (error &&
        typeof error === 'object' &&
        'issues' in error &&
        Array.isArray((error as ZodError).issues))
    ) {
      const zodErr = error as ZodError;
      const details = zodErr.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
      throw new Error(`Invalid chapter JSON: ${details}`);
    }
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid chapter JSON: ${msg}`);
  }
}

export class LocalLevelRepository implements LevelRepository {
  private cache: readonly Chapter[] | null = null;
  private cacheLot5Flag: boolean | null = null;
  private readonly rawSources: readonly unknown[];

  constructor(rawSources: readonly unknown[] = DEFAULT_CHAPTERS_RAW) {
    this.rawSources = rawSources;
  }

  async getChapters(): Promise<readonly Chapter[]> {
    const lot5Enabled = isFeatureEnabled('squareSizes');
    if (this.cache && this.cacheLot5Flag === lot5Enabled) return this.cache;
    const validated = this.rawSources.map((raw) =>
      applyLot5OverridesToChapter(validateChapterJson(raw), lot5Enabled),
    );
    this.cache = Object.freeze(validated);
    this.cacheLot5Flag = lot5Enabled;
    return this.cache;
  }

  async getChapter(chapterId: string): Promise<Chapter | null> {
    const chapters = await this.getChapters();
    return chapters.find((c) => c.id === chapterId) ?? null;
  }

  async getAllLevels(): Promise<readonly AdventureLevel[]> {
    const chapters = await this.getChapters();
    return chapters.flatMap((c) => c.levels);
  }

  async getLevel(levelId: string): Promise<AdventureLevel | null> {
    const levels = await this.getAllLevels();
    return levels.find((l) => l.id === levelId) ?? null;
  }
}

let defaultRepository: LevelRepository = new LocalLevelRepository();

export function getLevelRepository(): LevelRepository {
  return defaultRepository;
}

export function setLevelRepository(repo: LevelRepository): void {
  defaultRepository = repo;
}
