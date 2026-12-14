import type { FeatureFlagName } from '../../../shared/config/index.js';

export const DISCOVERY_IDS = [
  'sanctuaryGhost',
  'firstStone',
  'firstTier',
  'starSlots',
  'firstMotif',
  'streakFreeze',
  'rectGrid',
  'accountShield',
  'league',
  'expedition',
  'firstCosmetic',
] as const;

export type DiscoveryId = (typeof DISCOVERY_IDS)[number];

export type DiscoverySurface = 'map' | 'endGame' | 'levelModal' | 'board';

export const DISCOVERY_LOT_FLAG: Readonly<Record<DiscoveryId, FeatureFlagName>> = {
  sanctuaryGhost: 'sanctuaries',
  firstStone: 'sanctuaries',
  firstTier: 'sanctuaries',
  starSlots: 'motifs',
  firstMotif: 'motifs',
  streakFreeze: 'dailyPlus',
  rectGrid: 'squareSizes',
  accountShield: 'account',
  league: 'league',
  expedition: 'expeditions',
  firstCosmetic: 'cosmetics',
};

export const DISCOVERY_SURFACES: Readonly<Record<DiscoveryId, readonly DiscoverySurface[]>> = {
  sanctuaryGhost: ['map'],
  firstStone: ['endGame', 'map'],
  firstTier: ['endGame'],
  starSlots: ['levelModal'],
  firstMotif: ['endGame', 'map'],
  streakFreeze: ['map'],
  rectGrid: ['board'],
  accountShield: ['map', 'endGame'],
  league: ['map'],
  expedition: ['map'],
  firstCosmetic: ['endGame', 'map'],
};

export const DISCOVERY_MAX_PER_SESSION = 2;
export const DISCOVERY_MAX_LABEL_WORDS = 4;

export const DISCOVERY_TIMINGS = {
  sanctuaryGhostFocusMs: 2100,
  sanctuaryGhostMs: 2800,
  firstStoneFlightMs: 1100,
  firstStoneSparkleMs: 1500,
  firstMotifFlightMs: 1050,
  firstMotifBounceMs: 1250,
  streakFreezeFlightMs: 900,
  streakFreezeHoldMs: 1200,
  starSlotsHaloMs: 1800,
  reducedHighlightMs: 1500,
} as const;
