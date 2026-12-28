import type { DailyFamilyId } from './dailyConfig.js';
import { DAILY_FAMILY_IDS } from './dailyConfig.js';

export type DailyFamilyIconName =
  | 'grid'
  | 'zoomOut'
  | 'block'
  | 'gpsFixed'
  | 'bolt'
  | 'stars'
  | 'aspectRatio'
  | 'acUnit'
  | 'groupWork'
  | 'diamond';

export interface DailyFamilySpec {
  readonly id: DailyFamilyId;
  readonly tier: 1 | 2 | 3 | 4;
  readonly nameKey: string;
  readonly ruleKey: string;
  readonly coachKey: string;
  readonly iconName: DailyFamilyIconName;
  readonly difficultyWeight: number;
  readonly requiresSetupMove: boolean;
  readonly compatibleWith: readonly DailyFamilyId[];
}

export const DAILY_FAMILIES: Readonly<Record<DailyFamilyId, DailyFamilySpec>> = {
  classicTight: {
    id: 'classicTight',
    tier: 1,
    nameKey: 'daily.families.classicTight.name',
    ruleKey: 'daily.families.classicTight.rule',
    coachKey: 'daily.families.classicTight.coach',
    iconName: 'grid',
    difficultyWeight: 0,
    requiresSetupMove: true,
    compatibleWith: [],
  },
  wideVision: {
    id: 'wideVision',
    tier: 1,
    nameKey: 'daily.families.wideVision.name',
    ruleKey: 'daily.families.wideVision.rule',
    coachKey: 'daily.families.wideVision.coach',
    iconName: 'zoomOut',
    difficultyWeight: 1,
    requiresSetupMove: true,
    compatibleWith: ['maze'],
  },
  maze: {
    id: 'maze',
    tier: 1,
    nameKey: 'daily.families.maze.name',
    ruleKey: 'daily.families.maze.rule',
    coachKey: 'daily.families.maze.coach',
    iconName: 'block',
    difficultyWeight: 1,
    requiresSetupMove: true,
    compatibleWith: ['wideVision', 'goldRush', 'thaw', 'diagonal'],
  },
  anchor: {
    id: 'anchor',
    tier: 1,
    nameKey: 'daily.families.anchor.name',
    ruleKey: 'daily.families.anchor.rule',
    coachKey: 'daily.families.anchor.coach',
    iconName: 'gpsFixed',
    difficultyWeight: 1,
    requiresSetupMove: true,
    compatibleWith: [],
  },
  doubleStrike: {
    id: 'doubleStrike',
    tier: 1,
    nameKey: 'daily.families.doubleStrike.name',
    ruleKey: 'daily.families.doubleStrike.rule',
    coachKey: 'daily.families.doubleStrike.coach',
    iconName: 'bolt',
    difficultyWeight: 2,
    requiresSetupMove: false,
    compatibleWith: [],
  },
  goldRush: {
    id: 'goldRush',
    tier: 2,
    nameKey: 'daily.families.goldRush.name',
    ruleKey: 'daily.families.goldRush.rule',
    coachKey: 'daily.families.goldRush.coach',
    iconName: 'stars',
    difficultyWeight: 1,
    requiresSetupMove: true,
    compatibleWith: ['maze', 'sharedStones', 'aimBig', 'thaw'],
  },
  aimBig: {
    id: 'aimBig',
    tier: 2,
    nameKey: 'daily.families.aimBig.name',
    ruleKey: 'daily.families.aimBig.rule',
    coachKey: 'daily.families.aimBig.coach',
    iconName: 'aspectRatio',
    difficultyWeight: 1,
    requiresSetupMove: true,
    compatibleWith: ['sharedStones', 'goldRush'],
  },
  thaw: {
    id: 'thaw',
    tier: 3,
    nameKey: 'daily.families.thaw.name',
    ruleKey: 'daily.families.thaw.rule',
    coachKey: 'daily.families.thaw.coach',
    iconName: 'acUnit',
    difficultyWeight: 2,
    requiresSetupMove: true,
    compatibleWith: ['maze', 'sharedStones', 'goldRush'],
  },
  sharedStones: {
    id: 'sharedStones',
    tier: 4,
    nameKey: 'daily.families.sharedStones.name',
    ruleKey: 'daily.families.sharedStones.rule',
    coachKey: 'daily.families.sharedStones.coach',
    iconName: 'groupWork',
    difficultyWeight: 1,
    requiresSetupMove: true,
    compatibleWith: ['goldRush', 'thaw', 'aimBig', 'diagonal'],
  },
  diagonal: {
    id: 'diagonal',
    tier: 4,
    nameKey: 'daily.families.diagonal.name',
    ruleKey: 'daily.families.diagonal.rule',
    coachKey: 'daily.families.diagonal.coach',
    iconName: 'diamond',
    difficultyWeight: 2,
    requiresSetupMove: true,
    compatibleWith: ['maze', 'sharedStones'],
  },
};

export function getDailyFamilySpec(id: DailyFamilyId): DailyFamilySpec {
  return DAILY_FAMILIES[id];
}

export function getAllDailyFamilySpecs(): readonly DailyFamilySpec[] {
  return DAILY_FAMILY_IDS.map((id) => DAILY_FAMILIES[id]);
}
