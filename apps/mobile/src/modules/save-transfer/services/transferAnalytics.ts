import { analyticsService } from '../../../services/analyticsService.js';
import type { SaveTransferFailureReason } from '../model/index.js';

export function trackSaveTransferCreated(source: 'install' | 'settings'): void {
  analyticsService.track({
    eventName: 'save_transfer_created',
    properties: { source },
  });
}

export function trackSaveTransferRedeemed(
  source: 'url' | 'code',
  outcome: 'auto' | 'merge_browser' | 'merge_local',
): void {
  analyticsService.track({
    eventName: 'save_transfer_redeemed',
    properties: { source, outcome },
  });
}

export function trackSaveTransferFailed(
  action: 'create' | 'redeem',
  reason: SaveTransferFailureReason,
): void {
  analyticsService.track({
    eventName: 'save_transfer_failed',
    properties: { action, reason },
  });
}
