import { z } from 'zod';
import {
  DISCOVERY_IDS,
  type DiscoveryId,
  type DiscoverySurface,
} from '../config/discoveryConfig.js';

export const DISCOVERY_STORAGE_KEY = 'fourandsquare:discovery:v1' as const;
export const DISCOVERY_SCHEMA_VERSION = 1 as const;

export const discoveryIdSchema = z.enum(DISCOVERY_IDS);

export const discoveryMetaSchema = z.object({
  chapterId: z.string().min(1).optional(),
  chapterNumber: z.number().int().positive().optional(),
  motifId: z.string().min(1).optional(),
  tierNumber: z.number().int().positive().optional(),
  itemId: z.string().min(1).optional(),
  division: z.string().min(1).optional(),
});

export type DiscoveryMeta = z.infer<typeof discoveryMetaSchema>;

export const discoveryDataSchema = z.object({
  seen: z.record(z.string(), z.number().finite().nonnegative()).default({}),
  queue: z.array(discoveryIdSchema).default([]),
  meta: z.record(z.string(), discoveryMetaSchema).default({}),
});

export type DiscoveryData = z.infer<typeof discoveryDataSchema>;

export interface DiscoverySessionState {
  readonly shownThisSession: number;
  readonly lastEndGameId: string | null;
}

export interface DiscoveryState extends DiscoveryData {
  readonly shownThisSession: number;
}

export interface DiscoveryTakeContext {
  readonly surface: DiscoverySurface;
  readonly endGameId?: string;
  readonly opensNewObjectiveSheet?: boolean;
  readonly eligibleIds?: readonly DiscoveryId[];
}

export interface ActiveDiscovery {
  readonly id: DiscoveryId;
  readonly meta?: DiscoveryMeta;
}

export function createInitialDiscoveryData(): DiscoveryData {
  return {
    seen: {},
    queue: [],
    meta: {},
  };
}
