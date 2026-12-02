import { analyticsService } from '../../../../services/analyticsService.js';
import { clearMapStoredScroll } from '../../services/mapScrollUtils.js';
import type { VictoryModalProps } from './VictoryModal.js';

function scrollToComingSoonBanner(): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const banner = document.querySelector('[data-testid="coming-soon-banner"]');
      banner?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}

export function useVictoryModalHandlers(
  props: VictoryModalProps,
  scrollToLevel: (id?: string | null) => void,
) {
  const handleNext = () => {
    clearMapStoredScroll();
    if (props.nextLevelId) scrollToLevel(props.nextLevelId);
    if (props.onNextLevel) props.onNextLevel();
    else props.onContinue?.();
  };

  const handleReplay = () => {
    analyticsService.track({
      eventName: 'level_replayed',
      properties: { levelId: props.levelId },
    });
    props.onReplay();
  };

  const handleViewProgress = () => {
    clearMapStoredScroll();
    if (props.onViewProgress) {
      props.onViewProgress();
    } else {
      props.onClose();
      scrollToComingSoonBanner();
    }
  };

  const handleModalClose = (_?: object, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (props.disableEscapeOrClose) return;
    if (reason === 'backdropClick') {
      props.onSkip?.();
      return;
    }
    clearMapStoredScroll();
    if (props.nextLevelId) scrollToLevel(props.nextLevelId);
    props.onClose();
  };

  return { handleNext, handleReplay, handleViewProgress, handleModalClose };
}
