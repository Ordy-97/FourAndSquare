import type { ClockPort, RandomPort } from '@fourandsquare/game-core';
import { cryptoRandomPort, systemClockPort } from '../../../shared/lib/ports/index.js';
import type { ArenaTransportPort } from './arenaTransportPort.js';
import {
  buildInMemoryLobbyActions,
  buildInMemoryMatchActions,
  buildInMemoryProfileActions,
  createInMemoryWorld,
  createWorldSyncBridge,
  type InMemoryBridgeDeps,
} from './inMemoryActionBuilders.js';

export interface InMemoryTransportOptions {
  readonly clock?: ClockPort;
  readonly random?: RandomPort;
  readonly syncChannelName?: string;
}

export function createInMemoryArenaTransport(
  options: InMemoryTransportOptions = {},
): ArenaTransportPort {
  const world = createInMemoryWorld();
  const deps: InMemoryBridgeDeps = {
    world,
    sync: createWorldSyncBridge(world, options.syncChannelName),
    clock: options.clock ?? systemClockPort,
    random: options.random ?? cryptoRandomPort,
  };
  return {
    ...buildInMemoryProfileActions(deps),
    ...buildInMemoryLobbyActions(deps),
    ...buildInMemoryMatchActions(deps),
  };
}
