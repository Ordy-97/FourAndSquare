export {
  MOTIFS_STORAGE_KEY,
  MOTIFS_SCHEMA_VERSION,
  MOTIF_IDS,
  MOTIF_TIER_THRESHOLDS,
  MOTIF_CATALOG,
} from './config/motifsConfig.js';
export type { MotifCatalogEntry } from './config/motifsConfig.js';
export { motifTierSchema, motifsDataSchema, DEFAULT_MOTIFS_DATA } from './model/schema.js';
export type { MotifTier, MotifsData } from './model/schema.js';
export { setMotifsStoragePort, getMotifsStorage } from './storage/motifsStorage.js';
export {
  computeMotifTier,
  getMotifTierProgress,
  hasAnyDiscoveredMotif,
  recordGameMotifsInState,
} from './services/motifsState.js';
export type { MotifTierUp, RecordGameMotifsOutcome } from './services/motifsState.js';
export {
  createMotifsService,
  getMotifsService,
  resetMotifsServiceForTest,
} from './services/motifsService.js';
export type {
  MotifPlayMode,
  RecordMotifMeta,
  MotifsServiceOptions,
  MotifsService,
} from './services/motifsService.js';
export { useMotifsStore } from './store/motifsStore.js';
export type { MotifsStoreState } from './store/motifsStore.js';
export { useMotifs } from './hooks/useMotifs.js';
export { MotifPictogram } from './components/MotifPictogram.js';
export type { MotifPictogramProps } from './components/MotifPictogram.js';
export { MotifMiniGrid } from './components/MotifMiniGrid.js';
export type { MotifMiniGridProps } from './components/MotifMiniGrid.js';
export { CarnetScreen } from './components/CarnetScreen.js';
