import { describe, expect, it } from 'vitest';
import { enAdventure } from '../../shared/i18n/locales/en/adventure.js';
import { frAdventure } from '../../shared/i18n/locales/fr/adventure.js';

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe('Tutorial Texts Guard', () => {
  it('enforces maximum 6 words for every French tutorial bubble phrase', () => {
    const keys = Object.keys(frAdventure.tutorial) as (keyof typeof frAdventure.tutorial)[];
    expect(keys.length).toBeGreaterThan(0);

    for (const key of keys) {
      const phrase = frAdventure.tutorial[key];
      const wordCount = countWords(phrase);
      expect(
        wordCount,
        `fr tutorial.${key} has ${wordCount} words: "${phrase}"`,
      ).toBeLessThanOrEqual(6);
    }
  });

  it('enforces maximum 6 words for every English tutorial bubble phrase', () => {
    const keys = Object.keys(enAdventure.tutorial) as (keyof typeof enAdventure.tutorial)[];
    expect(keys.length).toBeGreaterThan(0);

    for (const key of keys) {
      const phrase = enAdventure.tutorial[key];
      const wordCount = countWords(phrase);
      expect(
        wordCount,
        `en tutorial.${key} has ${wordCount} words: "${phrase}"`,
      ).toBeLessThanOrEqual(6);
    }
  });
});
