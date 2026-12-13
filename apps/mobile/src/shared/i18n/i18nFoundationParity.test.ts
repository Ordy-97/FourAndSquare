import { describe, expect, it } from 'vitest';
import { i18n } from './index.js';
import { frAccount } from './locales/fr/account.js';
import { enAccount } from './locales/en/account.js';
import { frCosmetics } from './locales/fr/cosmetics.js';
import { enCosmetics } from './locales/en/cosmetics.js';
import { frDiscovery } from './locales/fr/discovery.js';
import { enDiscovery } from './locales/en/discovery.js';
import { frExpedition } from './locales/fr/expedition.js';
import { enExpedition } from './locales/en/expedition.js';
import { frLeague } from './locales/fr/league.js';
import { enLeague } from './locales/en/league.js';
import { frMotifs } from './locales/fr/motifs.js';
import { enMotifs } from './locales/en/motifs.js';
import { frSanctuary } from './locales/fr/sanctuary.js';
import { enSanctuary } from './locales/en/sanctuary.js';

function collectLeaves(obj: Record<string, unknown>, ns: string, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, val]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof val === 'object' && val !== null) {
      return collectLeaves(val as Record<string, unknown>, ns, path);
    }
    expect(typeof val, `${ns}.${path}`).toBe('string');
    expect(String(val).trim().length, `${ns}.${path} non-empty`).toBeGreaterThan(0);
    return [path];
  });
}

describe('i18n foundation namespaces (L0)', () => {
  const pairs = [
    ['sanctuary', frSanctuary, enSanctuary],
    ['motifs', frMotifs, enMotifs],
    ['discovery', frDiscovery, enDiscovery],
    ['cosmetics', frCosmetics, enCosmetics],
    ['account', frAccount, enAccount],
    ['league', frLeague, enLeague],
    ['expedition', frExpedition, enExpedition],
  ] as const;

  it('ensures full FR/EN key parity across all 7 foundation namespaces', () => {
    for (const [ns, frObj, enObj] of pairs) {
      expect(collectLeaves(frObj, ns)).toEqual(collectLeaves(enObj, ns));
    }
  });

  it('resolves sample keys via i18n.t in fr and en', () => {
    for (const [ns, frObj] of pairs) {
      const leaves = collectLeaves(frObj, ns);
      for (const leaf of leaves) {
        const key = `${ns}.${leaf}`;
        expect(
          i18n.t(key, { lng: 'fr', count: 2, current: 1, cost: 3, tier: 1, stage: 1 }),
        ).not.toBe(key);
        expect(
          i18n.t(key, { lng: 'en', count: 2, current: 1, cost: 3, tier: 1, stage: 1 }),
        ).not.toBe(key);
      }
    }
  });
});
