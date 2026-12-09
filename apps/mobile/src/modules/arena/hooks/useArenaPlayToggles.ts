import { useState } from 'react';
import { useRegisterBackHandler } from '../../../shared/navigation/index.js';

export function useArenaPlayToggles(status: string | undefined) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAbandonOpen, setIsAbandonOpen] = useState(false);

  useRegisterBackHandler('arena-play', () => {
    if (isChatOpen) {
      setIsChatOpen(false);
      return true;
    }
    if (isAbandonOpen) {
      setIsAbandonOpen(false);
      return true;
    }
    if (status === 'playing') {
      setIsAbandonOpen(true);
      return true;
    }
    return false;
  });

  return {
    isChatOpen,
    isAbandonOpen,
    openChat: () => setIsChatOpen(true),
    closeChat: () => setIsChatOpen(false),
    openAbandon: () => setIsAbandonOpen(true),
    closeAbandon: () => setIsAbandonOpen(false),
  };
}
