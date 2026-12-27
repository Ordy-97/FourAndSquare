import { describe, it, expect } from 'vitest';
import { i18n } from './index.js';
import { frFeedback } from './locales/fr/feedback.js';
import { enFeedback } from './locales/en/feedback.js';
import { frPwa } from './locales/fr/pwa.js';
import { enPwa } from './locales/en/pwa.js';
import { frSaveTransfer } from './locales/fr/saveTransfer.js';
import { enSaveTransfer } from './locales/en/saveTransfer.js';
import { frInvite } from './locales/fr/invite.js';
import { enInvite } from './locales/en/invite.js';
import { frSettings } from './locales/fr/settings.js';
import { enSettings } from './locales/en/settings.js';
import { frRewards } from './locales/fr/rewards.js';
import { enRewards } from './locales/en/rewards.js';
import { frAds } from './locales/fr/ads.js';
import { enAds } from './locales/en/ads.js';
import {
  chapter1Raw,
  chapter2Raw,
  chapter3Raw,
  chapter4Raw,
} from '../../modules/adventure/data/index.js';
import { chapterSchema } from '../../modules/adventure/model/schema.js';
import { describeObjective } from '../../modules/adventure/services/objective.js';
import { describeObjectiveShort } from '../../modules/adventure/services/objectiveShort.js';

describe('i18n Audit - Levels and Objectives', () => {
  const allChapters = [
    chapterSchema.parse(chapter1Raw),
    chapterSchema.parse(chapter2Raw),
    chapterSchema.parse(chapter3Raw),
    chapterSchema.parse(chapter4Raw),
  ];
  const allLevels = allChapters.flatMap((c) => c.levels);

  it('all level nameKeys resolve in fr and en', () => {
    for (const lvl of allLevels) {
      const frName = i18n.t(lvl.nameKey, { lng: 'fr' });
      const enName = i18n.t(lvl.nameKey, { lng: 'en' });
      expect(frName, `Level ${lvl.number} fr nameKey ${lvl.nameKey}`).not.toBe(lvl.nameKey);
      expect(enName, `Level ${lvl.number} en nameKey ${lvl.nameKey}`).not.toBe(lvl.nameKey);
      expect(frName).not.toMatch(/\{\{.*\}\}/);
      expect(enName).not.toMatch(/\{\{.*\}\}/);
    }
  });

  it('all introBubbleKeys and tutorial bubbleKeys resolve without {{...}}', () => {
    for (const lvl of allLevels) {
      if (lvl.introBubbleKey) {
        const frIntro = i18n.t(lvl.introBubbleKey, { lng: 'fr' });
        expect(frIntro, `Level ${lvl.number} introBubbleKey ${lvl.introBubbleKey}`).not.toBe(
          lvl.introBubbleKey,
        );
        expect(frIntro).not.toMatch(/\{\{.*\}\}/);
      }
      for (const step of lvl.tutorial) {
        const frBubble = i18n.t(step.bubbleKey, { lng: 'fr' });
        expect(frBubble, `Level ${lvl.number} tutorial step ${step.id}`).not.toBe(step.bubbleKey);
        expect(frBubble).not.toMatch(/\{\{.*\}\}/);
      }
    }
  });

  it('all describeObjective descriptions resolve without {{...}} or 0 carrés', () => {
    for (const lvl of allLevels) {
      const obj = describeObjective(lvl.config);
      const frText = i18n.t(obj.translationKey, { ...obj.params, lng: 'fr' });
      const enText = i18n.t(obj.translationKey, { ...obj.params, lng: 'en' });
      expect(frText, `Level ${lvl.number} fr objective ${obj.translationKey}`).not.toMatch(
        /\{\{.*\}\}/,
      );
      expect(enText, `Level ${lvl.number} en objective ${obj.translationKey}`).not.toMatch(
        /\{\{.*\}\}/,
      );
      expect(frText, `Level ${lvl.number} fr objective text`).not.toMatch(/\b0 carrés?\b/);
      expect(enText, `Level ${lvl.number} en objective text`).not.toMatch(/\b0 squares?\b/);
    }
  });

  it('all describeObjectiveShort descriptions resolve without {{...}} or 0 carrés', () => {
    for (const lvl of allLevels) {
      const short = describeObjectiveShort(lvl.config);
      expect(
        short.text,
        `Level ${lvl.number} short objective text (${short.translationKey})`,
      ).not.toMatch(/\{\{.*\}\}/);
      expect(short.text, `Level ${lvl.number} short objective text`).not.toMatch(/\b0 carrés?\b/);
    }
  });

  it('all level star criteria strings resolve without {{...}}', () => {
    for (const lvl of allLevels) {
      const { stars } = lvl.config;
      for (const starLevel of [2, 3] as const) {
        if (!stars) continue;
        const val = starLevel === 2 ? stars.two : stars.three;
        let frText = '';
        if (stars.metric === 'seconds') {
          frText = i18n.t(`adventure.criteria.star${starLevel}Seconds`, {
            seconds: val,
            lng: 'fr',
          });
        } else if (stars.metric === 'margin') {
          frText = i18n.t(`adventure.criteria.star${starLevel}Margin`, { margin: val, lng: 'fr' });
        } else {
          frText = i18n.t(`adventure.criteria.star${starLevel}Moves`, { coups: val, lng: 'fr' });
        }
        expect(frText, `Level ${lvl.number} star ${starLevel} criteria text`).not.toMatch(
          /\{\{.*\}\}/,
        );
      }
    }
  });

  it('play constraint bar strings resolve without {{...}}', () => {
    const movesText = i18n.t('adventure.play.movesCount', { count: 5, max: 10, lng: 'fr' });
    expect(movesText).not.toMatch(/\{\{.*\}\}/);
    expect(movesText).toBe('Coups : 5 / 10');

    const timeText = i18n.t('adventure.play.totalTime', { time: '30 s', lng: 'fr' });
    expect(timeText).not.toMatch(/\{\{.*\}\}/);
    expect(timeText).toBe('Temps restant : 30 s');
  });

  it('feedback, pwa, saveTransfer and invite namespaces have full FR/EN key parity', () => {
    const collectLeaves = (obj: Record<string, unknown>, ns: string, prefix = ''): string[] =>
      Object.entries(obj).flatMap(([key, val]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof val === 'object' && val !== null) {
          return collectLeaves(val as Record<string, unknown>, ns, path);
        }
        expect(typeof val, `${ns}.${path}`).toBe('string');
        expect(String(val).trim().length, `${ns}.${path} non-empty`).toBeGreaterThan(0);
        return [path];
      });
    expect(collectLeaves(frFeedback, 'feedback')).toEqual(collectLeaves(enFeedback, 'feedback'));
    expect(collectLeaves(frPwa, 'pwa')).toEqual(collectLeaves(enPwa, 'pwa'));
    expect(collectLeaves(frSaveTransfer, 'saveTransfer')).toEqual(
      collectLeaves(enSaveTransfer, 'saveTransfer'),
    );
    expect(collectLeaves(frInvite, 'invite')).toEqual(collectLeaves(enInvite, 'invite'));
    expect(collectLeaves(frSettings, 'settings')).toEqual(collectLeaves(enSettings, 'settings'));
    expect(collectLeaves(frRewards, 'rewards')).toEqual(collectLeaves(enRewards, 'rewards'));
    expect(collectLeaves(frAds, 'ads')).toEqual(collectLeaves(enAds, 'ads'));
  });
});
