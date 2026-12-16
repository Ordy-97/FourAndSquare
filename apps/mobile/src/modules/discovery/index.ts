import { DISCOVERY_IDS, DISCOVERY_LOT_FLAG, DISCOVERY_SURFACES } from './config/discoveryConfig.js';
import type { DiscoveryId, DiscoverySurface } from './config/discoveryConfig.js';
import {
  DISCOVERY_MAX_LABEL_WORDS,
  DISCOVERY_MAX_PER_SESSION,
  DISCOVERY_TIMINGS,
} from './config/discoveryConfig.js';
import {
  DISCOVERY_SCHEMA_VERSION,
  DISCOVERY_STORAGE_KEY,
  discoveryDataSchema,
  type ActiveDiscovery,
  type DiscoveryData,
  type DiscoveryMeta,
  type DiscoveryTakeContext,
} from './model/schema.js';
import {
  createDiscoveryService,
  getDiscoveryService,
  resetDiscoveryServiceForTest,
} from './services/discoveryService.js';
import { setDiscoveryStoragePort } from './storage/discoveryStorage.js';
import {
  enqueueDiscoveryInState,
  isDiscoveryEligible,
  markDiscoveriesSeenInState,
  takeNextDiscoveryInState,
} from './services/discoveryArbiter.js';
import { useDiscoveryStore } from './hooks/useDiscoveryStore.js';
import { DiscoveryMapOverlay } from './components/DiscoveryMapOverlay.js';

export {
  DISCOVERY_IDS,
  DISCOVERY_LOT_FLAG,
  DISCOVERY_MAX_LABEL_WORDS,
  DISCOVERY_MAX_PER_SESSION,
  DISCOVERY_SCHEMA_VERSION,
  DISCOVERY_STORAGE_KEY,
  DISCOVERY_SURFACES,
  DISCOVERY_TIMINGS,
  DiscoveryMapOverlay,
  createDiscoveryService,
  discoveryDataSchema,
  enqueueDiscoveryInState,
  getDiscoveryService,
  isDiscoveryEligible,
  markDiscoveriesSeenInState,
  resetDiscoveryServiceForTest,
  setDiscoveryStoragePort,
  takeNextDiscoveryInState,
  useDiscoveryStore,
};
export type {
  ActiveDiscovery,
  DiscoveryData,
  DiscoveryId,
  DiscoveryMeta,
  DiscoverySurface,
  DiscoveryTakeContext,
};
