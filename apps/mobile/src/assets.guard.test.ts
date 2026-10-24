import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

function findProjectRoot(startDir: string): string {
  let current = resolve(startDir);
  while (!existsSync(join(current, 'docs', 'ASSETS.md'))) {
    const parent = resolve(current, '..');
    if (parent === current) {
      throw new Error('Project root with docs/ASSETS.md could not be found');
    }
    current = parent;
  }
  return current;
}

const ROOT_DIR = findProjectRoot(process.cwd());
const ASSETS_DIR = join(ROOT_DIR, 'apps', 'mobile', 'src', 'assets');
const ASSETS_DOC_PATH = join(ROOT_DIR, 'docs', 'ASSETS.md');
const PLACEHOLDER = 'À RENSEIGNER';

function getAssetFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...getAssetFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

describe('ASSETS.md guard', () => {
  it('ensures no asset filename in src/assets/ contains uppercase letters or spaces', () => {
    const assetFiles = getAssetFiles(ASSETS_DIR);
    const invalidFiles = assetFiles.filter((filePath) => {
      const fileName = basename(filePath);
      return /[A-Z\s]/.test(fileName);
    });

    expect(invalidFiles).toEqual([]);
  });

  it('allows "À RENSEIGNER" only for the 4 newly added sounds awaiting metadata', () => {
    const content = readFileSync(ASSETS_DOC_PATH, 'utf-8');
    const lines = content.split('\n');
    const placeholderLines = lines.filter((line) =>
      normalize(line).includes(normalize(PLACEHOLDER)),
    );

    // Exactly 4 pending sounds awaiting user source/license metadata
    expect(placeholderLines).toHaveLength(4);
    for (const line of placeholderLines) {
      expect(line).toMatch(/dialog-open\.mp3|level-click\.mp3|victory-modal\.mp3|star\.mp3/);
    }
  });

  it('documents every file present in src/assets/', () => {
    const content = readFileSync(ASSETS_DOC_PATH, 'utf-8');
    const tableLines = content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('|') && !line.startsWith('| ---'));

    const assetFiles = getAssetFiles(ASSETS_DIR);
    expect(assetFiles.length).toBeGreaterThan(0);

    const missingAssets = assetFiles.filter((filePath) => {
      const fileName = basename(filePath);
      return !tableLines.some((line) => line.includes(fileName));
    });

    expect(missingAssets).toEqual([]);
  });
});
